import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { parse } from "yaml";
import {
  POWER_PROGRESS_SCHEMA_VERSION,
  checkPowerAnswer,
  decodePowerProgress,
  encodePowerProgress,
  evaluatePowerCase,
  initialPowerState,
  transitionPower,
  validatePowerExercise,
  validatePowerState,
} from "./power-exercise.ts";

const yamlPath = join(
  process.cwd(),
  "..",
  "curriculum",
  "lessons",
  "pillar-1",
  "low-code-smart-assemblies",
  "fuel-generators-and-module-power.yaml",
);
const exercise = validatePowerExercise(parse(readFileSync(yamlPath, "utf8")), "fuel-generators-and-module-power.yaml");

test("validatePowerExercise accepts the checked-in lesson YAML and rejects malformed definitions", () => {
  assert.equal(exercise.id, "fuel-generators-and-module-power");
  assert.equal(exercise.steps.length, 3);

  const badHref = structuredClone(exercise);
  badHref.graph.nodes[0].symbolHref = "https://evil.example/grid_load.move";
  assert.throws(() => validatePowerExercise(badHref), /world-contracts/);

  const badMw = structuredClone(exercise);
  badMw.cases[0].capacityMw = 10;
  assert.throws(() => validatePowerExercise(badMw), /decimal string/);

  const badCaseRef = structuredClone(exercise);
  badCaseRef.steps[0].cases = ["nonexistent"];
  assert.throws(() => validatePowerExercise(badCaseRef), /defined case IDs/);
});

test("state transitions walk all 3 steps and keep layout resets separate from checked state", () => {
  let state = initialPowerState(exercise);
  assert.equal(state.lesson, 1);

  // Wrong selection before checking
  state = transitionPower(exercise, state, { type: "answer", answer: "trips-zero" }).state;
  const prereq = checkPowerAnswer(exercise, state);
  assert.equal(prereq.kind, "prerequisite");
  assert.equal(prereq.correct, false);

  // Wire request-online and check wrong answer
  state = transitionPower(exercise, state, { type: "connect", selected: "request-online" }).state;
  state = transitionPower(exercise, state, { type: "answer", answer: "partial-ten" }).state;
  const wrong = checkPowerAnswer(exercise, state);
  assert.equal(wrong.kind, "incorrect");
  assert.equal(wrong.correct, false);

  // Layout reset preserves answer and selection without mutating operation
  const moved = transitionPower(exercise, state, { type: "move", id: "request-online", position: { x: 100, y: 50 } }).state;
  const resetLayout = transitionPower(exercise, moved, { type: "layout" });
  assert.equal(resetLayout.state.selected, "request-online");
  assert.equal(resetLayout.state.answer, "partial-ten");
  assert.equal(resetLayout.state.checked, false);
  assert.deepEqual(resetLayout.state.positions["request-online"], exercise.graph.positions["request-online"]);

  // Answer correctly and advance through Step 2 and Step 3
  state = transitionPower(exercise, resetLayout.state, { type: "answer", answer: "trips-zero" }).state;
  state = transitionPower(exercise, state, { type: "check" }).state;
  assert.equal(state.checked, true);

  state = transitionPower(exercise, state, { type: "continue" }).state;
  assert.equal(state.lesson, 2);
  state = transitionPower(exercise, state, { type: "connect", selected: "start-grid" }).state;
  state = transitionPower(exercise, state, { type: "answer", answer: "explicit-restart" }).state;
  state = transitionPower(exercise, state, { type: "check" }).state;
  assert.equal(state.checked, true);

  state = transitionPower(exercise, state, { type: "continue" }).state;
  assert.equal(state.lesson, 3);
  state = transitionPower(exercise, state, { type: "connect", selected: "check-online" }).state;
  state = transitionPower(exercise, state, { type: "answer", answer: "aborts-check" }).state;
  state = transitionPower(exercise, state, { type: "check" }).state;
  assert.equal(state.complete, true);
});

test("encodePowerProgress / decodePowerProgress round-trip and reset on version mismatch or corruption", () => {
  const state = transitionPower(exercise, initialPowerState(exercise), { type: "connect", selected: "start-grid" }).state;
  assert.equal(validatePowerState(exercise, state), true);

  const encoded = encodePowerProgress(exercise, state);
  const restored = decodePowerProgress(exercise, encoded);
  assert.equal(restored.restored, true);
  assert.equal(restored.message, "");
  assert.deepEqual(restored.state, state);

  const oldVersion = JSON.stringify({
    schemaVersion: POWER_PROGRESS_SCHEMA_VERSION + 99,
    lessonVersion: exercise.progressVersion,
    state,
  });
  const resetOld = decodePowerProgress(exercise, oldVersion);
  assert.equal(resetOld.restored, false);
  assert.match(resetOld.message, /changed/i);

  const corrupt = decodePowerProgress(exercise, "{not json");
  assert.equal(corrupt.restored, false);
  assert.match(corrupt.message, /could not be read/i);
});

test("place and unplace manage canvas bricks and clear wires when removing a wired brick", () => {
  let state = initialPowerState(exercise);
  assert.deepEqual(state.placed, []);

  state = transitionPower(exercise, state, { type: "place", id: "start-grid", position: { x: 50, y: 120 } }).state;
  assert.deepEqual(state.placed, ["start-grid"]);
  assert.deepEqual(state.positions["start-grid"], { x: 50, y: 120 });

  state = transitionPower(exercise, state, { type: "connect", selected: "start-grid" }).state;
  assert.equal(state.selected, "start-grid");

  state = transitionPower(exercise, state, { type: "unplace", id: "start-grid" }).state;
  assert.deepEqual(state.placed, []);
  assert.equal(state.selected, null);
});

test("evaluatePowerCase reports fitting grant, overload trip, tripped state, and out-of-fuel accurately", () => {
  const wired = transitionPower(exercise, initialPowerState(exercise), { type: "connect", selected: "start-grid" }).state;

  const fits = evaluatePowerCase(exercise, wired, "fits");
  assert.equal(fits.ok, true);
  if (fits.ok) {
    assert.equal(fits.granted, true);
    assert.match(fits.outcomeLabel, /Grants 6 MW/);
  }

  const overload = evaluatePowerCase(exercise, wired, "overload");
  assert.equal(overload.ok, true);
  if (overload.ok) {
    assert.equal(overload.granted, false);
    assert.match(overload.outcomeLabel, /Overload trips grid/);
  }

  const tripped = evaluatePowerCase(exercise, wired, "still-tripped");
  assert.equal(tripped.ok, true);
  if (tripped.ok) {
    assert.equal(tripped.granted, false);
    assert.match(tripped.outcomeLabel, /Grid tripped/);
  }

  const noFuel = evaluatePowerCase(exercise, wired, "out-of-fuel");
  assert.equal(noFuel.ok, true);
  if (noFuel.ok) {
    assert.equal(noFuel.granted, false);
    assert.match(noFuel.outcomeLabel, /EOutOfFuel/);
  }
});
