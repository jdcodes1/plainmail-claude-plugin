import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const entry = fileURLToPath(new URL("./index.mjs", import.meta.url));

async function run(messages, env = {}) {
  const p = spawn(process.execPath, [entry], { env: { PATH: process.env.PATH, ...env } });
  let out = "";
  p.stdout.on("data", (d) => (out += d));
  p.stdin.end(messages.map((m) => (typeof m === "string" ? m : JSON.stringify(m))).join("\n") + "\n");
  await once(p, "close");
  return out.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
}
const req = (id, method, params) => ({ jsonrpc: "2.0", id, method, params });

test("without a key: introspection works, calls explain the key, notifications get no reply", async () => {
  const r = await run([
    req(1, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } }),
    { jsonrpc: "2.0", method: "notifications/initialized" },
    req(2, "tools/list"),
    req(3, "tools/call", { name: "list_domains", arguments: {} }),
    req(4, "resources/list"),
    "not json",
  ]);
  assert.equal(r.length, 5);
  assert.equal(r[0].result.protocolVersion, "2025-06-18");
  assert.equal(r[0].result.serverInfo.name, "plainmail");
  assert.ok(r[1].result.tools.some((t) => t.name === "create_mailbox"));
  assert.equal(r[2].result.isError, true);
  assert.match(r[2].result.content[0].text, /PLAINMAIL_API_KEY/);
  assert.equal(r[3].error.code, -32601);
  assert.equal(r[4].error.code, -32700);
});

test("with a key: relays to the API (JSON, SSE, 202) and reports HTTP errors", async (t) => {
  const seen = [];
  const s = createServer(async (q, res) => {
    let b = "";
    for await (const c of q) b += c;
    const m = JSON.parse(b);
    seen.push(q.headers.authorization);
    if (m.id === undefined) return res.writeHead(202).end();
    if (m.method === "bad") return res.writeHead(401).end("nope");
    const reply = JSON.stringify({ jsonrpc: "2.0", id: m.id, result: { via: m.method } });
    if (m.method === "sse")
      return res.writeHead(200, { "content-type": "text/event-stream" }).end(`event: message\ndata: ${reply}\n\n`);
    res.writeHead(200, { "content-type": "application/json" }).end(reply);
  }).listen(0, "127.0.0.1");
  t.after(() => s.close());
  await once(s, "listening");
  const r = await run([req(1, "json"), req(2, "sse"), req(3, "bad"), { jsonrpc: "2.0", method: "notifications/initialized" }], {
    PLAINMAIL_API_KEY: "k",
    PLAINMAIL_URL: `http://127.0.0.1:${s.address().port}`,
  });
  const by = Object.fromEntries(r.map((m) => [m.id, m]));
  assert.equal(r.length, 3);
  assert.equal(by[1].result.via, "json");
  assert.equal(by[2].result.via, "sse");
  assert.match(by[3].error.message, /401/);
  assert.ok(seen.length === 4 && seen.every((a) => a === "Bearer k"));
});
