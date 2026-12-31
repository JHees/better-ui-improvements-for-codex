import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../scripts/better-ui-imropvement.js", import.meta.url), "utf8");

const backgrounds = source.slice(source.indexOf('  "sidebar-project-backgrounds"(api) {'));
const featureFunction = (body, name) => body.match(new RegExp(`    const ${name} = \\([\\s\\S]*?\\n    \\};`, "u"))[0];

test("pinned local rows follow explicit assignments, including linked projects", () => {
  const body = source.slice(source.indexOf('  "sidebar-conversation-colors"(api) {'));
  const resolve = vm.runInNewContext(featureFunction(body, "pinnedProjectInfo") + "\npinnedProjectInfo", {
    normalize: value => value.toLowerCase(),
  });
  const row = { getAttribute: key => ({
    "data-app-action-sidebar-thread-id": "local:chat",
    "data-app-action-sidebar-thread-host-id": "local",
    "data-app-action-sidebar-thread-pinned": "true",
  })[key] };
  const project = {id: "cloud", label: "Shared project"};
  const index = {byId: new Map([["cloud", project]]), assignments: {chat: {projectKind: "local", projectId: "workspace"}},
    localProjects: {workspace: {name: "Local", chatGptBacking: {projectId: "cloud"}}}, projectless: new Set()};
  assert.equal(resolve(row, index), project);
  const local = {id: "workspace", label: "Local"};
  index.byId.set("workspace", local);
  assert.equal(resolve(row, index), local);
  index.projectless.add("chat");
  assert.equal(resolve(row, index), false);
  index.projectless.clear();
  delete index.assignments.chat;
  assert.equal(resolve(row, index), null);
});

function wrapFiber(fiber, depth) {
  for (let i = 0; i < depth; i++) fiber = { return: fiber };
  return fiber;
}

test("pinned membership reaches the native query cache through extra sidebar wrappers", () => {
  const body = source.slice(source.indexOf('  "sidebar-conversation-colors"(api) {'));
  const scopeLookup = source.slice(source.indexOf("  function scopeFromRow("), source.indexOf("  function nativeScopeElement("));
  const membership = body.slice(body.indexOf("    const membershipKeys"), body.indexOf("    document.getElementById"));
  const state = {
    "thread-project-assignments": { chat: { projectId: "workspace" } },
    "local-projects": { workspace: { chatGptBacking: { projectId: "cloud" } } },
    "projectless-thread-ids": [],
  };
  const scope = { query: {}, get() {}, set() {}, watch() {}, when() {}, queryClient: {
    getQueryData: key => ({ value: state[JSON.parse(key[2]).key] }),
  } };
  const row = { getAttribute: name => ({
    "data-app-action-sidebar-thread-pinned": "true",
    "data-app-action-sidebar-thread-host-id": "local",
    "data-app-action-sidebar-thread-id": "local:chat",
  })[name] };
  const sidebar = { querySelectorAll: () => [], querySelector: () => row };
  const resolve = vm.runInNewContext(`${scopeLookup}\n${membership}
    const sessionThreadActions = { queryClientForRow: row => scopeFromRow(row)?.queryClient };
    ${featureFunction(body, "projectIndex")}
    ${featureFunction(body, "pinnedProjectInfo")}
    () => {
      const index = projectIndex(sidebar);
      index.byId.set("cloud", { id: "cloud" });
      return pinnedProjectInfo(row, index);
    }`, {
    sidebar, row, reactFiberFor: node => node.fiber, PROJECT_SELECTOR: "project", PROJECT_LIST_SELECTOR: "list",
    normalize: value => String(value || "").toLowerCase(),
  });
  for (const depth of [6, 23, 50]) {
    row.fiber = wrapFiber({
      memoizedState: { memoizedState: [scope, []] },
      get return() { throw new Error("stop at the nearest valid scope"); },
    }, depth);
    assert.equal(resolve()?.id, "cloud", `service at depth ${depth}`);
  }
  state["projectless-thread-ids"].push("chat");
  assert.equal(resolve(), false);
});

