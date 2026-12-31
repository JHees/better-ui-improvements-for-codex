import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../scripts/better-ui-imropvement.js', import.meta.url), 'utf8');
const slotSource = source.slice(source.indexOf('    const findSidebarSlot ='), source.indexOf('    return findSidebarSlot;'));

test('modern startup waits for its rail and never probes legacy placement', () => {
  let navigation = null, visible = false, slot = null;
  const profile = {}, utilities = { contains: node => node === profile };
  const context = vm.createContext({ document: {
    querySelector: selector => selector.includes(' nav[') ? navigation : {},
    createElement: () => ({ dataset: {} }),
  }, isVisibleElement: () => visible, findUsageSidebar: () => { throw Error('Legacy placement used'); } });
  vm.runInContext(slotSource + '\nglobalThis.findSlot = findSidebarSlot;', context);
  assert.equal(context.findSlot(), null);
  navigation = { children: [utilities], querySelector: selector => selector.startsWith(':scope') ? slot : profile,
    insertBefore: (node, anchor) => { assert.equal(anchor, utilities); slot = node; } };
  assert.equal(context.findSlot(), null);
  visible = true;
  assert.equal(context.findSlot().dataset.codexppUsageSlot, 'navigation-rail');
  assert.equal(context.findSlot(), slot);
  visible = false;
  assert.equal(context.findSlot(), null);
});

test('a unified sidebar uses the profile toolbar when there is no separate navigation rail', () => {
  const toolbar = {};
  const profile = { closest: selector => selector === '.h-toolbar' ? toolbar : null };
  const panel = { querySelector: selector => selector.includes('data-sidebar-navigation-root') ? profile : null };
  let visible = true;
  const context = vm.createContext({ document: { querySelector: selector => selector === 'aside.app-shell-left-panel' ? panel : null },
    isVisibleElement: () => visible, createBottomToolbarSlot: row => row,
    findUsageSidebar: () => { throw Error('unexpected legacy scan'); } });
  vm.runInContext(slotSource + '\nglobalThis.findSlot = findSidebarSlot;', context);
  assert.equal(context.findSlot(), toolbar);
  visible = false;
  assert.equal(context.findSlot(), null);
});

test('legacy layout still uses a confirmed bottom toolbar without a floating placeholder', () => {
  class Element {}
  const control = new Element(), sidebar = new Element(), toolbar = new Element();
  sidebar.querySelectorAll = selector => selector.includes('usage-slot') ? [] : [control];
  const context = vm.createContext({ HTMLElement: Element, document: { querySelector: () => null },
    findUsageSidebar: () => sidebar, isValidUsageSlot: () => false, isVisibleElement: () => true,
    isNearSidebarBottom: () => true, isUsageControlNode: () => false, isSidebarContentRow: () => false,
    isProfileButton: () => true, nearestBottomToolbar: () => toolbar, createBottomToolbarSlot: row => row });
  vm.runInContext(slotSource + '\nglobalThis.findSlot = findSidebarSlot;', context);
  assert.equal(context.findSlot(), toolbar);
});

test('saved credit selection survives startup without credit data and later refreshes', () => {
  let saved = 'points';
  const start = source.indexOf('  const BASE_ORDER =', source.indexOf('function renderUsageBox('));
  const end = source.indexOf('  const btn =', start);
  const initialize = () => vm.runInNewContext(`${source.slice(start, end)}\n({syncOrder, selected: () => kind})`, {
    snapshot: { points: null }, api: { storage: { get: () => saved, set: (_, value) => { saved = value; } } },
  });
  const state = initialize();
  assert.equal(state.selected(), 'points');
  assert.equal(saved, 'points');
  state.syncOrder({ points: { value: 12 } });
  state.syncOrder({ points: null });
  assert.equal(state.selected(), 'points');
  assert.equal(initialize().selected(), 'points', 'next instance restores the same selection');
  saved = 'unknown';
  assert.equal(initialize().selected(), '5h');
  assert.equal(saved, '5h');
});

