import {
  lstatSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  unlinkSync,
  rmdirSync,
  realpathSync,
  renameSync,
  linkSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, resolve, relative, sep, isAbsolute } from "node:path";
import { randomUUID } from "node:crypto";

export const json = (value) => JSON.stringify(value, null, 2) + "\n";
export const stat = (path) => lstatSync(path, { throwIfNoEntry: false });
export function run(program, args, cwd, machine, capture = false) {
  const r = spawnSync(program, args, {
    cwd,
    stdio: machine
      ? ["inherit", capture ? "pipe" : 2, 2]
      : ["inherit", capture ? "pipe" : "inherit", "inherit"],
    encoding: capture ? "utf8" : undefined,
    maxBuffer: 16 * 1024 * 1024,
    shell: process.platform === "win32" && program === "npm",
  });
  if (r.error || r.status !== 0)
    throw Error(
      `${program} ${args.join(" ")} failed: ${r.error?.message ?? r.status ?? r.signal}`,
    );
  return capture ? r.stdout : undefined;
}
export function result(stdout) {
  const lines = String(stdout).split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i] !== "{") continue;
    try {
      return JSON.parse(lines.slice(i).join("\n"));
    } catch {}
  }
  return {};
}
function inspect(root, key) {
  const file = resolve(root, key);
  const rel = relative(root, file);
  if (!rel || rel.startsWith("..") || isAbsolute(rel))
    throw Error(`Outside project: ${key}`);
  let dir = root;
  for (const part of ["", ...rel.split(sep).slice(0, -1)]) {
    dir = resolve(dir, part);
    const s = stat(dir);
    if (s && !s.isDirectory()) throw Error(`Not a plain directory: ${dir}`);
  }
  const s = stat(file);
  if (s && !s.isFile()) throw Error(`Not a plain file: ${file}`);
  return s ? readFileSync(file, "utf8") : null;
}
export function readProject(root, key) {
  return inspect(root, key);
}
export function projectRoot(parent, name) {
  return resolve(realpathSync(parent), name);
}
export function plan(root, files, expected = {}, force = false) {
  return Object.entries(files).flatMap(([key, after]) => {
    const before = inspect(root, key);
    if (before === after) return [];
    if (before !== null && before !== expected[key] && !force)
      throw Error(`Conflict: ${key} (no files changed)`);
    return [{ key, before, after }];
  });
}
export function apply(root, changes) {
  const dirs = [],
    done = [];
  function ensure(dir) {
    if (stat(dir)) return;
    ensure(dirname(dir));
    mkdirSync(dir);
    dirs.push(dir);
  }
  function put(path, text, fresh) {
    const tmp = resolve(dirname(path), `.unikit-${randomUUID()}.tmp`);
    writeFileSync(tmp, text, { flag: "wx", mode: stat(path)?.mode ?? 0o644 });
    try {
      if (fresh) linkSync(tmp, path);
      else renameSync(tmp, path);
    } finally {
      if (stat(tmp)) unlinkSync(tmp);
    }
  }
  try {
    for (const c of changes) {
      if (inspect(root, c.key) !== c.before)
        throw Error(`File changed during execution: ${c.key}`);
      const path = resolve(root, c.key);
      ensure(dirname(path));
      put(path, c.after, c.before === null);
      done.push(c);
    }
  } catch (error) {
    for (const c of done.reverse()) {
      if (inspect(root, c.key) !== c.after) continue;
      const path = resolve(root, c.key);
      if (c.before === null) unlinkSync(path);
      else put(path, c.before, false);
    }
    for (const dir of dirs.reverse()) {
      try {
        rmdirSync(dir);
      } catch {}
    }
    throw error;
  }
}
