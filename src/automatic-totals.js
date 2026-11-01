(function registerAutomaticTotals(global) {
  "use strict";

  const namespace = (global.Chatcouter = global.Chatcouter || {});
  const { measureConversation } = namespace.model;
  const keys = ["characters", "utf8Bytes", "messages", "userMessages", "assistantMessages", "emptyMessages"];

  // One visit's numeric contributions only. Updates stage the recent segment,
  // not a copy of the whole Map, and commit only after every ID is validated.
  function create(messages) {
    const contributions = new Map();
    let boundaryId = "";
    for (const message of messages) {
      if (!message.id || contributions.has(message.id)) return null;
      contributions.set(message.id, null);
      boundaryId = message.id;
    }
    let totals = measureConversation(messages, contributions);

    function update(recent) {
      if (!boundaryId || !recent.length || recent[0].id !== boundaryId) return null;
      const staged = new Map();
      for (const message of recent) {
        if (!message.id || staged.has(message.id)
          || (message.id !== boundaryId && contributions.has(message.id))) return null;
        staged.set(message.id, null);
      }
      measureConversation(recent, staged);
      const next = { ...totals };
      for (const [id, value] of staged) {
        const previous = contributions.get(id);
        for (const key of keys) next[key] += value[key] - (previous?.[key] || 0);
      }
      for (const [id, value] of staged) contributions.set(id, value);
      totals = next;
      boundaryId = recent.at(-1).id;
      return Object.freeze({ ...totals });
    }

    return Object.freeze({
      update,
      get boundaryId() { return boundaryId; },
      get totals() { return Object.freeze({ ...totals }); },
    });
  }

  namespace.automaticTotals = Object.freeze({ create });
})(globalThis);
