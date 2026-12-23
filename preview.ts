export type Mode = 'system' | 'light' | 'dark';

const feature = /\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)/gi;

// Substitute just the feature, leaving breakpoints, negation and query lists intact.
export function emulate(query: string, mode: Mode) {
  if (mode === 'system') return query;
  return query.replace(feature, (_, scheme: string) =>
    scheme.toLowerCase() === mode ? '(min-width: 0px)' : '(max-width: -1px)',
  );
}

export function createPreview() {
  const original = new WeakMap<MediaList | Element, { query: string; applied: string }>();
  const scheme = document.createElement('style');
  let mode: Mode = 'system';

  function update(target: MediaList | Element) {
    const element = target instanceof Element;
    const current = element ? (target.getAttribute('media') ?? '') : target.mediaText;
    const saved = original.get(target);
    const query = saved?.applied === current ? saved.query : current;
    const next = emulate(query, mode);
    if (next === current) return;
    if (element) target.setAttribute('media', next);
    else target.mediaText = next;
    // CSSOM may normalize whitespace or units when serializing a query.
    original.set(target, { query, applied: element ? next : target.mediaText });
  }

  function visit(rules: CSSRuleList) {
    for (const rule of rules) {
      if (rule instanceof CSSMediaRule) update(rule.media);
      if (rule instanceof CSSGroupingRule) visit(rule.cssRules);
    }
  }

  function refresh() {
    for (const sheet of document.styleSheets) {
      try {
        visit(sheet.cssRules);
      } catch (error) {
        // The browser blocks access to stylesheets from other origins.
        if (!(error instanceof DOMException && error.name === 'SecurityError')) throw error;
      }
    }
    document.querySelectorAll('source[media], link[media], style[media]').forEach(update);
  }

  // Vite replaces style contents on hot updates. Ignore unrelated DOM animation.
  const observer = new MutationObserver((records) => {
    if (
      records.some(
        ({ target, addedNodes, type }) =>
          type === 'attributes' ||
          target instanceof HTMLStyleElement ||
          Array.from(addedNodes).some(
            (node) =>
              node instanceof Element &&
              (node.matches('style, source, link') || node.querySelector('style, source, link')),
          ),
      )
    )
      refresh();
  });
  function onLoad(event: Event) {
    if (event.target instanceof HTMLLinkElement) refresh();
  }

  return (next: Mode) => {
    if (mode === 'system' && next === 'system') return;
    observer.disconnect();
    document.removeEventListener('load', onLoad, true);
    mode = next;
    if (mode === 'system') {
      scheme.remove();
      refresh();
      return;
    }
    scheme.textContent = `:root { color-scheme: ${mode} !important; }`;
    document.head.append(scheme);
    refresh();
    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributeFilter: ['media'],
    });
    document.addEventListener('load', onLoad, true);
  };
}
