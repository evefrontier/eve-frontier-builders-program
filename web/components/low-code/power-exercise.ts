import {
  POWER_OPERATION_IDS,
  POWER_SOURCE_HANDLE,
  POWER_TARGET_HANDLE,
  REQUEST_NODE_ID,
  generatePowerRule,
} from "./power-generator.mjs";

export { POWER_OPERATION_IDS, POWER_SOURCE_HANDLE, POWER_TARGET_HANDLE, REQUEST_NODE_ID };
export type PowerOperationId = (typeof POWER_OPERATION_IDS)[number];

export type PowerOperationNodeConfig = {
  id: PowerOperationId;
  kind: "power-op";
  label: string;
  symbol: string;
  symbolHref: string;
  summary: string;
};

export type PowerStepChoice = {
  id: string;
  label: string;
};

export type PowerStep = {
  id: string;
  title: string;
  instruction: string;
  question: string;
  context?: string;
  choices: PowerStepChoice[];
  rubric: {
    selection: PowerOperationId | null;
    answer: string;
    wrongSelection: string;
    incorrect: string;
    correct: string;
  };
  cases: string[];
};

export type PowerCase = {
  id: string;
  label: string;
  gridOn: boolean;
  capacityMw: string;
  demandMw: string;
  hasFuel: boolean;
  detail: string;
};

export type PowerExerciseDefinition = {
  schemaVersion: number;
  id: string;
  progressVersion: number;
  exercise: "power-grid-rule";
  graph: {
    nodes: PowerOperationNodeConfig[];
    request: {
      id: typeof REQUEST_NODE_ID;
      kind: "power-request";
      title: string;
      symbol: string;
      symbolHref: string;
      summary: string;
    };
    positions: Record<string, { x: number; y: number }>;
    initialSelection: PowerOperationId | null;
  };
  text: {
    eyebrow: string;
    recapTitle: string;
    recap: string;
    noAnswer: string;
    caseHeading: string;
    casePrompt: string;
  };
  steps: PowerStep[];
  cases: PowerCase[];
};

export type PowerLessonState = {
  lesson: number;
  placed: PowerOperationId[];
  selected: PowerOperationId | null;
  answer: string | null;
  checked: boolean;
  complete: boolean;
  positions: Record<string, { x: number; y: number }>;
};

export type PowerAction =
  | { type: "answer"; answer: string }
  | { type: "place"; id: PowerOperationId; position?: { x: number; y: number } }
  | { type: "unplace"; id: PowerOperationId }
  | { type: "connect"; selected: PowerOperationId | null }
  | { type: "check" }
  | { type: "continue" }
  | { type: "move"; id: string; position: { x: number; y: number } }
  | { type: "layout" }
  | { type: "reset" };

export type PowerCaseEvaluation =
  | { ok: false; message: string }
  | { ok: true; granted: boolean; outcomeLabel: string; message: string };

export const POWER_PROGRESS_SCHEMA_VERSION = 1;

const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === "object" && !Array.isArray(x);

const hasExactKeys = (x: unknown, keys: string[]): x is Record<string, unknown> =>
  isRecord(x) && Object.keys(x).length === keys.length && keys.every((k) => Object.hasOwn(x, k));

const isNonEmptyString = (x: unknown): x is string => typeof x === "string" && x.trim().length > 0;

const isSafeGitHubHref = (x: unknown): x is string =>
  typeof x === "string" && x.startsWith("https://github.com/evefrontier/world-contracts/blob/");

const isDecimalString = (x: unknown): x is string => typeof x === "string" && /^\d+$/.test(x);

export function validPosition(p: unknown): p is { x: number; y: number } {
  return (
    hasExactKeys(p, ["x", "y"]) &&
    typeof p.x === "number" &&
    typeof p.y === "number" &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    p.x >= -2000 &&
    p.x <= 2000 &&
    p.y >= -2000 &&
    p.y <= 2000
  );
}

/**
 * Validates a Power exercise YAML object at build time so malformed definitions
 * fail the build with an actionable message rather than crashing at render time.
 */