test('usage reconnect reuses its control and does not wait for quota requests', () => {
  const feature = source.slice(source.indexOf('  "show-usage-in-sidebar"(api)'));
  const extract = name => feature.match(new RegExp(`    const ${name} = \\([\\s\\S]*?\\n    \\};`))[0];
  let slot = null, appended = 0, refreshed = 0, scheduled = 0;
  const button = { isConnected: false, _refresh: () => refreshed++, remove: () => { throw Error('control recreated'); } };
  const context = vm.createContext({ disposed: false, mounted: button, lastMountedMode: 'navigation-rail',
    displaySnapshot: () => ({}), api: { codexSidebar: { ensureUsageSlot: () => slot } },
    document: { querySelectorAll: () => [] }, log() {},
    window: { setTimeout: () => ++scheduled }, runMutationScan: () => { throw Error('network awaited'); },
  });
  vm.runInContext(`let scheduled = false, scheduleTimer = 0;\n${extract('ensureMounted')}\n${extract('onMutate')}\nglobalThis.reconnect = onMutate;`, context);
  context.reconnect();
  assert.equal(context.mounted, button, 'temporary missing rail retains the instance');
  slot = { dataset: { codexppUsageSlot: 'navigation-rail' }, contains: () => false,
    appendChild(node) { assert.equal(node, button); appended++; node.isConnected = true; } };
  context.reconnect();
  assert.equal(appended, 1);
  assert.equal(refreshed, 1);
  assert.equal(scheduled, 1, 'network scans remain coalesced');
});

test('legacy theme writer forwards validated settings arguments', async () => {
  const calls = [], setting = { key: 'appearanceTheme' }, scope = {};
  async function write(scope, setting, theme, options) {
    // Native discovery markers: .query.snapshot( configuredValues: optimistic
    calls.push({ scope, setting, theme, options });
  }
  const context = vm.createContext({ document: {querySelectorAll: () => []}, nativeScopeElement: () => ({}), scopeFromRow: () => scope,
    loadAppInitialModules: async () => [{ preferences: { theme: setting }, write }] });
  const method = source.slice(source.indexOf('    async setAppTheme('), source.indexOf('    async listTitleModels('));
  const actions = vm.runInContext('({' + method + '})', context);
  await actions.setAppTheme('dark');
  await actions.setAppTheme('light');
  assert.deepEqual(calls.map(call => call.theme), ['dark', 'light']);
  assert.ok(calls.every(call => call.scope === scope && call.setting === setting && call.options.optimistic === false));
  await assert.rejects(actions.setAppTheme('invalid'), /Invalid app theme/);
});

test('current theme service writes before legacy sidebar discovery and propagates native rejection', async () => {
  const calls = [], failure = Error('native write failed');
  const settings = {async write(key, value) {
    assert.equal(this, settings);
    calls.push([key, value]);
    if (value === 'light') throw failure;
  }};
  const runtime = {__webpack_require__: {c: {changedId: {exports: {appServices: {settings}}}}}};
  const method = source.slice(source.indexOf('    async setAppTheme('), source.indexOf('    async listTitleModels(')).replace('import(url)', 'loadModule(url)');
  const actions = vm.runInNewContext('({' + method + '})', {
    document: {querySelectorAll: () => [{src: 'app://-/assets/entry.js'}]}, localModuleUrl: url => url,
    loadModule: async () => runtime, nativeScopeElement: () => {throw Error('sidebar must not be required');},
  });
  await actions.setAppTheme('dark');
  await assert.rejects(actions.setAppTheme('light'), error => error === failure);
  await assert.rejects(actions.setAppTheme('invalid'), /Invalid app theme/);
  assert.deepEqual(calls, [['appearanceTheme','dark'], ['appearanceTheme','light']]);
});

