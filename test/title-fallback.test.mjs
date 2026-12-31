import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../scripts/better-ui-imropvement.js", import.meta.url), "utf8");
const block = source.slice(source.indexOf("  function withTitleFallback("), source.indexOf("  function nativeTitleSuggestionFromModules("));
const request = { hostId: "local", modelProvider: "openai", prompt: "Generate a concise UI title for this task.", readOnlyAppToolAllowlist: [] };

function harness(original, fallback, build) {
  const service = {
    generateTitle: original,
    generateDescription() { return "other"; },
  };
  const services = { threadMetadataGeneration: service };
  const ctx = vm.createContext({ services, fallback, electronBridge: { sentryInitOptions: build } });
  vm.runInContext(block + "\nglobalThis.restore = withTitleFallback(services, fallback)", ctx);
  return { services, service, restore: ctx.restore };
}

test("a null native reply uses the backup for both automatic and inline title requests", async () => {
  const calls = [];
  const { services, service, restore } = harness(async () => null, async prompt => {
    calls.push(prompt);
    return { title: "薄荷浇水", description: "养护薄荷" };
  });
  const actual = services.threadMetadataGeneration;
  for (const prompt of [request.prompt, async () => request.prompt]) {
    assert.equal((await actual.generateTitle({ ...request, prompt })).title, "薄荷浇水");
  }
  assert.deepEqual(calls, [request.prompt, request.prompt]);
  assert.equal(actual.generateDescription(), "other");
  restore();
  assert.equal(services.threadMetadataGeneration, service);
});

test("native successes, non-local requests and cancelled prompts never start the backup", async () => {
  let count = 0;
  const native = { title: "native" };
  const { services, restore } = harness(async req => req.ok ? native : null, () => { count++; });
  const svc = services.threadMetadataGeneration;
  assert.equal(await svc.generateTitle({ ...request, ok: true }), native);
  for (const overrides of [{hostId:"other"}, {modelProvider:"other"}, {prompt:async () => ""}, {serviceName:"remote"}]) {
    assert.equal(await svc.generateTitle({ ...request, ...overrides }), null);
  }
  assert.equal(count, 0);
  services.threadMetadataGeneration = native;
  restore();
  assert.equal(services.threadMetadataGeneration, native);
});

test("a disabled hook cannot start a delayed fallback or replace a successful native result", async () => {
  let resolve;
  const { services, restore } = harness(() => new Promise(done => {resolve = done;}), () => assert.fail("stopped"));
  const pending = services.threadMetadataGeneration.generateTitle(request);
  restore();
  resolve(null);
  assert.equal(await pending, null);
});

test("isolated backup uses the supplied prompt, handles fast completion and always releases the thread", async () => {
  for (const invalid of [false, true]) {
    const calls = [];
    let listener;
    const client = {
      subscribe(options) {
        listener = options.listener;
        return Promise.resolve({ [Symbol.dispose]() { calls.push("dispose"); } });
      },
      async sendRequest(method, params) {
        calls.push(method);
        if (method === "thread/start") {
          assert.equal(params.ephemeral, true);
          assert.equal(params.isolatedDynamicTools, true);
          return { thread: { id: "isolated", ephemeral: true } };
        }
        assert.equal(params.threadId, "isolated");
        if (method === "turn/start") {
          assert.equal(params.input[0].text, request.prompt);
          listener({ params: { threadId: "foreign", turn: {} } });
          listener({ params: { threadId: "isolated", turn: {
            id: "turn", status: "completed", items: [{ type: "agentMessage", text: invalid ? "{}" : '{"title":"薄荷浇水","description":"阳台养护"}' }],
          } } });
          return { turn: { id: "turn" } };
        }
      },
    };
    const helpers = source.slice(source.indexOf("  function titleMetadataFromTurn("), source.indexOf("  function titleFromTurn("));
    const run = vm.runInNewContext(helpers + block + "\ngenerateIsolatedTitle", {
      // Node 22 provides Symbol.dispose on the host but not in a fresh VM context.
      Symbol,
      TITLE_OUTPUT_SCHEMA: {}, labels: () => ({ titleUnavailable: "empty" }),
      oneLine: value => String(value ?? ""), window: { setTimeout, clearTimeout },
    });
    const result = run(client, request.prompt, { model: "test-model", effort: "low" }, new AbortController().signal);
    if (invalid) await assert.rejects(result, /empty/);
    else assert.deepEqual({ ...await result }, { title: "薄荷浇水", description: "阳台养护" });
    assert.deepEqual(calls, ["thread/start", "turn/start", "dispose", "thread/unsubscribe"]);
  }
});

test("only the verified broken desktop build skips its failing native serializer for eligible requests", async () => {
  const build = { appVersion: "26.1218.102019", buildNumber: "49173", buildFlavor: "prod" };
  let nativeCalls = 0;
  const original = async () => { nativeCalls++; return { title: "native" }; };
  const backup = async () => ({ title: "backup" });
  const { services } = harness(original, backup, build);
  const api = services.threadMetadataGeneration;
  assert.equal((await api.generateTitle(request)).title, "backup");
  assert.equal(nativeCalls, 0);
  assert.equal((await api.generateTitle({ ...request, hostId: "remote" })).title, "native");
  const newer = harness(original, backup, { ...build, buildNumber: "49174" });
  assert.equal((await newer.services.threadMetadataGeneration.generateTitle(request)).title, "native");
  assert.equal(nativeCalls, 2);
});
