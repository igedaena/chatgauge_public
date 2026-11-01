"use strict";
const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/model.js');
require('../src/automatic-totals.js');
require('../src/adapters/chatgpt-dom.js');
const dom = require('./helpers/chatgpt-message-dom.cjs');
const { chatGptDomAdapter: adapter, model, automaticTotals } = globalThis.Chatcouter;
const user = (id, text, extra = {}) => ({ id, text, role: 'user', ...extra });
const ai = (id, text, extra = {}) => ({ id, text, role: 'assistant', ...extra });

test('observed units split user/assistant and select the single main with actual source bodies', () => {
  const h = dom([{ messages: [user('u1', ' 질문🙂 '), ai('a1', ' 답 ', { controlText: 'Copy' })] },
    { messages: [user('mirror-u', 'mirror'), ai('mirror-a', 'mirror', { sources: 0 })] }]);
  const result = adapter.extractRecent('u1', h.root);
  assert.equal(result.ok, true);
  assert.deepEqual(result.messages.map(m => [m.id, m.role, m.text]), [['u1', 'user', '질문🙂'], ['a1', 'assistant', '답']]);
  assert.deepEqual(h.reads, ['u1', 'a1']);
  h.reads.length = 0;
  const recent = adapter.extractRecent('a1', h.root);
  assert.equal(recent.ok, true);
  assert.deepEqual(recent.messages.map(m => m.id), ['a1']);
  assert.deepEqual(h.reads, ['a1']);
});

test('ID tokens normalize before comparison; only boundary and newer bodies are read', () => {
  const h = dom([{ messages: [...Array.from({ length: 2000 }, (_, i) => ai(`old-${i}`, 'old')),
    ai('a1', 'growing', { ids: ' a1, a1 ' }), user('u2', 'next'), ai('a2', 'reply🙂')] }]);
  const result = adapter.extractRecent('a1', h.root);
  assert.equal(result.ok, true);
  assert.deepEqual(result.messages.map(m => m.id), ['a1', 'u2', 'a2']);
  assert.deepEqual(h.reads, ['a1', 'u2', 'a2']);
  const state = automaticTotals.create([model.createMessage(ai('a1', 'before'))]);
  assert.deepEqual(state.update(result.messages), model.measureConversation(result.messages));
  assert.equal(state.boundaryId, 'a2');
});

test('ambiguous IDs, roles, body chunks and busy messages fail before any clone', () => {
  const bad = [ai('a2', 'bad', { ids: '' }), ai('a2', 'bad', { ids: 'a2 other' }),
    ai('a2', 'bad', { ids: '["a2"]' }), ai('a2', 'bad', { sources: 2 }),
    ai('a2', 'bad', { users: 1 }), ai('a2', 'bad', { sourceId: 'different' }),
    user('u2', 'bad', { users: 0 }), user('u2', 'bad', { users: 2 }),
    ai('a2', 'bad', { key: 'fallback-turn-0:0:user' }), ai('a2', 'bad', { busy: true })];
  for (const spec of bad) {
    const h = dom([{ messages: [ai('a1', 'before'), spec] }]);
    assert.equal(adapter.extractRecent('a1', h.root).ok, false, JSON.stringify(spec));
    assert.deepEqual(h.reads, []);
  }
  for (const messages of [[ai('a1', 'boundary'), ai('a2', 'a'), ai('a2', 'duplicate')], [ai('a2', 'no boundary')]]) {
    const h = dom([{ messages }]);
    assert.equal(adapter.extractRecent('a1', h.root).ok, false);
    assert.deepEqual(h.reads, []);
  }
});

test('hidden or ambiguous main/body scopes cannot supply a recent boundary', () => {
  for (const mains of [[], [{ messages: [ai('a1', 'hidden')], hidden: true }],
    [{ messages: [ai('a1', 'hidden')], visible: false }],
    [{ messages: [ai('a1', 'one')] }, { messages: [ai('a1', 'other')] }],
    [{ messages: [ai('a1', 'hidden', { hidden: true }), ai('a2', 'new')] }]]) {
    const h = dom(mains);
    assert.equal(adapter.extractRecent('a1', h.root).ok, false);
    assert.deepEqual(h.reads, []);
  }
});

test('full DOM keeps main unsupported-unit behavior while recent validation rejects ambiguous units', () => {
  for (const messages of [[user('u1', 'prompt'), ai('a1', 'a', { sources: 2 })],
    [user('u1', 'prompt'), user('u1', 'duplicate')]]) {
    const h = dom([{ messages }]);
    const result = adapter.extract(h.root, { pathname: '/c/test' });
    assert.equal(result.ok, false);
    assert.deepEqual(result.messages, []);
    assert.deepEqual(h.reads, []);
    assert.equal(adapter.extractRecent('u1', h.root).ok, false);
    assert.deepEqual(h.reads, []);
  }
});

test('CSS-hidden retained mains do not compete with the actual conversation', () => {
  const h = dom([{ messages: [ai('a1', 'actual')] }, { visible: false, messages: [ai('a1', 'stale')] }]);
  const result = adapter.extractRecent('a1', h.root);
  assert.equal(result.ok, true);
  assert.equal(result.messages[0].text, 'actual');
  assert.deepEqual(h.reads, ['a1']);
});