test('theme button is independent of usage, shares hover styling and cleans up', async () => {
  const observers = [], calls = [], warnings = [];
  class Element {
    dataset = {}; style = {}; attributes = {}; children = [];
    get firstChild() { return this.children[0] || null; }
    get isConnected() { return !!this.parentElement; }
    setAttribute(name, value) { this.attributes[name] = value; }
    appendChild(node) { this.insertBefore(node, null); }
    insertBefore(node, anchor) {
      node.remove(); node.parentElement = this;
      this.children.splice(anchor ? this.children.indexOf(anchor) : this.children.length, 0, node);
    }
    remove() { if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(n => n !== this); this.parentElement = null; }
  }
  const root = new Element(), head = new Element();
  let slot = new Element(), pendingFrame = null;
  root.dataset.theme = 'light'; root.lang = 'zh-CN';
  const usage = new Element();
  let fail = false;
  const context = vm.createContext({ languageRefresh: new Set(), isUiChinese: () => /^zh/i.test(root.lang), document: { documentElement: root, head,
    createElement: () => new Element() },
    window: { requestAnimationFrame: fn => { pendingFrame = fn; return 1; }, cancelAnimationFrame: () => { pendingFrame = null; } },
    MutationObserver: class { constructor(callback) { this.callback = callback; observers.push(this); } observe() {} disconnect() { this.stopped = true; } },
    sessionThreadActions: { async setAppTheme(theme) { calls.push(theme); if (fail) throw Error('offline'); root.dataset.theme = theme; } },
  });
  vm.runInContext(source.slice(source.indexOf('function styleSidebarControl('), source.indexOf('function renderUsageBox(')), context);
  const feature = source.slice(source.indexOf('  "app-theme-toggle"(api)'), source.indexOf('  "hide-usage-alert"()'));
  const start = vm.runInContext('({' + feature + '})["app-theme-toggle"]', context);
  const stop = start({
    codexSidebar: { ensureUsageSlot: () => slot },
    log: { warn: (...args) => warnings.push(args) },
  });
  const button = slot.children[0];
  assert.deepEqual(slot.children, [button], 'theme mounts with usage disabled');
  slot.appendChild(usage);
  observers[0].callback();
  assert.deepEqual(slot.children, [button, usage], 'enabling usage preserves theme first');
  usage.remove(); observers[0].callback();
  assert.deepEqual(slot.children, [button], 'disabling usage leaves theme mounted');
  assert.equal(button.attributes['aria-label'], '切换为深色外观');
  assert.match(button.className, /hover:bg-primary-ghost-hover/);
  assert.doesNotMatch(button.style.cssText, /background/);
  assert.match(button.style.cssText, /height:40px/);
  button.onmouseenter();
  assert.match(button.innerHTML, /切换.*深色/);
  await button.onclick(); observers[1].callback();
  assert.equal(button.attributes['aria-label'], '切换为浅色外观');
  assert.match(button.innerHTML, /切换.*浅色/);
  button.onmouseleave();
  assert.match(button.innerHTML, /^<svg/);
  await button.onclick(); observers[1].callback();
  assert.deepEqual(calls, ['dark', 'light']);
  fail = true;
  await button.onclick();
  assert.equal(button.disabled, false);
  assert.match(button.title, /切换失败/);
  assert.equal(warnings.length, 1);
  button.remove(); slot = new Element(); slot.appendChild(usage);
  observers[0].callback(); observers[0].callback();
  assert.deepEqual(slot.children, [button, usage]);
  assert.equal(pendingFrame, null, 'reconnect happens before the next paint');
  stop();
  assert.equal(button.parentElement, null);
  assert.equal(head.children.length, 0);
  assert.deepEqual(slot.children, [usage], 'disabling theme preserves usage');
  assert.ok(observers.every(observer => observer.stopped));
  const stopAgain = start({ codexSidebar: { ensureUsageSlot: () => slot }, log: { warn() {} } });
  assert.equal(slot.children.length, 2);
  stopAgain();
  assert.deepEqual(slot.children, [usage]);
});
