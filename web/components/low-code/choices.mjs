// @ts-check

/**
 * FNV-1a 32-bit hash for deriving a deterministic PRNG seed from a string.
 * @param {string} text
 * @returns {number}
 */
function hashSeed(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Mulberry32 PRNG returning values in [0, 1).
 * @param {number} seed
 * @returns {() => number}
 */
function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Returns a deterministically shuffled copy of `choices` for the given `seed`.
 * Never mutates the input array.
 * @template T
 * @param {readonly T[]} choices
 * @param {string} seed
 * @returns {T[]}
 */
export function shuffleChoices(choices, seed) {
  const result = [...choices];
  if (result.length <= 1) return result;
  const next = mulberry32(hashSeed(seed));
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}
