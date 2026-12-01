// @ts-check

export const POWER_OPERATION_IDS = /** @type {const} */ ([
  "request-online",
  "request-offline",
  "start-grid",
  "check-online",
]);

export const REQUEST_NODE_ID = "power-request";
export const POWER_SOURCE_HANDLE = "exec-out";
export const POWER_TARGET_HANDLE = "exec-in";

const nodeKinds = new Map([
  ["request-online", "power-op"],
  ["request-offline", "power-op"],
  ["start-grid", "power-op"],
  ["check-online", "power-op"],
  [REQUEST_NODE_ID, "power-request"],
]);

const nodeFields = [
  "id",
  "type",
  "data",
  "position",
  "selected",
  "dragging",
  "measured",
  "width",
  "height",
  "zIndex",
];

/** @param {unknown} value @returns {value is Record<string, unknown>} */
const isRecord = (value) =>
  value !== null &&
  typeof value === "object" &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

/** @param {Record<string, unknown>} record @param {string[]} keys */
const hasOnly = (record, keys) => Object.keys(record).every((key) => keys.includes(key));

/** @typedef {{ code: string; message: string; nodeId?: string }} GeneratorDiagnostic */
/** @typedef {{ text: string; owners: string[] }} GeneratedLine */
/** @typedef {{ ok: boolean; normalised: { operation: string } | null; source: string | null; lines: GeneratedLine[]; diagnostics: GeneratorDiagnostic[] }} PowerGenerationResult */

/** @param {GeneratorDiagnostic[]} diagnostics @returns {PowerGenerationResult} */
const failure = (diagnostics) => ({ ok: false, normalised: null, source: null, lines: [], diagnostics });

/** @param {string} code @param {string} message @param {string} [nodeId] @returns {GeneratorDiagnostic} */
const diagnostic = (code, message, nodeId) => (nodeId ? { code, message, nodeId } : { code, message });

/**
 * Accept plain graph data and generate deterministic Move text for the Power grid control lesson.
 * Positions and node insertion order do not affect the emitted Move source.
 * Signatures verified against evefrontier/world-contracts dev commit e1eff82e84f89d4ed66bbcfd5949c9f3a817bd99.
 * @param {unknown} graph
 * @returns {PowerGenerationResult}
 */