test("a pinned row retaining its temporary key uses the persisted conversation for project membership", () => {
  const body = source.slice(source.indexOf('  "sidebar-conversation-colors"(api) {'));
  const key = "local:client-new-thread:12345678-1234-1234-1234-123456789abc";
  const id = "abcdef01-1234-1234-1234-123456789abc";
  const attrs = {
    "data-app-action-sidebar-thread-id": key,
    "data-app-action-sidebar-thread-host-id": "local",
    "data-app-action-sidebar-thread-kind": "local",
    "data-app-action-sidebar-thread-pinned": "true",
  };
  class Row { getAttribute(name) { return attrs[name]; } }
  const props = { hostId: "local", conversationId: id, dataAttributes: { ...attrs } };
  const constants = source.slice(source.indexOf("  const LOCAL_THREAD_ID_PATTERN ="), source.indexOf("  const LEGACY_MENU_SOURCE_MARKERS ="));
  const context = source.slice(source.indexOf("  function localThreadIdFromKey("), source.indexOf("  function createStableMenuRef("));
  const resolve = vm.runInNewContext(`${constants}\n${context}
    const sessionThreadActions = { localThreadIdForRow: row => threadContextFor(row)?.threadId };
    ${featureFunction(body, "pinnedProjectInfo")}\npinnedProjectInfo`, {
    normalize: value => String(value || "").toLowerCase(),
    HTMLElement: Row, reactFiberFor: () => wrapFiber({ memoizedProps: props }, 22),
  });
  const row = new Row();
  const local = { id: "workspace" }, cloud = { id: "cloud" };
  const index = { byId: new Map([[local.id, local], [cloud.id, cloud]]), projectless: new Set(),
    assignments: { [id]: { projectId: local.id } },
    localProjects: { workspace: { chatGptBacking: { projectId: cloud.id } } } };
  assert.equal(resolve(row, index), local);
  index.byId.delete(local.id);
  assert.equal(resolve(row, index), cloud);
  index.projectless.add(id);
  assert.equal(resolve(row, index), false);
  index.projectless.clear();
  props.dataAttributes["data-app-action-sidebar-thread-id"] = "local:another-row";
  assert.equal(resolve(row, index), null);
});

test("native projects remain eligible before layout and regardless of their label", () => {
  class Element { constructor(label) { this.label = label; } }
  const eligible = vm.runInNewContext(`${featureFunction(backgrounds, "isProjectRow")}\nisProjectRow`, {
    HTMLElement: Element, visible: () => false, nativeProjectRowFor: node => node,
    projectLabelFor: node => node.label, EXCLUDED_LABELS: new Set(["projects"]),
  });
  for (const label of ["Project", "x", "projects", "a".repeat(81), ""]) {
    assert.equal(eligible(new Element(label)), true, "native project markers establish identity before layout completes");
  }
});

test("a full project scan colors separate rows with the same name and reconciles an empty list", () => {
  const rows = [{ id: "local-1", label: "Project" }, { id: "cloud-1", label: "Project" }];
  let marked, reconciled;
  class Element {}
  const sidebar = new Element();
  const scan = vm.runInNewContext(`let activeSidebar;\n${featureFunction(backgrounds, "apply")}\napply`, {
    HTMLElement: Element, mainSidebar: () => sidebar, candidateRows: () => rows,
    projectLabelFor: node => node.label, reconcileMarkedRows: value => { reconciled = [...value]; },
    markRows: value => { marked = [...value]; }, api: { log: { info() {} } },
  });
  scan();
  assert.deepEqual(marked, rows);
  assert.deepEqual(reconciled, rows);
  rows.length = 0;
  scan();
  assert.deepEqual(marked, []);
  assert.deepEqual(reconciled, []);
});

// Exercise the production storage adapter and the menu, including the save
// acknowledgement. Each window has its own closure and shares only storage.
const colorKey = "codex-script-loader:io.github.jhees.better-ui-imropvement:sidebar-project-backgrounds:colors";
const oldKey = "codex-script-loader:co.bennett.ui-improvements:sidebar-project-backgrounds:colors";
const legacyKey = "better-ui-imropvement-ui-improvements:sidebar-project-backgrounds:colors";
const first = { id: "x", label: "First" };
const second = { id: "y", label: "Second" };

