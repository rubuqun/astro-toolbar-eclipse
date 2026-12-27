import type { Mode } from './preview';

const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>';
const moon = '<path d="M20.8 14.5A9.2 9.2 0 0 1 9.5 3.2a9.2 9.2 0 1 0 11.3 11.3Z"/>';
const lock = '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>';
const unlock = '<rect x="3" y="11" width="14" height="10" rx="2"/><path d="M11 11V7a5 5 0 0 1 10 0v1M10 15v2"/>';

function icon(shape: string) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${shape}</svg>`;
}

// Astro exposes toggle events but no API for interactive hover content.
// Keep the native label when the button is in More or the markup changes.
export function attachInfo(canvas: ShadowRoot, actions: {
  switchTheme: () => void;
  close: () => void;
  toggleLock: () => void;
  state: () => { mode: Mode; locked: boolean; dark: boolean };
}) {
  const toolbar = canvas.host.getRootNode();
  if (!(toolbar instanceof ShadowRoot)) return;
  const button = toolbar.querySelector<HTMLButtonElement>('button[data-app-id="astro-toolbar-eclipse"]');
  const tooltip = button?.querySelector<HTMLElement>('.item-tooltip');
  const glyph = button?.querySelector<SVGSVGElement>('.icon > svg');
  if (!button || !tooltip || !glyph || toolbar.getElementById('eclipse-info')) return;
  const system = glyph.innerHTML;
  const badge = document.createElement('span');
  badge.id = 'eclipse-lock';
  badge.hidden = true;
  badge.innerHTML = icon(lock);
  glyph.after(badge);

  const panel = document.createElement('aside');
  panel.id = 'eclipse-info';
  panel.setAttribute('aria-label', 'Eclipse settings');
  panel.innerHTML = `
    <style>
      #dev-toolbar-root:not([data-hidden], :has(#eclipse-info[data-touch])):has(button[data-app-id="astro-toolbar-eclipse"]:hover) {
        --eclipse-visibility: visible;
        --eclipse-delay: 180ms;
      }
      #dev-toolbar-root:not([data-hidden], :has(#eclipse-info[data-touch])):has(button[data-app-id="astro-toolbar-eclipse"]:focus-visible, #eclipse-info:hover, #eclipse-info :focus-visible) {
        --eclipse-visibility: visible;
        --eclipse-delay: 0s;
      }
      #dev-toolbar-root:has(#eclipse-info[data-touch]) {
        --eclipse-delay: 0s;
      }
      #dev-toolbar-root:not([data-hidden]):has(#eclipse-info[data-open]) {
        --eclipse-visibility: visible;
      }
      #eclipse-info, button:has(+ #eclipse-info)::after {
        position: absolute;
        z-index: 1;
        visibility: var(--eclipse-visibility, hidden);
        transition: visibility 0s var(--eclipse-delay, 250ms);
      }
      [data-hidden] #eclipse-info, [data-hidden] button:has(+ #eclipse-info)::after { transition: none; }
      /* Let the flex button center the arrow even when the card is aligned to an edge. */
      button:has(+ #eclipse-info)::after {
        content: '';
        bottom: calc(100% + 4px);
        border-inline: 5px solid transparent;
        border-top: 5px solid #414550;
        pointer-events: none;
      }
      #eclipse-info {
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        width: min(280px, 100vw - 32px);
        padding-bottom: 9px;
        color: #e6e8ec;
        font: 13px/1.5 system-ui, sans-serif;
      }
      [data-placement="bottom-left"] #eclipse-info { left: 0; transform: none; }
      [data-placement="bottom-right"] #eclipse-info { left: auto; right: 0; transform: none; }
      #eclipse-info section {
        padding: 15px 17px;
        border: 1px solid #414550;
        border-radius: 14px;
        background: #17191f;
        box-shadow: 0 8px 24px #0003;
      }
      #eclipse-info strong { color: white; font-size: 15px; }
      #eclipse-info p { margin: 5px 0 10px; }
      svg:has(+ #eclipse-lock:not([hidden])) { transform: translate(-3px, -1px); }
      #eclipse-lock {
        position: absolute;
        right: -9px;
        bottom: -6px;
        width: 14px;
        height: 14px;
        color: #cfbfff;
      }
      #eclipse-lock svg { display: block; stroke-width: 2.5; }
      #eclipse-info .controls { display: flex; gap: 10px; margin-bottom: 12px; }
      #eclipse-info button {
        position: relative;
        display: grid;
        place-items: center;
        width: 100%;
        height: 46px;
        margin: 0;
        padding: 0;
        border: 1px solid #454956;
        border-radius: 7px;
        background: #242730;
        color: inherit;
        cursor: pointer;
      }
      #eclipse-info:not([data-touch]) button[data-action]::after {
        content: attr(data-action);
        position: absolute;
        left: calc(50% + 26px);
        top: 50%;
        transform: translateY(-50%);
        padding: 4px 8px;
        border-radius: 5px;
        background: #f0eff8;
        color: #17191f;
        font: 600 12px system-ui, sans-serif;
        white-space: nowrap;
        pointer-events: none;
        visibility: hidden;
      }
      #eclipse-info button:is(:hover, :focus-visible)::after {
        visibility: visible;
        transition: visibility 0s 200ms;
      }
      #eclipse-info button svg { display: block; width: 28px; height: 28px; }
      #eclipse-info button:hover { border-color: #c8bcff; }
      #eclipse-info button[aria-pressed="true"] { background: #c8bcff; color: #17191f; }
      #eclipse-info:not([data-touch]) .touch { display: none; }
      #eclipse-info[data-touch] p { min-height: 4.5em; }
      #eclipse-info[data-touch] section {
        max-height: calc(100dvh - 84px);
        box-sizing: border-box;
        overflow: auto;
      }
      #eclipse-info .close {
        float: right;
        width: 44px;
        height: 44px;
        margin: -11px -12px 0 0;
        border: none;
        background: transparent;
      }
      #eclipse-info .close svg { width: 20px; height: 20px; }
      #eclipse-info [role="switch"] {
        width: 82px;
        flex-shrink: 0;
        border-radius: 23px;
        justify-items: start;
        padding: 4px;
      }
      #eclipse-info [role="switch"] span {
        box-sizing: border-box;
        width: 36px;
        height: 36px;
        padding: 7px;
        background: #e6e8ec;
        color: #17191f;
        border-radius: 50%;
      }
      #eclipse-info [role="switch"] svg { display: block; width: 100%; height: 100%; }
      @media (prefers-reduced-motion: no-preference) {
        #eclipse-info [role="switch"], #eclipse-info [role="switch"] span {
          transition: transform 180ms ease-out, background-color 180ms, color 180ms;
        }
      }
      #eclipse-info [aria-checked="true"] { background: #c8bcff; }
      #eclipse-info [aria-checked="true"] span {
        transform: translateX(100%);
        background: #17191f;
        color: #c8bcff;
      }
      #eclipse-info small { color: #b9bfcb; font-size: 11px; margin-right: auto; }
      #eclipse-info[data-touch] small { display: none; }
      #eclipse-info footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-top: 1px solid #343841;
        margin-top: 12px;
        padding-top: 10px;
      }
      #eclipse-info a { color: #c8bcff; text-decoration: none; font-weight: 600; }
      #eclipse-info small a:hover { text-decoration: underline; }
      #eclipse-info footer > a {
        display: grid;
        place-items: center;
        width: 32px;
        height: 32px;
        text-decoration: none;
      }
      #eclipse-info footer > a:hover { color: white; }
      #eclipse-info footer > a:last-child { color: #ffadce; margin-right: -6px; }
      #eclipse-info footer > a:last-child:is(:hover, :focus-visible) svg { fill: currentColor; }
      #eclipse-info[data-touch] footer > a { width: 44px; height: 44px; margin: -6px -12px; }
    </style>
    <section>
      <button type="button" class="touch close" aria-label="Close Eclipse">${icon('<path d="M6 6l12 12M18 6 6 18"/>')}</button>
      <strong>◐ Eclipse</strong>
      <p id="eclipse-help" aria-live="polite"></p>
      <div class="controls">
        <button type="button" class="touch theme"></button>
        <button type="button" class="lock" aria-label="Remember theme across reloads"><span></span></button>
      </div>
      <footer>
        <small>
          Designed by <a href="https://prmnv.com/" target="_blank" rel="noopener noreferrer">Andrei Paramonov</a><br>
          Programmed by <a href="https://openai.com/codex/" target="_blank" rel="noopener noreferrer">OpenAI Codex</a>
        </small>
        <a href="https://github.com/rubuqun/astro-toolbar-eclipse" target="_blank" rel="noopener noreferrer" aria-label="Eclipse on GitHub">
          <svg aria-hidden="true" width="19" height="19" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.65 7.65 0 0 1 8 3.86c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>
          </svg>
        </a>
        <a href="https://github.com/sponsors/rubuqun" target="_blank" rel="noopener noreferrer" aria-label="Sponsor Andrei Paramonov on GitHub">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round">
            <path d="M12 21C10 19 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-8 11-10 13Z"/>
          </svg>
        </a>
      </footer>
    </section>`;
  button.after(panel);
  button.setAttribute('aria-describedby', 'eclipse-help');
  tooltip.hidden = true;

  const help = panel.querySelector('p')!;
  const toggle = panel.querySelector<HTMLButtonElement>('.lock')!;
  const theme = panel.querySelector<HTMLButtonElement>('.theme')!;
  theme.onclick = actions.switchTheme;
  panel.querySelector<HTMLButtonElement>('.close')!.onclick = actions.close;
  toggle.onclick = actions.toggleLock;

  const mobile = matchMedia('(hover: none), (pointer: coarse), (max-width: 600px)');
  let touch = mobile.matches;

  // A tap can also produce mouse events. Keep mobile activation panel-only.
  const detectInput = (event: PointerEvent) => {
    const next = mobile.matches || event.pointerType === 'touch';
    if (panel.hasAttribute('data-open') || touch === next) return;
    touch = next;
    render();
  };
  button.addEventListener('pointerenter', detectInput);
  button.addEventListener('pointerdown', detectInput);
  mobile.addEventListener('change', () => {
    if (panel.hasAttribute('data-open')) actions.close();
    touch = mobile.matches;
    render();
  });

  const updateInput = () => {
    panel.toggleAttribute('data-touch', touch);
    if (touch) button.setAttribute('aria-expanded', String(panel.hasAttribute('data-open')));
    else button.removeAttribute('aria-expanded');
  };

  const outside = (event: PointerEvent) => {
    const path = event.composedPath();
    if (!path.includes(panel) && !path.includes(button)) actions.close();
  };

  const handleTouch = (open: boolean) => {
    if (!touch) return false;
    panel.toggleAttribute('data-open', open);
    button.setAttribute('aria-expanded', String(open));
    if (open) document.addEventListener('pointerdown', outside, true);
    else document.removeEventListener('pointerdown', outside, true);
    return true;
  };

  const render = (storageError = false) => {
    const { mode, locked, dark } = actions.state();
    updateInput();
    glyph.innerHTML = mode === 'system' ? system : mode === 'light' ? sun : moon;
    badge.hidden = !locked;
    button.setAttribute('aria-label', `Eclipse, ${mode} theme${touch ? '' : ', switch theme'}`);
    theme.innerHTML = icon(dark ? sun : moon);
    theme.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    if (touch) toggle.setAttribute('role', 'switch');
    else toggle.removeAttribute('role');
    toggle.removeAttribute(touch ? 'aria-pressed' : 'aria-checked');
    toggle.setAttribute(touch ? 'aria-checked' : 'aria-pressed', String(locked));
    toggle.dataset.action = locked ? 'Unlock' : 'Lock';
    toggle.querySelector('span')!.innerHTML = icon(locked ? lock : unlock);
    const action = touch ? 'Tap the sun or moon' : 'Click Eclipse';
    const reminder = locked
      ? 'Each selection is saved for the next reload. Unlock to stop saving.'
      : touch
        ? 'Reload to reset. Lock to keep your choice across reloads.'
        : 'Reload to follow your system. Lock to remember each choice across reloads.';
    help.textContent = storageError
      ? 'Could not save this change. Check your session storage settings.'
      : `${action} to switch themes. ${reminder}`;
  };
  return { render, handleTouch };
}
