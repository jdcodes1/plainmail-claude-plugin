#!/usr/bin/env node
// stdio MCP server for Plainmail. Relays each JSON-RPC message to the hosted API with PLAINMAIL_API_KEY.
// Without a key it still starts and lists its tools (from snapshot.json); calling one says how to get a key.
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";

const url = process.env.PLAINMAIL_URL || "https://app.plainmail.dev/api/mcp/mcp";
const key = process.env.PLAINMAIL_API_KEY;
const { instructions, tools } = JSON.parse(readFileSync(new URL("./snapshot.json", import.meta.url), "utf8"));

const NO_KEY = "Set PLAINMAIL_API_KEY to use Plainmail tools. Create a key at https://app.plainmail.dev/settings.";
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

function offline({ method, params }) {
  switch (method) {
    case "initialize":
      return {
        result: {
          protocolVersion: VERSIONS.includes(params?.protocolVersion) ? params.protocolVersion : VERSIONS[0],
          capabilities: { tools: {} },
          serverInfo: { name: "plainmail", version: "1.0.0" },
          instructions,
        },
      };
    case "ping":
      return { result: {} };
    case "tools/list":
      return { result: { tools } };
    case "tools/call":
      return { result: { content: [{ type: "text", text: NO_KEY }], isError: true } };
    default:
      return { error: { code: -32601, message: `Method not found: ${method}` } };
  }
}

async function relay(msg) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(msg),
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`Plainmail returned HTTP ${res.status}: ${body.slice(0, 300)}`);
  if (!body.trim()) return [];
  if (!res.headers.get("content-type")?.includes("text/event-stream")) return [JSON.parse(body)];
  return body
    .split(/\r?\n\r?\n/)
    .map((event) =>
      event.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trimStart()).join("\n"),
    )
    .filter(Boolean)
    .map((data) => JSON.parse(data));
}

const send = (m) => process.stdout.write(JSON.stringify(m) + "\n");

async function handle(line) {
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
  }
  const isRequest = msg.id !== undefined && msg.method !== undefined;
  if (!key) {
    if (isRequest) send({ jsonrpc: "2.0", id: msg.id, ...offline(msg) });
    return;
  }
  try {
    (await relay(msg)).forEach(send);
  } catch (e) {
    if (isRequest) send({ jsonrpc: "2.0", id: msg.id, error: { code: -32603, message: e.message } });
    else console.error(e.message);
  }
}

createInterface({ input: process.stdin }).on("line", (line) => line.trim() && handle(line));