function openWindow(data, { locks, lang = "en" } = {}) {
  const window = new EventTarget();
  const warnings = [], notices = [];
  const scans = { full: 0, partial: 0, events: 0 };
  window.navigator = { locks };
  window.localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  window.addEventListener("codexpp-sidebar-project-colors-changed", () => { scans.events++; });
  const section = (text, from, to) => text.slice(text.indexOf(from), text.indexOf(to, text.indexOf(from)));
  const script = [
    section(source, "  const PROJECT_COLOR_STORAGE_KEY =", "  const SCRIPT_LOAD_ID"),
    section(source, "  function createProjectColorCompatibleApi(", "  function installPinnedThreadIconStyle("),
    "const api = createProjectColorCompatibleApi(baseApi), COLOR_STORAGE_KEY = PROJECT_COLOR_STORAGE_KEY;",
    "let disposed = false; const normalize = s => s.trim().toLowerCase();",
    section(backgrounds, "    const colorPrefsCacheKey =", "    const patchedProjectActionHandles"),
    section(backgrounds, "    const projectKey =", "    const markProjectParts"),
    section(backgrounds, "    const preferenceKeysFor =", "    const promoteColorPreferenceToId"),
    featureFunction(backgrounds, "setProjectColor"),
    "const off = api.projectColors.subscribe(refreshColors);",
    "({ choose: setProjectColor, get: storedColorForProject, off })",
  ].join("\n");
  const actions = vm.runInNewContext(script, {
    window, CustomEvent, isUiChinese: () => /^zh/i.test(lang), document: { documentElement: { lang } },
    sessionThreadActions: { showStorageError: message => notices.push(message) },
    baseApi: { storage: { get: () => null }, log: { warn: (...args) => warnings.push(args) } },
    apply: () => { scans.full++; }, applyColorToCurrentRows: () => { scans.partial++; }, scheduleApply() {},
  });
  return { ...actions, scans, warnings, notices, store: window.localStorage,
    notify: key => window.dispatchEvent(Object.assign(new Event("storage"), { key })) };
}

test("changing one project color refreshes all project rows without dropping other menu hooks", async () => {
  const data = new Map();
  const page = openWindow(data);
  await page.choose(first, "green");
  assert.equal(JSON.parse(data.get(colorKey))["id:x"], "green");
  assert.deepEqual(page.scans, { full: 1, partial: 0, events: 1 });
});

test("stale windows preserve unrelated edits before storage events arrive, even after a restart", async () => {
  const data = new Map();
  const a = openWindow(data), b = openWindow(data);
  await a.choose(first, "purple");
  await b.choose(second, "none");
  const restarted = openWindow(data);
  assert.equal(restarted.get(first), "purple");
  assert.equal(restarted.get(second), "none");
  a.notify(colorKey);
  assert.equal(a.get(second), "none");
  a.off();
  await b.choose(second, "pink");
  a.notify(colorKey);
  assert.equal(a.get(second), "none");
});

test("explicit choices including Auto override a stale same-project selection", async () => {
  const data = new Map([[oldKey, JSON.stringify({first:"red"})]]);
  const a = openWindow(data), b = openWindow(data);
  assert.equal(data.size, 1, "reads must not rewrite compatibility keys");
  assert.equal(b.get(first), "red");
  await a.choose(first, "blue");
  await b.choose(first, "red");
  assert.equal(openWindow(data).get(first), "red");
  await a.choose(first, "auto");
  assert.deepEqual(JSON.parse(data.get(colorKey)), {});
  b.notify(colorKey);
  assert.equal(b.get(first), undefined);
  assert.equal(openWindow(data).get(first), undefined);
});

test("concurrent choices re-read under the same Web Lock", async () => {
  const data = new Map();
  const pending = [];
  const locks = { request(key, edit) {
    assert.equal(key, colorKey);
    return new Promise(resolve => pending.push(() => resolve(edit())));
  }};
  const a = openWindow(data, { locks }), b = openWindow(data, { locks });
  const edits = [a.choose(first, "blue"), b.choose(second, "red")];
  assert.equal(pending.length, 2);
  assert.equal(data.size, 0);
  for (const run of pending.reverse()) run();
  await Promise.all(edits);
  assert.equal(a.get(second), "red");
  assert.equal(b.get(first), "blue");
});