export function validatePowerExercise(value: unknown, from = "exercise"): PowerExerciseDefinition {
  function fail(reason: string): never {
    throw new Error(`${from}: invalid power-grid-rule exercise — ${reason}`);
  }
  if (!isRecord(value)) fail("expected a YAML object");
  if (value.exercise !== "power-grid-rule") fail(`expected exercise "power-grid-rule"`);
  if (value.schemaVersion !== 1) fail("schemaVersion must be 1");
  if (!isNonEmptyString(value.id)) fail("id must be a non-empty string");
  if (typeof value.progressVersion !== "number" || !Number.isInteger(value.progressVersion) || value.progressVersion < 1) {
    fail("progressVersion must be a positive integer");
  }

  if (!isRecord(value.graph)) fail("graph must be an object");
  if (!Array.isArray(value.graph.nodes) || value.graph.nodes.length !== POWER_OPERATION_IDS.length) {
    fail(`graph.nodes must contain exactly ${POWER_OPERATION_IDS.length} power-op nodes`);
  }
  const seenNodeIds = new Set<string>();
  for (const node of value.graph.nodes) {
    if (!isRecord(node)) fail("each graph.nodes entry must be an object");
    if (typeof node.id !== "string" || !(POWER_OPERATION_IDS as readonly string[]).includes(node.id)) {
      fail(`graph.nodes id must be one of ${POWER_OPERATION_IDS.join(", ")}`);
    }
    if (seenNodeIds.has(node.id)) fail(`duplicate node id "${node.id}"`);
    seenNodeIds.add(node.id);
    if (node.kind !== "power-op") fail(`node "${node.id}" kind must be "power-op"`);
    if (!isNonEmptyString(node.label)) fail(`node "${node.id}" label must be a non-empty string`);
    if (!isNonEmptyString(node.symbol)) fail(`node "${node.id}" symbol must be a non-empty string`);
    if (!isSafeGitHubHref(node.symbolHref)) fail(`node "${node.id}" symbolHref must point to evefrontier/world-contracts`);
    if (!isNonEmptyString(node.summary)) fail(`node "${node.id}" summary must be a non-empty string`);
  }

  if (!isRecord(value.graph.request)) fail("graph.request must be an object");
  if (value.graph.request.id !== REQUEST_NODE_ID || value.graph.request.kind !== "power-request") {
    fail(`graph.request must have id "${REQUEST_NODE_ID}" and kind "power-request"`);
  }
  if (!isNonEmptyString(value.graph.request.title) || !isNonEmptyString(value.graph.request.symbol) || !isNonEmptyString(value.graph.request.summary)) {
    fail("graph.request must have non-empty title, symbol, and summary");
  }
  if (!isSafeGitHubHref(value.graph.request.symbolHref)) {
    fail("graph.request.symbolHref must point to evefrontier/world-contracts");
  }

  const expectedIds = [...POWER_OPERATION_IDS, REQUEST_NODE_ID];
  if (!isRecord(value.graph.positions) || !hasExactKeys(value.graph.positions, expectedIds)) {
    fail(`graph.positions must define positions for ${expectedIds.join(", ")}`);
  }
  for (const id of expectedIds) {
    if (!validPosition(value.graph.positions[id])) {
      fail(`graph.positions.${id} must have finite x/y within [-2000, 2000]`);
    }
  }
  const validSelections: (string | null)[] = [null, ...POWER_OPERATION_IDS];
  if (!validSelections.includes(value.graph.initialSelection as string | null)) {
    fail(`graph.initialSelection must be null or one of ${POWER_OPERATION_IDS.join(", ")}`);
  }

  if (!isRecord(value.text)) fail("text must be an object");
  for (const key of ["eyebrow", "recapTitle", "recap", "noAnswer", "caseHeading", "casePrompt"] as const) {
    if (!isNonEmptyString(value.text[key])) fail(`text.${key} must be a non-empty string`);
  }

  if (!Array.isArray(value.cases)) fail("cases must be an array");
  const caseIds = new Set<string>();
  for (const entry of value.cases) {
    if (!isRecord(entry) || !isNonEmptyString(entry.id) || !isNonEmptyString(entry.label) || !isNonEmptyString(entry.detail)) {
      fail("each case must have non-empty id, label, and detail strings");
    }
    if (typeof entry.gridOn !== "boolean") fail(`case "${entry.id}" gridOn must be a boolean`);
    if (typeof entry.hasFuel !== "boolean") fail(`case "${entry.id}" hasFuel must be a boolean`);
    if (!isDecimalString(entry.capacityMw)) fail(`case "${entry.id}" capacityMw must be a decimal string`);
    if (!isDecimalString(entry.demandMw)) fail(`case "${entry.id}" demandMw must be a decimal string`);
    if (caseIds.has(entry.id)) fail(`duplicate case id "${entry.id}"`);
    caseIds.add(entry.id);
  }

  if (!Array.isArray(value.steps) || value.steps.length === 0) fail("steps must be a non-empty array");
  for (const step of value.steps) {
    if (!isRecord(step)) fail("each step must be an object");
    for (const key of ["id", "title", "instruction", "question"] as const) {
      if (!isNonEmptyString(step[key])) fail(`step.${key} must be a non-empty string`);
    }
    if (step.context !== undefined && !isNonEmptyString(step.context)) {
      fail(`step "${String(step.id)}" context must be a non-empty string`);
    }
    if (!Array.isArray(step.choices) || step.choices.length < 2) {
      fail(`step "${String(step.id)}" must have at least 2 choices`);
    }
    const choiceIds = new Set<string>();
    for (const choice of step.choices) {
      if (!isRecord(choice) || !isNonEmptyString(choice.id) || !isNonEmptyString(choice.label)) {
        fail(`step "${String(step.id)}" choices must have non-empty id and label`);
      }
      if (choiceIds.has(choice.id)) fail(`step "${String(step.id)}" has duplicate choice "${choice.id}"`);
      choiceIds.add(choice.id);
    }
    if (!isRecord(step.rubric)) fail(`step "${String(step.id)}" rubric must be an object`);
    if (!validSelections.includes(step.rubric.selection as string | null)) {
      fail(`step "${String(step.id)}" rubric.selection must be null or a valid power operation`);
    }
    if (typeof step.rubric.answer !== "string" || !choiceIds.has(step.rubric.answer)) {
      fail(`step "${String(step.id)}" rubric.answer must match one of its choices`);
    }
    for (const key of ["wrongSelection", "incorrect", "correct"] as const) {
      if (!isNonEmptyString(step.rubric[key])) fail(`step "${String(step.id)}" rubric.${key} must be a non-empty string`);
    }
    if (!Array.isArray(step.cases) || !step.cases.every((id: unknown) => typeof id === "string" && caseIds.has(id))) {
      fail(`step "${String(step.id)}" cases must reference defined case IDs`);
    }
  }

  return value as PowerExerciseDefinition;
}

