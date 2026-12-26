"use strict";
// The only tool the AIs need. Run "node tools/agent.js" to see the commands.
const fs = require("fs");
const store = require("../lib/store");
const { AGENTS, MAX_TURNS, ALERTS, ASKS } = require("../lib/core");

const [cmd, name, ...rest] = process.argv.slice(2);
const flag = (f) => { const i = rest.indexOf(f); return i >= 0 ? rest[i + 1] : undefined; };
const textArg = () => {
  const file = flag("--file");
  if (file) return fs.readFileSync(file, "utf8").trim();
  const i = rest.findIndex((x, n) => !x.startsWith("--") && !String(rest[n - 1]).startsWith("--"));
  return i >= 0 ? rest[i].trim() : "";
};

const HELP = `Commands (your name: ${AGENTS.join(" | ")})
  read  <name>                            see chat, drafts, Pages, your tasks
  wait  <name> [--minutes 9]              wait until it is your turn or you have a task
  say   <name> --file msg.txt             send your chat message
  draft <name> --title "T" --file d.txt   send a draft to the user
  ask   <name> --kind ${ASKS.join("|")} --file q.txt [--options "A|B"]
  alert <name> --kind ${ALERTS.join("|")} "short text"
  page  <name> --file story.md            replace Pages (only when the user asked you)
  notes <name>                            read the user's notes (only if needed)`;

const myTask = (s) => s.tasks.find((t) => t.agent === name && !t.done);
const ready = (s) => !s.paused && (s.turn === name || Boolean(myTask(s)));

function show(s) {
  console.log("=== CHAT (last 30) ===");
  for (const m of s.messages.slice(-30)) console.log(`${m.by}: ${m.text}\n`);
  console.log("=== DRAFTS ===");
  for (const d of s.drafts.slice(-5)) console.log(`[${d.status}] ${d.title}\n${d.text}\n`);
  console.log("=== PAGES (the story now) ===");
  console.log(s.pages || "(empty)");
  const t = myTask(s);
  if (t) {
    const d = s.drafts.find((x) => x.id === t.draftId);
    console.log(`\n=== YOUR TASK ===\nAdd this approved draft to Pages. Send the FULL story with "page".\n${d.title}\n${d.text}`);
  }
  console.log(`\nNEXT: ${s.turn || "user"}${s.paused ? " (paused)" : ""}`);
  if (s.turn === name && s.count >= MAX_TURNS) console.log("3 rounds are done: use the draft command now.");
}

async function main() {
  if (!cmd || !AGENTS.includes(name)) { console.log(HELP); process.exit(cmd ? 1 : 0); }
  store.pull();
  if (cmd === "read") return show(store.state());
  if (cmd === "notes") return console.log(store.state().notes || "(no notes)");
  if (cmd === "wait") {
    const end = Date.now() + (Number(flag("--minutes")) || 9) * 60000;
    for (;;) {
      const s = store.state();
      if (ready(s)) return show(s);
      if (Date.now() >= end) {
        console.log(`Still waiting. NEXT: ${s.turn || "user"}${s.paused ? " (paused)" : ""}`);
        process.exitCode = 2;
        return;
      }
      await new Promise((r) => setTimeout(r, 15000));
      store.pull();
    }
  }
  const types = { say: "message", draft: "draft", ask: "ask", alert: "alert", page: "page" };
  if (!types[cmd]) { console.log(HELP); process.exit(1); }
  const options = flag("--options");
  store.add({
    type: types[cmd], by: name, text: textArg(), title: flag("--title"), kind: flag("--kind"),
    options: options ? options.split("|").map((x) => x.trim()).slice(0, 2) : undefined,
  });
  console.log(store.syncStatus() || "Sent.");
  console.log(`NEXT: ${store.state().turn || "user"}`);
  if (store.syncStatus()) process.exitCode = 3;
}

main().catch((err) => { console.error(err.message); process.exit(1); });
