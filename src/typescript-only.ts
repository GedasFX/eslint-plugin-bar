#!/usr/bin/env bun
import { execFileSync } from "node:child_process";

const files = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard", "*.js", "*.mjs", "*.cjs", "*.jsx"],
  { encoding: "utf8" },
).trim();

if (files) {
  console.error(`bar/typescript-only: the project writes TypeScript only; rename these to .ts or .tsx:\n${files}`);
  process.exit(1);
}
