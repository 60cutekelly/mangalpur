"use strict";
// One event = one file, so two writers never edit the same file (no merge conflicts).
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const core = require("./core");

const ROOT = process.env.AETHER_ROOT || path.join(__dirname, "..");
const DIR = path.join(ROOT, "data", "events");
const EVENTS_PATH = "data/events";

let pullError = "";
let pushError = "";
const reason = (err) => String(err.stderr || err.message).trim().slice(0, 300);

const GIT = process.platform === "win32" && fs.existsSync("C:\\Program Files\\Git\\cmd\\git.exe")
  ? "C:\\Program Files\\Git\\cmd\\git.exe"
  : "git";

function git(...args) {
  return execFileSync(GIT, args, {
    cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 30000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
}

function hasRemote() {
  try { return git("remote").trim().length > 0; } catch { return false; }
}

function load() {
  fs.mkdirSync(DIR, { recursive: true });
  const events = [];
  for (const f of fs.readdirSync(DIR).filter((n) => n.endsWith(".json")).sort()) {
    try {
      events.push(JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
    } catch {
      console.error("Skipped a broken event file:", f);
    }
  }
  return events.sort((a, b) => (a.at || 0) - (b.at || 0) || String(a.id).localeCompare(String(b.id)));
}

const state = () => core.build(load());

function pull() {
  if (!hasRemote()) return;
  try {
    git("pull", "--rebase", "--autostash", "--quiet");
    pullError = "";
  } catch (err) {
    try { git("rebase", "--abort"); } catch { /* no rebase running */ }
    pullError = "Could not get updates from GitHub: " + reason(err);
  }
}

// Commit any new event files and send them. Safe to call again after a failure.
function push() {
  if (!hasRemote()) return;
  try {
    git("add", "--", EVENTS_PATH);
    if (git("status", "--porcelain", "--", EVENTS_PATH).trim()) {
      git("commit", "--quiet", "-m", "room: new event", "--", EVENTS_PATH);
    }
  } catch (err) {
    pushError = "Could not save to git: " + reason(err);
    return;
  }
  for (let i = 0; i < 4; i++) {
    try { git("push", "--quiet"); pushError = ""; return; }
    catch (err) {
      pushError = "Saved on this computer, not yet on GitHub: " + reason(err);
      pull();
    }
  }
}

function add(input) {
  pull();
  const events = load();
  const problem = core.check(core.build(events), input);
  if (problem) throw new Error(problem);
  const last = events.length ? events[events.length - 1].at : 0;
  const at = Math.max(Date.now(), last + 1); // a reply always sorts after what it read
  const id = `${String(at).padStart(14, "0")}-${crypto.randomBytes(4).toString("hex")}`;
  const event = { ...input, id, at };
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(path.join(DIR, id + ".json"), JSON.stringify(event, null, 2) + "\n", { flag: "wx" });
  push();
  return event;
}

module.exports = { ROOT, state, add, pull, push, syncStatus: () => pushError || pullError };