for (const failure of ["exception", "silent no-op"]) {
  test("save failure (" + failure + ") leaves selection intact, warns and allows the same retry", async () => {
    const data = new Map();
    const a = openWindow(data, { lang: "zh-CN" });
    await a.choose(first, "red");
    const original = a.store.setItem;
    a.store.setItem = () => { if (failure === "exception") throw Error("private text"); };
    await a.choose(first, "blue");
    assert.equal(a.get(first), "red");
    assert.equal(a.scans.events, 1);
    assert.match(a.notices[0], /未保存/);
    assert.doesNotMatch(JSON.stringify(a.warnings), /private text/);
    a.store.setItem = original;
    await a.choose(first, "blue");
    assert.equal(openWindow(data).get(first), "blue");
    assert.equal(a.scans.events, 2);
  });
}

test("unreadable preferences are not overwritten and failed edits are reported", async () => {
  const data = new Map([[colorKey, "{broken"]]);
  const a = openWindow(data);
  await a.choose(first, "purple");
  assert.match(a.notices[0], /saved/);
  assert.equal(data.get(colorKey), "{broken");
  assert.equal(data.has(legacyKey), false);
});

for (const feature of ["sidebar-project-backgrounds", "sidebar-conversation-colors"]) {
  test(`${feature} refreshes during continuous sidebar updates without postponing the timer`, () => {
    const body = source.slice(source.indexOf(`  "${feature}"(api) {`));
    const callbacks = new Map();
    let nextId = 1, applied = 0;
    const window = {
      setTimeout: callback => { const id = nextId++; callbacks.set(id, callback); return id; },
      clearTimeout: id => callbacks.delete(id),
    };
    const setup = feature === "sidebar-project-backgrounds"
      ? `let scheduled = false, scheduleTimer = 0;\n${featureFunction(body, "runScheduledApply")}`
      : "let applyTimer = 0;";
    const schedule = vm.runInNewContext(`${setup}\n${featureFunction(body, "scheduleApply")}\nscheduleApply`, {
      window, disposed: false, apply: () => { applied += 1; },
    });
    schedule();
    const first = [...callbacks.keys()][0];
    for (let i = 0; i < 20; i++) schedule();
    assert.equal(callbacks.size, 1);
    assert.ok(callbacks.has(first), "subsequent mutations must not postpone the pending refresh");
    callbacks.get(first)();
    assert.equal(applied, 1);
    callbacks.clear();
    schedule();
    assert.equal(callbacks.size, 1, "the next batch must still schedule after the first refresh");
  });
}

// The native sidebar retained its appearance attribute when its layout moved
// from utility classes into a CSS module. Exercise each feature's lookup.
for (const feature of ["sidebar-project-backgrounds", "sidebar-conversation-colors"]) {
  test(`${feature} finds the responsive sidebar after layout classes change`, () => {
    const body = source.slice(source.indexOf(`  "${feature}"(api) {`));
    const selector = body.match(/const ASIDE_SELECTOR = \[[\s\S]*?\]\.join\(", "\);/u)?.[0];
    const lookup = body.match(/const mainSidebar = \(\) => \{[\s\S]*?\n    \};/u)?.[0];
    assert.ok(selector && lookup);
    class Element {
      constructor(classes, appearance = false) { this.classes = new Set(classes.split(" ")); this.appearance = appearance; }
      matches(selector) {
        return selector.split(",").some(part => {
          const candidate = part.trim();
          if (!candidate.startsWith("aside")) return false;
          if (candidate.includes("[data-app-shell-left-panel-appearance]") && !this.appearance) return false;
          return [...candidate.matchAll(/\.([\w-]+)/gu)].every(match => this.classes.has(match[1]));
        });
      }
    }
    const current = new Element("app-shell-left-panel pointer-events-auto relative overflow-visible _LeftPanel_new", true);
    const legacy = new Element("pointer-events-auto relative flex overflow-hidden");
    const unrelated = new Element("settings-sidebar");
    for (const sidebar of [current, legacy]) {
      const document = { querySelector: query => [unrelated, sidebar].find(node => node.matches(query)) ?? null };
      const find = vm.runInNewContext(`${selector}\n${lookup}\nmainSidebar`, { document, HTMLElement: Element });
      assert.equal(find(), sidebar);
    }
  });
}

