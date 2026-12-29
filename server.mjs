#!/usr/bin/env node
/**
 * gameprijs-mcp: a bridge for programs that can only start a local MCP server.
 * It passes every message from standard input on to https://gameprijs.nl/mcp and writes the answer to standard output.
 * Programs that can open a remote MCP server do not need this file; give them that address.
 */
import { createInterface } from "node:readline";
import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const ENDPOINT = "https://gameprijs.nl/mcp";
const OWN = "io.modelcontextprotocol/";
/** A header holds only visible ASCII; anything else travels as base64. */
const headerValue = (text) => (/^[\x21-\x7e](?:[\x20-\x7e]*[\x21-\x7e])?$/.test(text) && !/^=\?base64\?.*\?=$/.test(text) ? text : `=?base64?${Buffer.from(text, "utf8").toString("base64")}?=`);

export function createBridge({ endpoint = ENDPOINT, send = fetch, timeoutMs = 30_000 } = {}) {
  let version = null;
  /** The answer to one message, or null when none is due. */
  return async function pass(message) {
    const id = message && typeof message === "object" ? message.id : undefined;
    const fault = (text) => (id === undefined ? null : { jsonrpc: "2.0", id, error: { code: -32603, message: text } });
    const headers = { "content-type": "application/json", accept: "application/json, text/event-stream" };
    const own = message?.params?._meta?.[`${OWN}protocolVersion`];
    if (own) {
      headers["mcp-protocol-version"] = String(own);
      headers["mcp-method"] = String(message.method);
      if (message.method === "tools/call") headers["mcp-name"] = headerValue(String(message.params?.name ?? ""));
    } else if (version && message?.method !== "initialize") headers["mcp-protocol-version"] = version;
    try {
      const response = await send(endpoint, { method: "POST", headers, body: JSON.stringify(message), signal: AbortSignal.timeout(timeoutMs) });
      const text = await response.text();
      if (!text) return response.ok ? null : fault(`Gameprijs.nl answered with status ${response.status}`);
      let answer;
      try { answer = JSON.parse(text); } catch { return fault(`Gameprijs.nl answered with status ${response.status}`); }
      if (message?.method === "initialize" && answer?.result?.protocolVersion) version = answer.result.protocolVersion;
      return id === undefined ? null : answer;
    } catch (error) {
      return fault(error?.name === "TimeoutError" ? "Gameprijs.nl did not answer in time" : "Gameprijs.nl cannot be reached");
    }
  };
}

export function run(input = process.stdin, output = process.stdout, options = {}) {
  const pass = createBridge({ endpoint: process.env.GAMEPRIJS_MCP_URL || ENDPOINT, ...options });
  const write = (message) => output.write(`${JSON.stringify(message)}\n`);
  // One at a time: the version agreed in the first message belongs to the ones after it.
  let line = Promise.resolve();
  createInterface({ input, crlfDelay: Infinity }).on("line", (raw) => {
    if (!raw.trim()) return;
    line = line.then(async () => {
      let message;
      try { message = JSON.parse(raw); } catch { return write({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }); }
      const answer = await pass(message);
      if (answer) write(answer);
    });
  });
}

const started = process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
if (started) run();
