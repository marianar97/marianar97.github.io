// Runs when Claude is about to end its turn. If code or content has changed since the checks last
// passed, it runs the type check, the tests, and the content check. A failure is printed and the
// script exits with 2, which sends Claude back to fix it.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}
const git = (...args) =>
  spawnSync("git", ["-C", input.cwd ?? process.cwd(), ...args], {
    encoding: "utf8",
  }).stdout;
const root = git("rev-parse", "--show-toplevel").trim();
const bin = (name) => path.join(root, "node_modules/.bin", name);
// Nothing to check with until `npm install` has run.
if (!root || !existsSync(bin("tsc"))) process.exit(0);

// The uncommitted files these checks read. A renamed file is followed by its old name, which is skipped.
const entries = git("status", "--porcelain", "-z", "--untracked-files=all")
  .split("\0")
  .filter(Boolean);
const changed = [];
for (let i = 0; i < entries.length; i++) {
  const file = entries[i].slice(3);
  if (/^[RC]/.test(entries[i])) i++;
  if (/\.(ts|tsx|js|mjs|json)$/.test(file) || file.startsWith("content/"))
    changed.push(file);
}
if (!changed.length) process.exit(0);

// The files' sizes and times stand for the state of the code. If the checks already passed on
// exactly this state, they are not run again.
const state = createHash("sha256");
state.update(git("rev-parse", "HEAD"));
for (const file of changed) {
  const stats = statSync(path.join(root, file), { throwIfNoEntry: false });
  state.update(
    `${file}:${stats ? `${stats.size}:${stats.mtimeMs}` : "deleted"}\n`,
  );
}
const fingerprint = state.digest("hex");
const passed = path.join(
  git("rev-parse", "--absolute-git-dir").trim(),
  "claude-checks-passed",
);
if (existsSync(passed) && readFileSync(passed, "utf8") === fingerprint)
  process.exit(0);

const problems = [];
function check(label, command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8" });
  // The end of the output is where a failure is summarized.
  if (result.status !== 0)
    problems.push(
      `${label}\n${(result.stdout + result.stderr).trim().split("\n").slice(-60).join("\n")}`,
    );
}

// Route types are regenerated first, so a page that was renamed or removed is not reported as missing.
spawnSync(bin("next"), ["typegen"], { cwd: root });
check("The type check failed:", bin("tsc"), ["--noEmit"]);
check("Tests failed:", process.execPath, ["--test", "tests/"]);
check("The content check failed:", process.execPath, [
  "scripts/check-content.mjs",
]);

if (!problems.length) {
  writeFileSync(passed, fingerprint);
  process.exit(0);
}
// Claude has already been sent back once this turn. The person is told instead, so the turn can end.
if (input.stop_hook_active) {
  console.log(
    JSON.stringify({
      systemMessage: `Checks are still failing:\n${problems.join("\n\n")}`,
    }),
  );
  process.exit(0);
}
console.error(problems.join("\n\n"));
process.exit(2);