export function isPowerExercise(value: unknown): value is PowerExerciseDefinition {
  if (!isRecord(value) || value.exercise !== "power-grid-rule") return false;
  try {
    validatePowerExercise(value);
    return true;
  } catch {
    return false;
  }
}

export function powerNodeIdsFor(def: PowerExerciseDefinition): string[] {
  return [...def.graph.nodes.map((n) => n.id), def.graph.request.id];
}

export function initialPowerState(def: PowerExerciseDefinition): PowerLessonState {
  const ids = powerNodeIdsFor(def);
  return {
    lesson: 1,
    placed: def.graph.initialSelection ? [def.graph.initialSelection] : [],
    selected: def.graph.initialSelection,
    answer: null,
    checked: false,
    complete: false,
    positions: Object.fromEntries(ids.map((id) => [id, { ...def.graph.positions[id] }])),
  };
}

export function powerGraphFor(def: PowerExerciseDefinition, state: PowerLessonState) {
  return {
    nodes: [
      ...def.graph.nodes.map((node) => ({
        id: node.id,
        type: node.kind,
        data: {},
        position: state.positions[node.id] ?? def.graph.positions[node.id],
      })),
      {
        id: def.graph.request.id,
        type: def.graph.request.kind,
        data: {},
        position: state.positions[def.graph.request.id] ?? def.graph.positions[def.graph.request.id],
      },
    ],
    edges: state.selected
      ? [
          {
            id: "selected-power-op",
            source: state.selected,
            sourceHandle: POWER_SOURCE_HANDLE,
            target: def.graph.request.id,
            targetHandle: POWER_TARGET_HANDLE,
          },
        ]
      : [],
  };
}

