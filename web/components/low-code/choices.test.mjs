import test from "node:test";
import assert from "node:assert/strict";
import { shuffleChoices } from "./choices.mjs";

test("shuffleChoices preserves all items, does not mutate input, and is deterministic per seed", () => {
  const input = [
    { id: "a", label: "First" },
    { id: "b", label: "Second" },
    { id: "c", label: "Third" },
  ];
  const snapshot = structuredClone(input);
  const first = shuffleChoices(input, "lesson-1:step-1:42");
  const second = shuffleChoices(input, "lesson-1:step-1:42");

  assert.deepEqual(input, snapshot);
  assert.deepEqual(first, second);
  assert.deepEqual(
    first.map((c) => c.id).sort(),
    ["a", "b", "c"],
  );
});

test("shuffleChoices varies the position of the first item across different seeds", () => {
  const input = ["a", "b", "c"];
  const positions = new Set();
  for (let seed = 0; seed < 30; seed += 1) {
    positions.add(shuffleChoices(input, `step:${seed}`).indexOf("a"));
  }
  assert.equal(positions.size, 3);
});
