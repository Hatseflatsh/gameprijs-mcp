import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createBridge } from "./server.mjs";

const reply = (body, status = 200) => new Response(body === null ? null : JSON.stringify(body), { status });

test("agrees on a version and sends it with later messages", async () => {
  const seen = [];
  const pass = createBridge({ send: async (_url, init) => { seen.push(init); const m = JSON.parse(init.body); return m.method === "initialize" ? reply({ jsonrpc: "2.0", id: m.id, result: { protocolVersion: "2025-06-18" } }) : m.id === undefined ? reply(null, 202) : reply({ jsonrpc: "2.0", id: m.id, result: { tools: [] } }); } });
  assert.equal((await pass({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } })).result.protocolVersion, "2025-06-18");
  assert.equal(await pass({ jsonrpc: "2.0", method: "notifications/initialized" }), null);
  assert.deepEqual((await pass({ jsonrpc: "2.0", id: 2, method: "tools/list" })).result, { tools: [] });
  assert.equal(seen[0].headers["mcp-protocol-version"], undefined);
  assert.equal(seen[1].headers["mcp-protocol-version"], "2025-06-18");
  assert.equal(seen[2].headers["mcp-protocol-version"], "2025-06-18");
});

test("copies version, method and tool name into headers for current clients", async () => {
  let headers;
  const pass = createBridge({ send: async (_url, init) => { headers = init.headers; return reply({ jsonrpc: "2.0", id: 1, result: {} }); } });
  const _meta = { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {} };
  await pass({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "search", arguments: {}, _meta } });
  assert.deepEqual([headers["mcp-protocol-version"], headers["mcp-method"], headers["mcp-name"]], ["2026-07-28", "tools/call", "search"]);
  await pass({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "é", arguments: {}, _meta } });
  assert.equal(headers["mcp-name"], "=?base64?w6k=?=");
});

test("turns a failure into an error the client understands", async () => {
  const ask = { jsonrpc: "2.0", id: 7, method: "tools/list" };
  assert.match((await createBridge({ send: async () => { throw new TypeError("network"); } })(ask)).error.message, /cannot be reached/);
  assert.match((await createBridge({ send: async () => new Response("<html>", { status: 502 }) })(ask)).error.message, /502/);
  assert.equal(await createBridge({ send: async () => { throw new TypeError("network"); } })({ jsonrpc: "2.0", method: "notifications/cancelled" }), null);
});

test("works as a program over standard input and output", async () => {
  const web = createServer(async (req, res) => { let body = ""; for await (const part of req) body += part; const m = JSON.parse(body); res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ jsonrpc: "2.0", id: m.id, result: { method: m.method } })); });
  await new Promise((done) => web.listen(0, "127.0.0.1", done));
  const child = spawn(process.execPath, [fileURLToPath(new URL("./server.mjs", import.meta.url))], { env: { ...process.env, GAMEPRIJS_MCP_URL: `http://127.0.0.1:${web.address().port}/mcp` } });
  let out = ""; child.stdout.on("data", (d) => { out += d; });
  child.stdin.write('{"jsonrpc":"2.0","id":1,"method":"ping"}\nno json\n{"jsonrpc":"2.0","id":2,"method":"tools/list"}\n');
  for (let i = 0; i < 100 && out.trim().split("\n").length < 3; i++) await new Promise((r) => setTimeout(r, 50));
  child.kill(); web.close();
  const lines = out.trim().split("\n").map((l) => JSON.parse(l));
  assert.deepEqual([lines[0].result.method, lines[1].error.code, lines[2].result.method], ["ping", -32700, "tools/list"]);
});

test("every manifest names the same version and address", () => {
  const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
  const { version } = read("./package.json"), address = "https://gameprijs.nl/mcp";
  for (const name of ["./server.json", "./gemini-extension.json", "./plugin/.claude-plugin/plugin.json"]) assert.equal(read(name).version, version, name);
  assert.equal(read("./server.json").remotes[0].url, address);
  for (const name of ["./.mcp.json", "./plugin/.mcp.json", "./gemini-extension.json"]) assert.equal(read(name).mcpServers.gameprijs.url, address, name);
  const text = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
  assert.equal(text("./plugin/skills/gameprijs/SKILL.md"), text("./skills/gameprijs/SKILL.md"), "the plugin and the extension carry the same skill");
});

test("Claude and npm use the same zero-dependency bridge", () => {
  const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
  const m = JSON.parse(readFileSync(new URL("./manifest.json", import.meta.url), "utf8"));
  assert.equal(pkg.name, "@gameprijs/mcp");
  assert.equal(m.manifest_version, "0.4");
  assert.equal(m.version, pkg.version);
  assert.equal(pkg.private, false);
  assert.equal(m.server.entry_point, pkg.bin['gameprijs-mcp']);
  assert.deepEqual(m.server.mcp_config.args, ["${__dirname}/server.mjs"]);
});

test("forwards structured content, prompts and resources without changing them", async () => {
  for (const method of ["resources/list","resources/read","prompts/list","tools/call"]) {
    const sample = { jsonrpc:"2.0", id:5, result:{ structuredContent:{ total_eur:2.99 }, _meta:{"openai/outputTemplate":"ui://widget/price-card.html"} } };
    const pass = createBridge({send: async (url, init) => {
        assert.equal(url, "https://gameprijs.nl/mcp");
        assert.equal(JSON.parse(init.body).method, method);
        return reply(sample);
    }});
    assert.deepEqual(await pass({ jsonrpc:"2.0", id:5, method }), sample);
  }
});