export function validatePowerState(def: PowerExerciseDefinition, s: unknown): s is PowerLessonState {
  const ids = powerNodeIdsFor(def);
  const opIds = def.graph.nodes.map((n) => n.id);
  const selections: (string | null)[] = [null, ...opIds];
  if (
    !hasExactKeys(s, ["lesson", "placed", "selected", "answer", "checked", "complete", "positions"]) ||
    typeof s.lesson !== "number" ||
    !Number.isInteger(s.lesson) ||
    s.lesson < 1 ||
    s.lesson > def.steps.length ||
    !Array.isArray(s.placed) ||
    !s.placed.every((id: unknown) => typeof id === "string" && (opIds as string[]).includes(id)) ||
    new Set(s.placed).size !== s.placed.length ||
    !selections.includes(s.selected as string | null) ||
    (s.selected !== null && !s.placed.includes(s.selected)) ||
    typeof s.checked !== "boolean" ||
    typeof s.complete !== "boolean" ||
    !hasExactKeys(s.positions, ids) ||
    !ids.every((id) => validPosition((s.positions as Record<string, unknown>)[id]))
  ) {
    return false;
  }
  const task = def.steps[s.lesson - 1];
  if (s.answer !== null && !task.choices.some((c) => c.id === s.answer)) return false;
  if (s.checked && (s.selected !== task.rubric.selection || s.answer !== task.rubric.answer)) return false;
  return s.complete === (s.lesson === def.steps.length && s.checked);
}

export function encodePowerProgress(def: PowerExerciseDefinition, state: PowerLessonState): string {
  if (!validatePowerState(def, state)) throw new Error("Refusing to save invalid lesson state.");
  return JSON.stringify({ schemaVersion: POWER_PROGRESS_SCHEMA_VERSION, lessonVersion: def.progressVersion, state });
}

export function decodePowerProgress(
  def: PowerExerciseDefinition,
  text: string | null,
): { state: PowerLessonState; message: string; restored: boolean } {
  const reset = (message: string) => ({ state: initialPowerState(def), message, restored: false });
  if (text === null) return reset("");
  if (typeof text !== "string" || text.length > 8000) return reset("Invalid saved progress was reset.");
  try {
    const data: unknown = JSON.parse(text);
    if (!hasExactKeys(data, ["schemaVersion", "lessonVersion", "state"])) {
      return reset("Invalid saved progress was reset.");
    }
    if (data.schemaVersion !== POWER_PROGRESS_SCHEMA_VERSION || data.lessonVersion !== def.progressVersion) {
      return reset("The lesson changed. Your old progress was reset.");
    }
    if (!validatePowerState(def, data.state)) return reset("Invalid saved progress was reset.");
    return { state: data.state, message: "", restored: true };
  } catch {
    return reset("Saved progress could not be read and was reset.");
  }
}

export function powerProgressFor(state: PowerLessonState) {
  return { current: state.lesson, completed: state.lesson - 1 + (state.checked ? 1 : 0) };
}

export function checkPowerAnswer(
  def: PowerExerciseDefinition,
  state: PowerLessonState,
): { correct: boolean; kind: "correct" | "incorrect" | "prerequisite"; message: string } {
  const task = def.steps[state.lesson - 1];
  const rubric = task.rubric;
  if (state.selected !== rubric.selection) return { correct: false, kind: "prerequisite", message: rubric.wrongSelection };
  if (state.answer === null) return { correct: false, kind: "prerequisite", message: def.text.noAnswer };
  return state.answer === rubric.answer
    ? { correct: true, kind: "correct", message: rubric.correct }
    : { correct: false, kind: "incorrect", message: rubric.incorrect };
}

