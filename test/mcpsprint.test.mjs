import test from 'node:test';
import assert from 'node:assert/strict';
import { handleMcpJsonRpc } from '../src/mcp-core.mjs';

test('MCP initialize & tools/list conform to JSON-RPC 2.0', () => {
  const init = handleMcpJsonRpc({ jsonrpc: '2.0', id: 1, method: 'initialize' });
  assert.equal(init.result.serverInfo.name, 'mcpsprint-agent');
  const list = handleMcpJsonRpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(list.result.tools.length, 4);
});

test('graph_shortest_path returns exact Dijkstra optimum', () => {
  const res = handleMcpJsonRpc({
    jsonrpc: '2.0', id: 3, method: 'tools/call',
    params: {
      name: 'graph_shortest_path',
      arguments: {
        start: 'A', goal: 'D',
        edges: [
          { from: 'A', to: 'B', weight: 4 },
          { from: 'B', to: 'D', weight: 5 },
          { from: 'A', to: 'C', weight: 2 },
          { from: 'C', to: 'D', weight: 3 },
        ],
      },
    },
  });
  assert.deepEqual(res.result.structuredContent.path, ['A', 'C', 'D']);
  assert.equal(res.result.structuredContent.totalCost, 5);
});

test('constraint_budget_allocate solves exact 0/1 knapsack optimum', () => {
  const res = handleMcpJsonRpc({
    jsonrpc: '2.0', id: 4, method: 'tools/call',
    params: {
      name: 'constraint_budget_allocate',
      arguments: {
        budget: 10,
        items: [
          { id: 'x', cost: 6, value: 30 },
          { id: 'y', cost: 4, value: 25 },
          { id: 'z', cost: 5, value: 28 },
        ],
      },
    },
  });
  assert.equal(res.result.structuredContent.totalValue, 55);
  assert.equal(res.result.structuredContent.totalCost, 10);
});

test('cron_and_sla_planner computes exact serial availability & latency', () => {
  const res = handleMcpJsonRpc({
    jsonrpc: '2.0', id: 5, method: 'tools/call',
    params: {
      name: 'cron_and_sla_planner',
      arguments: { mode: 'serial', stepAvailabilitiesPct: [99.9, 99.9], stepLatenciesMs: [40, 60] },
    },
  });
  assert.equal(res.result.structuredContent.endToEndP95LatencyMs, 100);
  assert.ok(res.result.structuredContent.compositeAvailabilityPct > 99.79);
});
