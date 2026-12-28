#!/usr/bin/env node
/**
 * MCPSprint Stdio + Optional HTTP MCP Server (`src/mcp-server.mjs`)
 * Supports standard newline-delimited JSON-RPC 2.0 over stdio for Claude Desktop,
 * Cursor, Antigravity, and Speed Demon II MCP benchmark harnesses.
 */
import readline from 'node:readline';
import { handleMcpJsonRpc } from './mcp-core.mjs';

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', line => {
  const trimmed = String(line || '').trim();
  if (!trimmed) return;
  try {
    const req = JSON.parse(trimmed);
    const res = handleMcpJsonRpc(req);
    process.stdout.write(JSON.stringify(res) + '\n');
  } catch (err) {
    process.stdout.write(JSON.stringify({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: `Parse error: ${err?.message || err}` },
    }) + '\n');
  }
});