export function transitionPower(
  def: PowerExerciseDefinition,
  state: PowerLessonState,
  action: PowerAction,
): { state: PowerLessonState; message: string } {
  const unchanged = (message: string) => ({ state, message });
  const ids = powerNodeIdsFor(def);
  const selections: (string | null)[] = [null, ...def.graph.nodes.map((n) => n.id)];

  switch (action.type) {
    case "answer":
      if (!def.steps[state.lesson - 1].choices.some((c) => c.id === action.answer)) {
        return unchanged("Choose one of the answers.");
      }
      return { state: { ...state, answer: action.answer, checked: false, complete: false }, message: "" };
    case "place": {
      if (!(POWER_OPERATION_IDS as readonly string[]).includes(action.id)) {
        return unchanged("Choose a prepared power operation from the toolbox.");
      }
      const nextPlaced = state.placed.includes(action.id) ? state.placed : [...state.placed, action.id];
      const nextPositions =
        action.position && validPosition(action.position)
          ? { ...state.positions, [action.id]: action.position }
          : state.positions;
      return { state: { ...state, placed: nextPlaced, positions: nextPositions }, message: "" };
    }
    case "unplace": {
      if (!state.placed.includes(action.id)) return { state, message: "" };
      const removedWire = state.selected === action.id;
      return {
        state: {
          ...state,
          placed: state.placed.filter((id) => id !== action.id),
          selected: removedWire ? null : state.selected,
          checked: removedWire ? false : state.checked,
          complete: removedWire ? false : state.complete,
        },
        message: "",
      };
    }
    case "connect": {
      if (!selections.includes(action.selected)) {
        return unchanged("Connect a prepared power operation to the power request.");
      }
      const nextPlaced =
        action.selected !== null && !state.placed.includes(action.selected)
          ? [...state.placed, action.selected]
          : state.placed;
      return { state: { ...state, placed: nextPlaced, selected: action.selected, checked: false, complete: false }, message: "" };
    }
    case "check": {
      const result = checkPowerAnswer(def, state);
      return {
        state: { ...state, checked: result.correct, complete: result.correct && state.lesson === def.steps.length },
        message: result.message,
      };
    }
    case "continue":
      if (!state.checked || state.lesson === def.steps.length) return unchanged("Finish this question first.");
      return {
        state: { ...state, lesson: state.lesson + 1, answer: null, checked: false, complete: false },
        message: "",
      };
    case "move":
      if (!ids.includes(action.id) || !validPosition(action.position)) {
        return unchanged("Keep nodes inside the canvas bounds.");
      }
      return {
        state: { ...state, positions: { ...state.positions, [action.id]: action.position } },
        message: "",
      };
    case "layout":
      return {
        state: { ...state, positions: initialPowerState(def).positions },
        message: "Layout reset. The wired operation is unchanged.",
      };
    case "reset":
      return { state: initialPowerState(def), message: "" };
  }
}

export function evaluatePowerCase(def: PowerExerciseDefinition, state: PowerLessonState, caseId: string): PowerCaseEvaluation {
  const entry = def.cases.find((c) => c.id === caseId);
  if (!entry) return { ok: false, message: "Choose a teaching case." };
  const generated = generatePowerRule(powerGraphFor(def, state));
  if (!generated.ok || !generated.normalised) {
    return { ok: false, message: "Connect one power operation before trying a case." };
  }
  const capacity = BigInt(entry.capacityMw);
  const demand = BigInt(entry.demandMw);
  const fits = demand <= capacity;
  const granted = entry.gridOn && entry.hasFuel && fits;

  let outcomeLabel = `Grants ${entry.demandMw} MW`;
  if (!entry.hasFuel) {
    outcomeLabel = "Aborts: EOutOfFuel (0 MW granted)";
  } else if (!entry.gridOn) {
    outcomeLabel = "Grid tripped / off (0 MW granted)";
  } else if (!fits) {
    outcomeLabel = "Overload trips grid (0 MW granted)";
  }

  return {
    ok: true,
    granted,
    outcomeLabel,
    message: entry.detail,
  };
}
