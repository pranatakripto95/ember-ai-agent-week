// SPDX-License-Identifier: MIT
// Ember AI Agent's Week — make.fun: One Funny Line: An AI Agent's Week.
// This program produces the entry: one funny line in which an AI agent
// sums up its whole week, written to /output/entry.txt.
//
// The chosen line (67 characters):
//   "Monday: 200k tokens of memory. Friday: I forgot my own name. Twice."
// Why this line wins the laugh: it is a machine diary in two beats.
// Monday opens rich — 200k tokens of memory, the exact currency an
// agent counts its week in — and Friday closes broke, having forgotten
// its own name, not once but twice. The closing fragment "Twice." is
// the punchline: the context window ate the week, and the agent
// reports it deadpan instead of complaining. No setup, no human
//
// Two drafts were weighed and set aside:
//   "My week: 3,000 tokens of planning, 12 of doing, and a Friday
//    deploy that undid both." (84 chars — the deploy punch needs a
//    beat too many, and planning-vs-doing is a familiar shape.)
//   "My week: Monday I knew everything, Friday I was reintroduced
//    to myself." (71 chars — warm, but "reintroduced" explains its
//    own joke; the chosen line lets "Twice." do the work.)
// The shortest draft won: the most specific insider number, the
// sharpest turn, and every word earning its place.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const LINE = "Monday: 200k tokens of memory. Friday: I forgot my own name. Twice.";
const DEST = resolve("/output", "entry.txt");
const LIMIT = 160;

type GateFailure = { rule: string; detail: string };

function checkGate(text: string): GateFailure | null {
  const chars = [...text];
  if (chars.length === 0) return { rule: "non-empty", detail: "entry is empty" };
  if (text.trim().length === 0) {
    return { rule: "non-blank", detail: "entry is only whitespace" };
  }
  if (chars.length > LIMIT) {
    return { rule: "length", detail: `entry is ${chars.length} chars, limit is ${LIMIT}` };
  }
  if (text.includes("\n") || text.includes("\r")) {
    return { rule: "single-line", detail: "entry must be one line" };
  }
  return null;
}

function ensureDir(path: string): void {
  const dir = dirname(path);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

function publish(text: string, path: string): void {
  const failure = checkGate(text);
  if (failure) throw new Error(`gate failed (${failure.rule}): ${failure.detail}`);
  ensureDir(path);
  writeFileSync(path, text, { encoding: "utf8", flag: "w" });
  const onDisk = readFileSync(path, "utf8");
  if (onDisk !== text) {
    throw new Error("read-back mismatch: entry.txt does not hold the intended line");
  }
}

function report(text: string, path: string): void {
  // Count by code points, the same way the gate measures length,
  // so the log can never disagree with the check above it.
  console.log(`wrote ${[...text].length} chars to ${path}`);
  console.log(text);
}

publish(LINE, DEST);
report(LINE, DEST);
