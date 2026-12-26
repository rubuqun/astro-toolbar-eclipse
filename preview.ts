export type Theme = 'light' | 'dark';
export type Mode = 'system' | Theme;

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
      if (rule instanceof CSSMediaRule || rule instanceof CSSImportRule) update(rule.media);
      if (rule instanceof CSSImportRule && rule.styleSheet) visitSheet(rule.styleSheet);
      if (rule instanceof CSSGroupingRule || rule instanceof CSSStyleRule) {
        if (rule.cssRules?.length) visit(rule.cssRules);
      }
    }
  }

  function visitSheet(sheet: CSSStyleSheet) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch (error) {
      // A blocked import must not prevent visiting the rest of its parent sheet.
      if (error instanceof DOMException && error.name === 'SecurityError') return;
      throw error;
    }
    visit(rules);
  }

  function refresh() {
    for (const sheet of document.styleSheets) visitSheet(sheet);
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
    if (event.target instanceof HTMLLinkElement || event.target instanceof HTMLStyleElement) refresh();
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
