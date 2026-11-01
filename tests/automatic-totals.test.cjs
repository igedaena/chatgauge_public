"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/model.js");
require("../src/automatic-totals.js");
require("../src/adapters/chatgpt-dom.js");
const { model, automaticTotals, chatGptDomAdapter } = globalThis.Chatcouter;
const message = (id, text, role = "assistant") => model.createMessage({ id, text, role });

test("recent replacements match full counts, including Unicode, empty and role changes", () => {
  const old = [message("u1", "질문🙂", "user"), message("a1", "")];
  const state = automaticTotals.create(old);
  const recent = [message("a1", "긴 답🙂\n답"), message("u2", "둘", "user")];
  assert.deepEqual(state.update(recent), model.measureConversation([old[0], ...recent]));
  assert.equal(state.boundaryId, "u2");
  assert.deepEqual(state.update([recent[1]]), state.totals);
  const changed = message("u2", "", "assistant");
  assert.deepEqual(state.update([changed]), model.measureConversation([old[0], recent[0], changed]));
});

test("invalid segments leave totals and bookmark unchanged; full correction replaces state", () => {
  const old = [message("u1", "first", "user"), message("a1", "answer")];
  const state = automaticTotals.create(old), before = state.totals;
  for (const recent of [[], [message("other", "x")],
    [message("a1", "long"), message("u2", "new"), message("u1", "old")],
    [message("a1", "long"), message("new", "a"), message("new", "b")]]) {
    assert.equal(state.update(recent), null);
    assert.deepEqual(state.totals, before);
    assert.equal(state.boundaryId, "a1");
  }
  const corrected = automaticTotals.create([message("u3", "corrected", "user")]);
  assert.equal(corrected.boundaryId, "u3");
  assert.deepEqual(corrected.totals, model.measureConversation([message("u3", "corrected", "user")]));
  assert.equal(automaticTotals.create([old[0], old[0]]), null);
  assert.equal(automaticTotals.create([]).update([message("u1", "new")]), null);
});

function dom(messages) {
  const reads = [];
  const nodes = messages.map(({ id, text, role = "assistant", hidden = false }) => ({
    matches: selector => selector.includes("data-message-author-role"),
    closest: () => hidden ? {} : null,
    getAttribute: key => ({ "data-message-id": id, "data-message-author-role": role })[key],
    querySelector: () => null,
    cloneNode: () => { reads.push(id); return { textContent: text, querySelectorAll: () => [] }; },
  }));
  const main = { closest: () => null, querySelectorAll: selector => selector.includes("data-message-author-role") ? nodes : [] };
  return { reads, root: { querySelectorAll: () => [main] } };
}

test("recent DOM reader never clones old bodies and includes the growing bookmark", () => {
  const h = dom([...Array.from({ length: 2000 }, (_, i) => message(`old${i}`, "old")),
    message("boundary", "growing"), message("new", "new")]);
  const result = chatGptDomAdapter.extractRecent("boundary", h.root);
  assert.equal(result.ok, true);
  assert.deepEqual(h.reads, ["boundary", "new"]);
  assert.deepEqual(result.messages.map(m => m.id), ["boundary", "new"]);
});

test("missing boundary, duplicate/missing IDs or ambiguous scope fail before body extraction", () => {
  for (const messages of [[message("other", "x")],
    [message("boundary", "x"), { role: "assistant", text: "no ID" }],
    [message("boundary", "x"), message("a", "x"), message("a", "y")],
    [message("boundary", "x"), message("boundary", "duplicate")]]) {
    const h = dom(messages);
    assert.equal(chatGptDomAdapter.extractRecent("boundary", h.root).ok, false);
    assert.deepEqual(h.reads, []);
  }
  assert.equal(chatGptDomAdapter.extractRecent("x", { querySelectorAll: () => [] }).ok, false);
});

test("hidden retained branches cannot supply the bookmark", () => {
  const h = dom([{ ...message("boundary", "old"), hidden: true }, message("new", "new")]);
  assert.equal(chatGptDomAdapter.extractRecent("boundary", h.root).ok, false);
  assert.deepEqual(h.reads, []);
});
