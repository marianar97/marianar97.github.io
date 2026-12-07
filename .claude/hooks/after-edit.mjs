// Runs after Claude edits or writes a file, and looks only at that file: ESLint and then Prettier for
// code, the content check and markdownlint for writing. Each takes a second or two.
// A problem is printed and the script exits with 2, which hands the message back to Claude.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}
const file = input.tool_input?.file_path ?? input.tool_response?.filePath;
if (!file || !existsSync(file)) process.exit(0);

// The file may be in another working copy of the repo, so its own root is used, not the session's.
const root = spawnSync(
  "git",
  ["-C", path.dirname(file), "rev-parse", "--show-toplevel"],
  { encoding: "utf8" },
).stdout.trim();
const bin = (name) => path.join(root, "node_modules/.bin", name);
// Nothing to check with until `npm install` has run.
if (!root || !existsSync(bin("eslint"))) process.exit(0);

const relative = path.relative(root, file);
const problems = [];
function check(label, command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8" });
  if (result.status !== 0)
    problems.push(`${label}\n${result.stderr.trim() || result.stdout.trim()}`);
}

if (/\.(ts|tsx|js|mjs)$/.test(relative)) {
  check(`ESLint found problems in ${relative}:`, bin("eslint"), [
    "--fix",
    relative,
  ]);
}
// Prettier formats the file in place. It skips Markdown and any kind of file it does not know.
if (existsSync(bin("prettier"))) {
  check(`Prettier could not format ${relative}:`, bin("prettier"), [
    "--write",
    "--ignore-unknown",
    relative,
  ]);
}
if (relative.endsWith(".md")) {
  // A note, book, or link: the same property checks the build makes.
  if (relative.startsWith("content/"))
    check("The content check failed:", process.execPath, [
      "scripts/check-content.mjs",
    ]);
  if (existsSync(bin("markdownlint-cli2")))
    check(
      `markdownlint found problems in ${relative}:`,
      bin("markdownlint-cli2"),
      ["--no-globs", relative],
    );
}

if (problems.length) {
  console.error(problems.join("\n\n"));
  process.exit(2);
}
