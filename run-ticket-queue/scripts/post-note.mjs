#!/usr/bin/env node
/**
 * Tracker note poster: posts an ASCII note body to a GitLab issue without
 * hand-rolling the JSON each time (quotes/newlines in note bodies are exactly
 * where inline `--body` breaks).
 *
 *   node post-note.mjs <project-path> <issue-iid> <body-file>
 *   e.g. node post-note.mjs iesa/retractbasenewfront 55 note55-body.txt
 *
 * Auth rides the machine's glab login. Refuses non-ASCII bodies: tracker
 * notes are ASCII by convention (mojibake survives one copy-paste too many).
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [project, iid, bodyFile] = process.argv.slice(2);
if (!project || !iid || !bodyFile) {
  console.error("usage: node post-note.mjs <project-path> <issue-iid> <body-file>");
  process.exit(2);
}

const body = readFileSync(bodyFile, "utf8").trim();
const bad = [...body].filter((c) => c.codePointAt(0) > 126);
if (bad.length) {
  console.error(`body is not ASCII: ${[...new Set(bad)].join(" ")} — fix the file, not the poster`);
  process.exit(1);
}

const json = join(tmpdir(), `post-note-${iid}.json`);
writeFileSync(json, JSON.stringify({ body }));
const res = execFileSync(
  "glab",
  [
    "api",
    `projects/${project.replace(/\//g, "%2F")}/issues/${iid}/notes`,
    "--method",
    "POST",
    "--input",
    json,
  ],
  { encoding: "utf8" },
);
console.log(`note ${JSON.parse(res).id} posted to ${project}#${iid}`);
