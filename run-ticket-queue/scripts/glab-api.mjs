#!/usr/bin/env node
/**
 * GitLab API caller for tracker bookkeeping: `glab api` with raw byte capture,
 * so UTF-8 payloads and responses survive Windows shells (PowerShell `>`
 * writes UTF-16; cmd mangles `%2F`). Refuses to guess: the endpoint is passed
 * verbatim, the payload comes from a JSON file.
 *
 *   node glab-api.mjs GET  "projects/<path%2Fslug>/issues/55"
 *   node glab-api.mjs POST "projects/<path%2Fslug>/issues" payload.json
 *
 * Auth rides the machine's glab login. Raw JSON response goes to stdout.
 */
import { spawnSync } from "node:child_process";

const [method, endpoint, payloadFile] = process.argv.slice(2);
if (!method || !endpoint) {
  console.error('usage: node glab-api.mjs <GET|POST|PUT> "<endpoint>" [payload.json]');
  process.exit(2);
}
const args = ["api", endpoint, "--method", method.toUpperCase()];
if (payloadFile) args.push("--input", payloadFile);
const r = spawnSync("glab", args, {
  shell: process.platform === "win32", // glab resolves through .cmd on Windows
  maxBuffer: 64 * 1024 * 1024,
});
process.stdout.write(r.stdout);
if (r.status !== 0) process.stderr.write(r.stderr);
process.exit(r.status ?? 1);
