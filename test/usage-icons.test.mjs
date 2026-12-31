import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../scripts/better-ui-imropvement.js", import.meta.url), "utf8");
const view = source.slice(source.indexOf("function formatCreditAmount("), source.indexOf("function readFlag("));
const quota = {
  fiveHour: { pct: 100, resetAt: "08:05" },
  weekly: { pct: 14, resetAt: "Thu 16:49" },
  points: { value: "31.25" },
};

function fixture(compact, zh, saved = "5h") {
  class Element {
    constructor() {
      this.children = [];
      this.style = {};
      this.dataset = {};
      this.events = {};
      this.classes = new Set();
      this.classList = {
        add: (...names) => names.forEach(name => this.classes.add(name)),
        remove: (...names) => names.forEach(name => this.classes.delete(name)),
        toggle: (name, enabled) => enabled ? this.classes.add(name) : this.classes.delete(name),
      };
    }
    get firstElementChild() { return this.children[0]; }
    set innerHTML(html) { this.markup = html; this.content = ""; }
    set textContent(text) { this.content = text; this.markup = ""; }
    get textContent() { return this.content; }
    setAttribute(key, value) { this[key] = value; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    addEventListener(event, fn) { this.events[event] = fn; }
    matches() { return this.hovered; }
  }
  const render = vm.runInNewContext(view + "\nrenderUsageBox", {
    document: { createElement: () => new Element() }, HTMLSpanElement: Element, isUiChinese: () => zh,
  });
  const storage = { get: () => saved, set: (_, value) => { saved = value; } };
  const button = render({ storage }, quota, compact);
  const [icon, value] = button.children;
  const click = () => button.events.click({ preventDefault() {}, stopPropagation() {} });
  return { button, icon, value, click, saved: () => saved };
}

for (const compact of [true, false]) {
  test(`quota cycles icons and persists the selection in the ${compact ? "rail" : "toolbar"}`, () => {
    const { button, icon, value, click, saved } = fixture(compact, true);
    assert.equal(icon.dataset.usageIcon, "5h");
    assert.equal(button.style.gap, compact ? "2px" : "6px");
    assert.match(icon.markup, /<svg .*aria-hidden="true"/);
    assert.equal(value.firstElementChild.textContent, "100%");
    assert.match(button["aria-label"], /5 小时.*100%.*08:05/);
    button.hovered = true;
    button.events.mouseenter();
    assert.equal(icon.dataset.usageIcon, "reset");
    assert.equal(value.firstElementChild.textContent, "08:05");
    click();
    assert.equal(saved(), "weekly");
    assert.equal(icon.dataset.usageIcon, "weekly");
    assert.ok(button.classes.has("text-token-charts-red"));
    button._refresh({ ...quota, weekly: { pct: 27, resetAt: "Thu 16:49" } });
    assert.equal(value.firstElementChild.textContent, "27%");
    assert.ok(!button.classes.has("text-token-charts-red"));
    button.events.mouseleave();
    button.events.mouseenter();
    assert.equal(icon.textContent, "Thu");
    assert.equal(button.style.gap, compact ? "1px" : "4px");
    assert.equal(value.firstElementChild.textContent, "16:49");
    button._refresh({ ...quota, weekly: { pct: 26, resetAt: "Fri 10:02" } });
    assert.equal(icon.textContent, "Fri");
    assert.equal(value.firstElementChild.textContent, "10:02");
    assert.match(button.title, /每周.*26%.*Fri 10:02/);
    button.events.mouseleave();
    assert.equal(icon.dataset.usageIcon, "weekly");
    click();
    assert.equal(button.style.gap, compact ? "2px" : "6px");
    assert.equal(icon.dataset.usageIcon, "points");
    button.events.mouseenter();
    assert.equal(value.firstElementChild.textContent, "31.3");
    assert.equal(saved(), "points");
    button._refresh({ ...quota, points: { value: "无限" } });
    assert.equal(value.firstElementChild.textContent, "∞");
    click();
    assert.equal(saved(), "5h");
  });
}

test("the compact hover also accepts older localized reset strings", () => {
  const { button, icon, value } = fixture(true, true, "weekly");
  button.hovered = true;
  for (const [resetAt, day, time] of [["周四16:49", "周四", "16:49"], ["Thu, 4:49 PM", "Thu PM", "4:49"]]) {
    button._refresh({ weekly: { resetAt, pct: 44 } });
    assert.equal(icon.textContent, day);
    assert.equal(value.firstElementChild.textContent, time);
  }
});

test("API and missing data never invent a quota or retain old alerts", () => {
  const { button, icon, value, click } = fixture(true, false, "weekly");
  assert.match(button["aria-label"], /Weekly remaining/);
  button._refresh({ apiMode: true });
  assert.equal(icon.textContent, "API");
  assert.equal(value.children.length, 0);
  assert.equal(button.classes.has("text-danger"), false);
  button._refresh({});
  assert.equal(icon.dataset.usageIcon, "weekly");
  assert.equal(value.firstElementChild.textContent, "—");
  button.events.mouseenter();
  assert.equal(icon.dataset.usageIcon, "reset");
  assert.equal(value.firstElementChild.textContent, "—");
  click();
  assert.equal(icon.dataset.usageIcon, "5h");
});

test("weekly reset times use short English days and local 24-hour time", () => {
  const start = source.indexOf("    const formatResetAt =");
  const format = vm.runInNewContext(source.slice(start, source.indexOf("    const normalizeUsageWindow", start)) + "\nformatResetAt");
  const epoch = new Date(2026, 11, 31, 16, 49).getTime() / 1000;
  assert.equal(format(epoch), "16:49");
  assert.match(format(epoch, true), /^Thu,? 16:49$/);
  assert.equal(format(null), null);
});
