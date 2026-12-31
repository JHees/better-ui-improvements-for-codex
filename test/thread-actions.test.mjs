import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../scripts/better-ui-imropvement.js", import.meta.url), "utf8");
const extract = (start, end) => source.slice(source.indexOf(start), source.indexOf(end));

test("the two commands extend the native menu once and target the selected row", () => {
  const target = { threadKey: "local:second" };
  const selected = [];
  const enabledActions = new Set(["regenerate", "export"]);
  const append = vm.runInNewContext(`${extract("  function appendThreadActions(", "  function patchMenus(")};appendThreadActions`, {
    REGENERATE_ITEM_ID: "regenerate", EXPORT_ITEM_ID: "export", DELETE_SEPARATOR_ID: "separator", DELETE_ITEM_ID: "delete",
    SESSION_ACTION_REGENERATE_TITLE: "regenerate", SESSION_ACTION_EXPORT: "export", SESSION_ACTION_DELETE: "delete",
    REGENERATE_ICON: "", EXPORT_ICON: "", enabledActions, inFlight: new Set(),
    labels: () => ({ regenerateTitle: "重新生成标题", export: "导出 Markdown" }),
    nativeMessage: (id, defaultMessage) => ({ id, defaultMessage }),
    regenerateThreadTitle: row => selected.push(["title", row]),
    exportThread: row => selected.push(["export", row]),
  });
  const native = [{ id: "rename-thread" }, { id: "share-thread" }, { id: "copy-actions", items: [{ id: "copy-conversation-markdown" }] }];
  const menu = append(append(native, target), target);
  assert.deepEqual(Array.from(menu, item => item.id), ["rename-thread", "regenerate", "share-thread", "export", "copy-actions"]);
  assert.equal(menu[0], native[0]);
  assert.equal(menu[4], native[2]);
  menu[1].onSelect();
  menu[3].onSelect();
  assert.deepEqual(selected, [["title", target], ["export", target]]);
  enabledActions.delete("regenerate");
  assert.deepEqual(Array.from(append(menu, target), item => item.id), ["rename-thread", "share-thread", "export", "copy-actions"]);
});

test("Markdown file uses native history for the selected thread and excludes non-message payloads", async () => {
  const files = [];
  const thread = { id: "second", name: "Review / test", turns: [
    { startedAt: 200, items: [{ type: "agentMessage", text: "Final **answer**" }] },
    { startedAt: 100, items: [
      { type: "userMessage", content: [{ type: "text", text: "Question" }, { type: "localImage", path: "photo.png" }] },
      { type: "reasoning", text: "private" }, { type: "agentMessage", phase: "analysis", text: "private" },
      { type: "commandExecution", output: "private" }, { type: "developerMessage", text: "private" },
    ] },
  ] };
  const target = { threadId: "second", threadKey: "local:second" };
  const sandbox = vm.createContext({
    SESSION_ACTION_EXPORT: "export", inFlight: new Set(), operationEpoch: 0,
    labels: () => ({}), log() {}, showToast() {},
    sendNativeRequest: async (row, method, payload) => {
      assert.equal(row, target);
      assert.equal(method, "thread/read");
      assert.deepEqual({ ...payload }, { threadId: "second", includeTurns: true });
      return { thread };
    },
    saveMarkdown: async (...args) => files.push(args),
  });
  vm.runInContext(extract("  function threadFromResponse(", "  async function saveMarkdown(") +
    extract("  async function exportThread(", "  function nativeDeleteRuntimeFromModules("), sandbox);
  await sandbox.exportThread(target);
  assert.equal(files.length, 1);
  assert.match(files[0][0], /^Review - test-\d{4}-\d{2}-\d{2}\.md$/);
  assert.match(files[0][1], /Question[\s\S]*photo.png[\s\S]*Final \*\*answer\*\*/);
  assert.doesNotMatch(files[0][1], /private/);
  thread.id = "different";
  await sandbox.exportThread(target);
  assert.equal(files.length, 1);
});

test("picker cancellation never triggers a download, while expired activation uses the download path", async () => {
  let downloads = 0;
  const window = { setTimeout() {}, showSaveFilePicker: async () => { throw { name: "AbortError" }; } };
  const save = vm.runInNewContext(`${extract("  async function saveMarkdown(", "  const TITLE_OUTPUT_SCHEMA")};saveMarkdown`, {
    Blob, window, URL: { createObjectURL: () => "blob:test" },
    document: { body: { appendChild() {} }, createElement: () => ({ style: {}, click() { downloads++; }, remove() {} }) },
  });
  assert.equal(await save("test.md", "test"), false);
  assert.equal(downloads, 0);
  window.showSaveFilePicker = async () => { throw { name: "SecurityError" }; };
  assert.equal(await save("test.md", "test"), true);
  assert.equal(downloads, 1);
});
