import { isDeepStrictEqual as equal } from "node:util";
import { json, plan, readProject } from "./files.mjs";

const object = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
function merge(before, after, actual, path) {
  if (equal(before, after) || equal(actual, after)) return actual;
  if (equal(before, actual)) return after;
  if (object(before) && object(after) && object(actual)) {
    const result = { ...actual };
    for (const key of new Set([
      ...Object.keys(before),
      ...Object.keys(after),
    ])) {
      const value = merge(
        before[key],
        after[key],
        actual[key],
        `${path}.${key}`,
      );
      if (value === undefined) delete result[key];
      else result[key] = value;
    }
    return result;
  }
  throw Error(`Conflict: ${path} (no files changed)`);
}
export function transition(root, old, next, raw, overlay, force) {
  if (Object.keys(old).some((key) => !(key in next)))
    throw Error(
      "Migration requires manual removal of obsolete files; no changes made",
    );
  const expected = { ...old, "unikit.config.json": raw };
  const delta = Object.fromEntries(
    Object.entries(next).filter(([k, v]) => v !== old[k]),
  );
  for (const key of Object.keys(delta)) {
    if (!key.endsWith(".json") || !old[key] || force) continue;
    const current = readProject(root, key);
    if (current === null || current === old[key]) continue;
    let parsed;
    try {
      parsed = JSON.parse(current);
    } catch {
      throw Error(`Conflict: ${key} is not valid JSON (no files changed)`);
    }
    delta[key] = json(
      merge(JSON.parse(old[key]), JSON.parse(next[key]), parsed, key),
    );
    expected[key] = current;
  }
  for (const key of Object.keys(overlay)) delete expected[key];
  return plan(root, { ...delta, ...overlay }, expected, force);
}
