import test from "node:test";
import assert from "node:assert/strict";
import {
  POWER_OPERATION_IDS,
  POWER_SOURCE_HANDLE,
  POWER_TARGET_HANDLE,
  REQUEST_NODE_ID,
  generatePowerRule,
} from "./power-generator.mjs";
import { correspondingLines } from "./source.mjs";

function makeGraph(
  selected = "request-online",
  positions = {
    "request-online": { x: 0, y: 0 },
    "request-offline": { x: 0, y: 150 },
    "start-grid": { x: 0, y: 300 },
    "check-online": { x: 0, y: 450 },
    [REQUEST_NODE_ID]: { x: 380, y: 225 },
  },
) {
  return {
    nodes: [
      ...POWER_OPERATION_IDS.map((id) => ({ id, type: "power-op", data: {}, position: positions[id] })),
      { id: REQUEST_NODE_ID, type: "power-request", data: {}, position: positions[REQUEST_NODE_ID] },
    ],
    edges: selected
      ? [
          {
            id: "selected-power-op",
            source: selected,
            sourceHandle: POWER_SOURCE_HANDLE,
            target: REQUEST_NODE_ID,
            targetHandle: POWER_TARGET_HANDLE,
          },
        ]
      : [],
  };
}

test("generates deterministic Move for all four Power operations", () => {
  const reqOn = generatePowerRule(makeGraph("request-online"));
  assert.equal(reqOn.ok, true);
  assert.equal(reqOn.normalised?.operation, "request-online");
  assert.match(reqOn.source ?? "", /grid_load::set_desired_state\(entity, &mut req, module_id, true, clock\);/);
  assert.match(reqOn.source ?? "", /entity\.verify_owner\(&mut req, owner_cap\);/);

  const reqOff = generatePowerRule(makeGraph("request-offline"));
  assert.equal(reqOff.ok, true);
  assert.match(reqOff.source ?? "", /grid_load::set_desired_state\(entity, &mut req, module_id, false, clock\);/);

  const start = generatePowerRule(makeGraph("start-grid"));
  assert.equal(start.ok, true);
  assert.match(start.source ?? "", /power_grid::set_power_grid\(entity, &mut req, true, clock\);/);
  assert.match(start.source ?? "", /entity\.complete_request\(req\);/);

  const check = generatePowerRule(makeGraph("check-online"));
  assert.equal(check.ok, true);
  assert.match(check.source ?? "", /grid_load::assert_online\(entity, req, clock\);/);
  assert.doesNotMatch(check.source ?? "", /verify_owner/);
});

test("maps line ownership to connected operation and power-request", () => {
  const start = generatePowerRule(makeGraph("start-grid"));
  assert.equal(start.ok, true);
  const startLines = correspondingLines(start.lines, "start-grid");
  const unusedLines = correspondingLines(start.lines, "request-online");
  const reqLines = correspondingLines(start.lines, REQUEST_NODE_ID);
  assert.equal(startLines.length, 2);
  assert.deepEqual(unusedLines, []);
  assert.equal(reqLines.length, 4);
  assert.ok(reqLines.includes(startLines[1]));
});

test("output is byte-identical regardless of node positions or insertion order", () => {
  const a = generatePowerRule(makeGraph("check-online"));
  const moved = makeGraph("check-online", {
    "request-online": { x: 999, y: -420 },
    "request-offline": { x: -120, y: 800 },
    "start-grid": { x: 42, y: 42 },
    "check-online": { x: -500, y: -500 },
    [REQUEST_NODE_ID]: { x: 5, y: 5 },
  });
  moved.nodes.reverse();
  const b = generatePowerRule(moved);
  assert.equal(b.ok, true);
  assert.equal(a.source, b.source);
});

test("rejects disconnected, duplicate, invalid-endpoint, and invalid-handle graphs", () => {
  const empty = generatePowerRule(makeGraph(null));
  assert.equal(empty.ok, false);
  assert.equal(empty.source, null);
  assert.equal(empty.diagnostics[0]?.code, "EDGE_COUNT");

  const badHandle = makeGraph("start-grid");
  badHandle.edges[0].targetHandle = "wrong";
  const badHandleRes = generatePowerRule(badHandle);
  assert.equal(badHandleRes.ok, false);
  assert.equal(badHandleRes.diagnostics[0]?.code, "EDGE_PORT");

  const badEndpoint = makeGraph("start-grid");
  badEndpoint.edges[0].target = "request-online";
  const badEndpointRes = generatePowerRule(badEndpoint);
  assert.equal(badEndpointRes.ok, false);
  assert.equal(badEndpointRes.diagnostics[0]?.code, "EDGE_ENDPOINT");

  const dupNode = makeGraph("start-grid");
  dupNode.nodes[1].id = "request-online";
  const dupRes = generatePowerRule(dupNode);
  assert.equal(dupRes.ok, false);
  assert.equal(dupRes.diagnostics[0]?.code, "NODE_DUPLICATE");
});
