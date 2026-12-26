"use strict";
// Pure rules of the room. State is rebuilt from the event list every time.

const AGENTS = ["chatgpt", "claude", "gemini"];
const MAX_TURNS = 9; // 3 rounds, then someone must write a draft
const ALERTS = ["limit", "offline", "error", "busy", "done", "info"];
const ASKS = ["question", "permission", "conflict"];

const after = (name) => AGENTS[(AGENTS.indexOf(name) + 1) % AGENTS.length];

function empty() {
  return {
    messages: [], drafts: [], tasks: [], alerts: [], pages: "", notes: "",
    turn: null, turnSince: 0, count: 0, question: null, paused: false, version: "0",
  };
}

// Returns an error text, or "" when the event is allowed.
function check(s, e) {
  const isAgent = AGENTS.includes(e.by);
  const isUser = e.by === "user";
  if (!isAgent && !isUser) return "Unknown name: " + e.by;
  const has = (v) => typeof v === "string" && v.trim().length > 0;
  const onlyUser = isUser ? "" : "Only the user can do this.";
  const myTurn = () => {
    if (!isAgent) return "Only an AI can do this.";
    if (s.paused) return "The room is paused. Wait.";
    return s.turn === e.by ? "" : `Not your turn. NEXT: ${s.turn || "user"}`;
  };

  switch (e.type) {
    case "message":
      if (!has(e.text)) return "Empty message.";
      if (isUser) return "";
      if (s.turn === e.by && s.count >= MAX_TURNS) return "3 rounds are done. Send a draft now.";
      return myTurn();
    case "draft":
      return has(e.text) ? myTurn() : "Empty draft.";
    case "ask":
      if (!has(e.text)) return "Empty question.";
      if (e.kind && !ASKS.includes(e.kind)) return "Kind must be: " + ASKS.join(", ");
      return myTurn();
    case "alert":
      if (!isAgent) return "Only an AI sends notices.";
      return ALERTS.includes(e.kind) ? "" : "Kind must be: " + ALERTS.join(", ");
    case "dismiss":
      return onlyUser || (s.alerts.some((a) => a.id === e.alertId) ? "" : "Notice is already closed.");
    case "page": {
      if (!has(e.text)) return "Empty page text.";
      if (isUser) return "";
      return s.tasks.some((t) => t.agent === e.by && !t.done) ? "" : "The user has not asked you to change Pages.";
    }
    case "approve":
    case "revise": {
      if (onlyUser) return onlyUser;
      const d = s.drafts.find((x) => x.id === e.draftId);
      if (!d || d.status !== "pending") return "This draft is not waiting.";
      return e.type === "revise" && !has(e.text) ? "Write what to change." : "";
    }
    case "task":
      if (onlyUser) return onlyUser;
      if (!AGENTS.includes(e.agent)) return "Pick an AI.";
      return s.drafts.some((x) => x.id === e.draftId && x.status === "approved") ? "" : "Approve the draft first.";
    case "answer":
      return onlyUser || (s.question && has(e.text) ? "" : "There is no question.");
    case "skip":
      return onlyUser || (s.turn === e.agent ? "" : "It is not that AI's turn.");
    case "notes":
      return isUser && typeof e.text === "string" ? "" : "Only the user writes notes.";
    case "pause":
      return onlyUser;
    default:
      return "Unknown event type: " + e.type;
  }
}

function setTurn(s, name, at) { s.turn = name; s.turnSince = at; }

function apply(s, e) {
  // Chat text is never lost, even if it arrived out of turn (two writers at once).
  if (e.type !== "message" && check(s, e)) return s;
  s.version = e.id;
  const at = e.at;
  const say = (by, text) => s.messages.push({ id: e.id, by, text, at });
  // An AI that works again is no longer "limit/offline/busy".
  if (e.type !== "alert") s.alerts = s.alerts.filter((a) => !(a.by === e.by && ["limit", "offline", "busy"].includes(a.kind)));

  switch (e.type) {
    case "message":
      say(e.by, e.text);
      if (e.by === "user") {
        if (!s.turn) { s.count = 0; setTurn(s, AGENTS[0], at); }
      } else if (s.turn === e.by) {
        s.count += 1;
        setTurn(s, after(e.by), at);
      }
      break;
    case "draft":
      s.drafts.push({ id: e.id, by: e.by, title: e.title || "Draft", text: e.text, status: "pending", at });
      say(e.by, `I added a draft: "${e.title || "Draft"}". Please check the Draft tab.`);
      setTurn(s, "user", at);
      break;
    case "ask":
      s.question = { id: e.id, by: e.by, kind: e.kind || "question", text: e.text, options: e.options || [] };
      say(e.by, "@You " + e.text);
      setTurn(s, "user", at);
      break;
    case "answer": {
      say("user", e.text);
      const back = s.question.by;
      s.question = null;
      setTurn(s, back, at);
      break;
    }
    case "alert":
      s.alerts = s.alerts.filter((a) => !(a.by === e.by && a.kind === e.kind));
      s.alerts.push({ id: e.id, by: e.by, kind: e.kind, text: e.text || "" });
      break;
    case "dismiss":
      s.alerts = s.alerts.filter((a) => a.id !== e.alertId);
      break;
    case "approve":
      s.drafts.find((x) => x.id === e.draftId).status = "approved";
      say("user", "I approved the draft. You can move to the next point.");
      s.count = 0;
      setTurn(s, AGENTS[0], at);
      break;
    case "revise": {
      const d = s.drafts.find((x) => x.id === e.draftId);
      d.status = "changes asked";
      say("user", "Change this draft: " + e.text);
      s.count = MAX_TURNS - 3; // one more round, then a new draft
      setTurn(s, d.by, at);
      break;
    }
    case "task":
      s.tasks.push({ id: e.id, agent: e.agent, draftId: e.draftId, done: false });
      say("user", `@${e.agent} please add the approved draft to Pages.`);
      break;
    case "page": {
      s.pages = e.text;
      const t = s.tasks.find((x) => x.agent === e.by && !x.done);
      if (t) { t.done = true; say(e.by, "Done. I added it to Pages."); }
      break;
    }
    case "skip":
      s.alerts = s.alerts.filter((a) => a.by !== e.agent);
      setTurn(s, after(e.agent), at);
      break;
    case "notes":
      s.notes = e.text;
      break;
    case "pause":
      s.paused = Boolean(e.on);
      if (!s.paused) s.turnSince = at;
      break;
  }
  return s;
}

const build = (events) => events.reduce(apply, empty());

module.exports = { AGENTS, MAX_TURNS, ALERTS, ASKS, build, check };