export function generatePowerRule(graph) {
  if (
    !isRecord(graph) ||
    !Object.hasOwn(graph, "nodes") ||
    !Object.hasOwn(graph, "edges") ||
    !Array.isArray(graph.nodes) ||
    !Array.isArray(graph.edges)
  ) {
    return failure([diagnostic("GRAPH_SHAPE", "Provide a graph with nodes and edges arrays.")]);
  }
  if (!hasOnly(graph, ["nodes", "edges", "viewport"])) {
    return failure([diagnostic("GRAPH_FIELDS", "Only nodes, edges and optional viewport metadata are supported.")]);
  }
  if (graph.nodes.length !== nodeKinds.size) {
    return failure([diagnostic("NODE_COUNT", "Use the four prepared power operations and one power request node.")]);
  }
  if (graph.edges.length !== 1) {
    return failure([diagnostic("EDGE_COUNT", "Connect exactly one power operation to the power request.")]);
  }
  const edge = graph.edges[0];
  if (!isRecord(edge)) {
    return failure([diagnostic("EDGE_SHAPE", "The selected connection must be a plain data record.")]);
  }
  if (!hasOnly(edge, ["id", "source", "sourceHandle", "target", "targetHandle", "selected", "type"])) {
    return failure([diagnostic("EDGE_FIELDS", "Only a typed connection and optional canvas metadata are supported.")]);
  }
  if (
    !Object.hasOwn(edge, "source") ||
    !Object.hasOwn(edge, "target") ||
    typeof edge.source !== "string" ||
    !(/** @type {readonly string[]} */ (POWER_OPERATION_IDS)).includes(edge.source) ||
    edge.target !== REQUEST_NODE_ID
  ) {
    return failure([
      diagnostic("EDGE_ENDPOINT", "Connect one prepared power operation to power-request; cycles are unsupported."),
    ]);
  }
  if (
    !Object.hasOwn(edge, "sourceHandle") ||
    !Object.hasOwn(edge, "targetHandle") ||
    edge.sourceHandle !== POWER_SOURCE_HANDLE ||
    edge.targetHandle !== POWER_TARGET_HANDLE
  ) {
    return failure([diagnostic("EDGE_PORT", "Connect the operation's Request out port to the power request's Request in port.")]);
  }

  /** @type {GeneratorDiagnostic[]} */
  const diagnostics = [];
  /** @type {Map<string, Record<string, unknown>>} */
  const nodes = new Map();

  for (const node of graph.nodes) {
    if (!isRecord(node)) {
      diagnostics.push(diagnostic("NODE_SHAPE", "Each node must be a plain data record."));
      continue;
    }
    if (!Object.hasOwn(node, "id") || typeof node.id !== "string" || !nodeKinds.has(node.id)) {
      diagnostics.push(diagnostic("NODE_ID", "Use only the prepared power operation nodes and power-request."));
      continue;
    }
    const id = node.id;
    if (nodes.has(id)) {
      diagnostics.push(diagnostic("NODE_DUPLICATE", "Each prepared node must appear exactly once.", id));
      continue;
    }
    nodes.set(id, node);
    if (!hasOnly(node, nodeFields)) {
      diagnostics.push(diagnostic("NODE_FIELDS", "Use only lesson data and supported canvas metadata.", id));
    }
    if (!Object.hasOwn(node, "type") || node.type !== nodeKinds.get(id)) {
      diagnostics.push(diagnostic("NODE_TYPE", "Keep the prepared power-op and power-request node kinds.", id));
    }
    if (!Object.hasOwn(node, "data") || !isRecord(node.data) || !hasOnly(node.data, [])) {
      diagnostics.push(diagnostic("NODE_DATA", "Prepared power nodes have fixed configuration in this lesson.", id));
    }
  }
  if (diagnostics.length) return failure(diagnostics);

  const selectedId = edge.source;
  /** @type {GeneratedLine[]} */
  const lines = [];
  /** @param {string} text @param {string[]} [owners] */
  const line = (text, owners = []) => lines.push({ text, owners });
  const req = [REQUEST_NODE_ID];
  const both = [selectedId, REQUEST_NODE_ID];

  line("// Generated Power lesson configuration (uncompiled; targets world-contracts/dev e1eff82e).");
  if (selectedId === "check-online") {
    line("// OnlineRequirement must already be queued on `req` by the caller's action.");
  } else {
    line("// Owner check and request completion are fixed scaffold.");
  }
  line("module power_rule_proof::grid_control;");
  line("");

  if (selectedId === "request-online" || selectedId === "request-offline") {
    const desired = selectedId === "request-online" ? "true" : "false";
    line("use core::{access_cap::AccessCap, entity::Entity, request::Request};");
    line("use power::grid_load;", [selectedId]);
    line("use sui::clock::Clock;");
    line("");
    line("public fun update_module_request(");
    line("    entity: &mut Entity,");
    line("    mut req: Request,", req);
    line("    owner_cap: &AccessCap,");
    line("    module_id: u64,");
    line("    clock: &Clock,");
    line(") {");
    line(`    grid_load::set_desired_state(entity, &mut req, module_id, ${desired}, clock);`, both);
    line("    entity.verify_owner(&mut req, owner_cap);", req);
    line("    entity.complete_request(req);", req);
    line("}");
  } else if (selectedId === "start-grid") {
    line("use core::{access_cap::AccessCap, entity::Entity, request::Request};");
    line("use power::power_grid;", [selectedId]);
    line("use sui::clock::Clock;");
    line("");
    line("public fun restart_grid(");
    line("    entity: &mut Entity,");
    line("    mut req: Request,", req);
    line("    owner_cap: &AccessCap,");
    line("    clock: &Clock,");
    line(") {");
    line("    power_grid::set_power_grid(entity, &mut req, true, clock);", both);
    line("    entity.verify_owner(&mut req, owner_cap);", req);
    line("    entity.complete_request(req);", req);
    line("}");
  } else {
    line("use core::{entity::Entity, request::Request};");
    line("use power::grid_load;", [selectedId]);
    line("use sui::clock::Clock;");
    line("");
    line("public fun verify_module_grant(");
    line("    entity: &mut Entity,");
    line("    req: &mut Request,", req);
    line("    clock: &Clock,");
    line(") {");
    line("    grid_load::assert_online(entity, req, clock);", both);
    line("}");
  }

  return {
    ok: true,
    normalised: { operation: selectedId },
    source: lines.map((entry) => entry.text).join("\n") + "\n",
    lines,
    diagnostics: [],
  };
}