test("native project headers color their title and icon without an aria-label", () => {
  const body = source.slice(source.indexOf('  "sidebar-project-backgrounds"(api) {'));
  const lookup = body.match(/const nativeProjectRowFor = \(node\) => \{[\s\S]*?\n    \};/u)?.[0];
  const mark = body.match(/const markProjectParts = \(row, label\) => \{[\s\S]*?\n    \};/u)?.[0];
  class Element {
    constructor(kind) { this.kind = kind; this.textContent = kind === "title" ? "Project" : ""; this.marks = {}; }
    matches() { return this.kind === "native"; }
    querySelector(selector) { return this.kind === "group" && selector === "[data-app-action-sidebar-project-row]" ? header : null; }
    querySelectorAll(selector) { return selector === "svg" ? [icon] : selector === "span" ? [title] : []; }
    getBoundingClientRect() { return { width: 120 }; }
  }
  const group = new Element("group"), header = new Element("native"), title = new Element("title"), icon = new Element("icon");
  const run = vm.runInNewContext(`${lookup}\n${mark}\nmarkProjectParts`, {
    HTMLElement: Element, SVGElement: Element, ATTR: "color", normalize: s => s.toLowerCase(),
    labelFor: () => "", setAttr: (node, key, value) => { node.marks[key] = value; },
  });
  run(group, "project");
  assert.equal(title.marks.color, "title");
  assert.equal(icon.marks.color, "icon");
});

test("the project frame encloses its sibling chat list without individual chat colors", () => {
  const backgrounds = source.slice(source.indexOf('  "sidebar-project-backgrounds"(api) {'));
  const colors = source.slice(source.indexOf('  "sidebar-conversation-colors"(api) {'));
  const candidates = backgrounds.match(/    const candidateRows = \(sidebar\) =>[\s\S]*?rows.indexOf\(node\) === index\);/u)[0];
  const constants = colors.match(/    const THREAD_SELECTOR =[\s\S]*?    const PALETTE_FALLBACK/u)[0].replace(/    const PALETTE_FALLBACK$/u, "");
  const functions = ["attrValue", "projectInfo", "projectForThread"].map(name =>
    colors.match(new RegExp(`    const ${name} = \\([\\s\\S]*?\\n    \\};`, "u"))[0],
  ).join("\n");
  class Element {
    constructor(attributes = {}, children = []) {
      this.attributes = attributes;
      this.children = children;
      for (const child of children) child.parentElement = this;
    }
    getAttribute(name) { return this.attributes[name] ?? null; }
    matches(selector) {
      return selector.split(",").some(part => {
        const base = part.trim();
        if (base.startsWith(".")) return this.attributes.class === base.slice(1).replaceAll("\\", "");
        const attrs = [...base.matchAll(/\[([\w-]+)(?:=['"]?([^\]'"\s]+)['"]?)?\]/gu)];
        return attrs.length > 0 && attrs.every(([, name, value]) =>
          name in this.attributes && (value === undefined || this.attributes[name] === value),
        );
      });
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
    querySelectorAll(selector) { return this.children.flatMap(child => [...(child.matches(selector) ? [child] : []), ...child.querySelectorAll(selector)]); }
    closest(selector) { return this.matches(selector) ? this : this.parentElement?.closest(selector) ?? null; }
  }
  const header = new Element({"data-app-action-sidebar-project-row": "", "data-app-action-sidebar-project-id": "project-1", "data-app-action-sidebar-project-label": "ICASSP"});
  const chat = () => new Element({role: "button", "aria-label": "Chat", "data-app-action-sidebar-thread-row": ""}, [new Element({"data-thread-title": "true"})]);
  const threads = [chat(), chat(), chat()];
  const container = new Element({"data-sidebar-project-kind": "local", "data-sidebar-project-container-id": "project:project-1"}, [
    new Element({}, [header, new Element({}, [new Element({role: "list"}, threads.map(thread => new Element({role: "listitem"}, [thread])))])]),
  ]);
  const unrelated = chat();
  const sidebar = new Element({}, [container, unrelated]);
  const run = vm.runInNewContext(`${constants}\n${functions}\n${candidates}\n({candidateRows, projectForThread})`, {
    HTMLElement: Element, normalize: value => String(value || "").trim().toLowerCase(),
    isProjectRow: () => true,
    pinnedProjectInfo: () => null, reactProjectInfo: () => false, secondaryProjectInfo: () => null,
  });
  const rows = run.candidateRows(sidebar);
  assert.equal(rows.length, 1);
  assert.equal(rows[0], container, "background and border must be applied to the whole project container");
  const index = {byId: new Map(), byList: new Map()};
  for (const thread of threads) {
    assert.equal(run.projectForThread(thread, index), null, "project children must not receive individual conversation colors");
  }
  assert.equal(run.projectForThread(unrelated, index), null, "a nearby project must not color an unassigned chat");
  const legacy = new Element({"data-app-action-sidebar-thread-row": "", "data-app-action-sidebar-project-id": "legacy"});
  assert.equal(run.projectForThread(legacy, index).id, "legacy");
  const legacyGroup = new Element({role: "listitem", "aria-label": "Legacy", class: "group/cwd"}, [
    new Element({"data-app-action-sidebar-project-row": ""}), legacy,
  ]);
  assert.equal(run.candidateRows(legacyGroup)[0], legacyGroup);
  assert.equal(run.projectForThread(legacy, index), null);
});

