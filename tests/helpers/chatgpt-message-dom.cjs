"use strict";

// Shape observed in the manual DOM probes. All text/IDs here are synthetic.
module.exports = function messageDom(mainSpecs) {
  const reads = [];
  const unitSelector = '[data-chatgpt-search-message-ids]';
  const sourceSelector = '[data-dil-source-message-id]';
  const userSelector = '[data-user-message-bubble]';
  const hiddenSelector = '[hidden], [inert], [aria-hidden="true"]';
  const mainNodes = mainSpecs.map(({ messages = [], hidden = false, visible = true }) => {
    const units = messages.map(spec => {
      function body(kind) {
        return {
          getAttribute: name => name === 'data-dil-source-message-id' ? (spec.sourceId ?? spec.id) : null,
          cloneNode: () => {
            reads.push(spec.id);
            const clone = { textContent: (spec.text || '') + (spec.controlText || ''),
              querySelectorAll: () => spec.controlText ? [{ remove() { clone.textContent = spec.text || ''; } }] : [] };
            return clone;
          },
          kind,
        };
      }
      const users = Array.from({ length: spec.users ?? Number(spec.role === 'user') }, () => body('user'));
      const sources = Array.from({ length: spec.sources ?? Number(spec.role === 'assistant') }, () => body('assistant'));
      const attrs = {
        'data-chatgpt-search-message-ids': spec.ids ?? (spec.role === 'assistant' ? `${spec.id} ${spec.id}` : spec.id),
        'data-chatgpt-search-unit-key': spec.key ?? `fallback-turn-0:0:${spec.role}`,
      };
      const node = {
        nodeType: 1,
        getAttribute: name => attrs[name] ?? null,
        closest: selector => selector === hiddenSelector ? (spec.hidden ? {} : null)
          : selector.includes('data-chatgpt-search-message-ids') ? node : null,
        matches: selector => selector.includes('data-chatgpt-search-message-ids')
          || (Boolean(spec.busy) && selector.includes('aria-busy')),
        querySelectorAll: selector => selector === userSelector ? users : selector === sourceSelector ? sources : [],
        querySelector: selector => node.querySelectorAll(selector)[0]
          || (spec.busy && selector.includes('aria-busy') ? {} : null),
      };
      return node;
    });
    return {
      units,
      closest: selector => selector === hiddenSelector && hidden ? {} : null,
      checkVisibility: () => visible,
      querySelector: selector => selector.includes('data-dil-source-message-id')
        ? units.flatMap(n => n.querySelectorAll(sourceSelector))[0] || null : null,
      querySelectorAll: selector => selector === unitSelector ? units
        : selector === sourceSelector ? units.flatMap(n => n.querySelectorAll(sourceSelector)) : [],
    };
  });
  const root = {
    querySelectorAll: selector => selector === 'main' ? mainNodes
      : mainNodes.flatMap(main => main.querySelectorAll(selector)),
    querySelector: selector => root.querySelectorAll(selector)[0] || null,
  };
  return { root, reads, mains: mainNodes };
};
