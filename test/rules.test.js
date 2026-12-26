"use strict";
// Run: node --test
const test = require("node:test");
const assert = require("node:assert");
const { build, check, AGENTS } = require("../lib/core");

let n = 0;
const run = (list) => build(list.map((e) => ({ ...e, id: String(++n), at: n })));
const msg = (by, text = "hi") => ({ type: "message", by, text });

test("turns go chatgpt, claude, gemini", () => {
  const s = run([msg("user")]);
  assert.strictEqual(s.turn, "chatgpt");
  assert.match(check(s, msg("claude")), /Not your turn/);
  assert.strictEqual(run([msg("user"), msg("chatgpt"), msg("claude")]).turn, "gemini");
});

test("a user message does not change the turn", () => {
  assert.strictEqual(run([msg("user"), msg("chatgpt"), msg("user")]).turn, "claude");
});

test("after 3 rounds a draft is required, then all wait for the user", () => {
  const list = [msg("user")];
  for (let i = 0; i < 9; i++) list.push(msg(AGENTS[i % 3]));
  assert.match(check(run(list), msg("chatgpt")), /draft/);
  list.push({ type: "draft", by: "chatgpt", text: "d" });
  const s = run(list);
  assert.strictEqual(s.turn, "user");
  assert.match(check(s, msg("claude")), /Not your turn/);
});

test("Pages change only after approve and a task", () => {
  const list = [msg("user"), { type: "draft", by: "chatgpt", text: "d" }];
  const draftId = run(list).drafts[0].id;
  assert.match(check(run(list), { type: "page", by: "claude", text: "x" }), /not asked/);
  const full = build([
    { ...list[0], id: "a", at: 1 }, { ...list[1], id: "b", at: 2 },
    { type: "approve", by: "user", draftId: "b", id: "c", at: 3 },
    { type: "task", by: "user", agent: "claude", draftId: "b", id: "d", at: 4 },
    { type: "page", by: "claude", text: "new story", id: "e", at: 5 },
  ]);
  assert.ok(draftId);
  assert.strictEqual(full.pages, "new story");
  assert.strictEqual(full.tasks[0].done, true);
});

test("notices work for every AI and clear when it speaks again", () => {
  for (const by of AGENTS) {
    assert.strictEqual(run([{ type: "alert", by, kind: "limit", text: "low" }]).alerts.length, 1);
  }
  assert.strictEqual(run([msg("user"), { type: "alert", by: "chatgpt", kind: "limit" }, msg("chatgpt")]).alerts.length, 0);
});