test("standalone cloud conversations resolve their native project id and share the project palette", () => {
  const body = source.slice(source.indexOf('  "sidebar-conversation-colors"(api) {'));
  const functions = ["reactProjectInfo", "projectForThread"].map(name =>
    body.match(new RegExp(`    const ${name} = \\([\\s\\S]*?\\n    \\};`, "u"))[0],
  ).join("\n");
  const project = {id: "g-p-cloud", label: "Cloud project", key: "id:g-p-cloud"};
  const index = {byId: new Map([[project.id, project]]), byList: new Map()};
  const resolve = vm.runInNewContext(`${functions}\nprojectForThread`, {
    PROJECT_SELECTOR: "project", PROJECT_LIST_SELECTOR: "list", PROJECT_ID_ATTRS: [], PROJECT_LABEL_ATTRS: [],
    normalize: value => String(value || "").trim().toLowerCase(), attrValue: () => "", projectInfo: () => null,
    pinnedProjectInfo: () => null, secondaryProjectInfo: () => ({id: "", label: "Misleading directory name"}),
  });
  const thread = (props, depth = 9) => ({
    __reactFiber$fixture: wrapFiber({ memoizedProps: props }, depth), closest: () => null,
  });
  assert.equal(resolve(thread({conversationId: "cloud-chat", projectId: project.id}), index), project);
  assert.equal(resolve(thread({conversationId: "cloud-chat", projectId: project.id}, 23), index), project);
  const unrelated = thread({conversationId: "outside-sidebar", projectId: project.id});
  unrelated.__reactFiber$fixture = { type: "aside", return: unrelated.__reactFiber$fixture };
  assert.equal(resolve(unrelated, index).id, "", "ignore project metadata outside the sidebar");
  assert.equal(resolve(thread({conversationId: "cloud-chat", projectId: null}), index), null);
  assert.equal(resolve(thread({conversationId: "cloud-chat", projectId: " "}), index), null);
  const unavailable = resolve(thread({conversationId: "cloud-chat", projectId: "g-p-collapsed"}), index);
  assert.equal(unavailable.id, "g-p-collapsed");
  const local = resolve(thread({hoverCardProjectId: "local-project", hoverCardProjectLabel: "Local"}), index);
  assert.equal(local.id, "local-project");
  assert.equal(local.label, "Local");
  assert.equal(resolve(thread({isProjectlessHoverCard: true, hoverCardProjectLabel: "Local"}), index), null);
});
