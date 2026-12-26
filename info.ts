import type { Mode } from './preview';

const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>';
const moon = '<path d="M20.8 14.5A9.2 9.2 0 0 1 9.5 3.2a9.2 9.2 0 1 0 11.3 11.3Z"/>';
const lock = '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>';
const unlock = '<rect x="3" y="11" width="14" height="10" rx="2"/><path d="M11 11V7a5 5 0 0 1 10 0v1M10 15v2"/>';

function icon(shape: string) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${shape}</svg>`;
}

function lockedIcon(shape: string) {
  return `<span class="eclipse-mode">${icon(shape)}<span class="eclipse-badge">${icon(lock)}</span></span>`;
}

// Astro exposes toggle events but no API for interactive hover content.
// Keep the native label when the button is in More or the markup changes.
export function attachInfo(canvas: ShadowRoot, setLock: (mode: 'light' | 'dark' | null) => boolean) {
  const toolbar = canvas.host.getRootNode();
  if (!(toolbar instanceof ShadowRoot)) return;
  const button = toolbar.querySelector<HTMLButtonElement>('button[data-app-id="astro-toolbar-eclipse"]');
  const tooltip = button?.querySelector<HTMLElement>('.item-tooltip');
  const glyph = button?.querySelector<SVGSVGElement>('.icon > svg');
  if (!button || !tooltip || !glyph || toolbar.getElementById('eclipse-info')) return;
  const system = glyph.innerHTML;
  const badge = document.createElement('span');
  badge.id = 'eclipse-lock';
  badge.className = 'eclipse-badge';
  badge.hidden = true;
  badge.innerHTML = icon(lock);
  glyph.after(badge);

  const panel = document.createElement('aside');
  panel.id = 'eclipse-info';
  panel.setAttribute('aria-label', 'Eclipse settings');
  panel.innerHTML = `
    <style>
      #eclipse-info {
        position: absolute;
        z-index: 1;
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        width: min(280px, 100vw - 32px);
        padding-bottom: 9px;
        visibility: hidden;
        transition: visibility 0s 250ms;
        color: #e6e8ec;
        font: 13px/1.5 system-ui, sans-serif;
      }
      [data-placement="bottom-left"] #eclipse-info { left: 0; transform: none; }
      [data-placement="bottom-right"] #eclipse-info { left: auto; right: 0; transform: none; }
      #dev-toolbar-root:not([data-hidden]) button:hover + #eclipse-info {
        visibility: visible;
        transition-delay: 180ms;
      }
      #dev-toolbar-root:not([data-hidden]) button:focus-visible + #eclipse-info,
      #dev-toolbar-root:not([data-hidden]) #eclipse-info:is(:hover, :has(:focus-visible)) {
        visibility: visible;
        transition-delay: 0s;
      }
      [data-hidden] #eclipse-info { transition: none; }
      #eclipse-info section {
        padding: 15px 17px;
        border: 1px solid #414550;
        border-radius: 14px;
        background: #17191f;
        box-shadow: 0 8px 24px #0003;
      }
      #eclipse-info strong { color: white; font-size: 15px; }
      #eclipse-info p { margin: 5px 0 10px; }
      .eclipse-badge {
        position: absolute;
        right: -9px;
        bottom: -6px;
        width: 14px;
        height: 14px;
        border-radius: 4px;
        background: #17191f;
        color: #cfbfff;
      }
      .eclipse-badge svg { display: block; stroke-width: 2.5; }
      #eclipse-info [role="group"] { display: flex; gap: 5px; margin-bottom: 12px; }
      #eclipse-info button {
        --button-bg: #242730;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 1;
        height: 40px;
        padding: 0;
        border: 1px solid #454956;
        border-radius: 7px;
        background: var(--button-bg);
        color: inherit;
        cursor: pointer;
      }
      #eclipse-info button::after {
        content: attr(aria-label);
        position: absolute;
        top: calc(100% + 5px);
        left: 50%;
        transform: translateX(-50%);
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
      #eclipse-info .eclipse-mode { position: relative; width: 29px; height: 24px; }
      #eclipse-info .eclipse-mode > svg { display: block; width: 20px; height: 20px; }
      #eclipse-info .eclipse-badge {
        right: 0;
        bottom: -2px;
        background: var(--button-bg);
      }
      #eclipse-info button > svg { width: 21px; height: 21px; }
      #eclipse-info button:hover { border-color: #c8bcff; }
      #eclipse-info button[aria-pressed="true"] { --button-bg: #c8bcff; color: #17191f; }
      #eclipse-info button[aria-pressed="true"] .eclipse-badge { color: inherit; }
      #eclipse-info button:disabled { color: #888d99; cursor: default; }
      #eclipse-info small { color: #b9bfcb; font-size: 12px; }
      #eclipse-info footer {
        display: flex;
        justify-content: space-between;
        border-top: 1px solid #343841;
        margin-top: 12px;
        padding-top: 10px;
      }
      #eclipse-info a { color: #c8bcff; text-decoration: none; font-weight: 600; }
      #eclipse-info a:hover { text-decoration: underline; }
      #eclipse-info footer a:last-child {
        color: #ffadce;
        font-size: 20px;
        line-height: 24px;
        padding: 2px 6px;
        margin: -4px -6px;
        text-decoration: none;
      }
    </style>
    <section>
      <strong>◐ Eclipse</strong>
      <p id="eclipse-help" aria-live="polite"></p>
      <div role="group" aria-label="Lock preview across reloads">
        <button type="button" aria-label="Lock light">${lockedIcon(sun)}</button>
        <button type="button" aria-label="Lock dark">${lockedIcon(moon)}</button>
        <button type="button" aria-label="Unlock">${icon(unlock)}</button>
      </div>
      <small>
        Designed by <a href="https://prmnv.com/" target="_blank" rel="noopener noreferrer">Andrei Paramonov</a><br>
        Programmed by <a href="https://openai.com/codex/" target="_blank" rel="noopener noreferrer">OpenAI Codex</a>
      </small>
      <footer>
        <a href="https://github.com/rubuqun/astro-toolbar-eclipse" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        <a href="https://github.com/sponsors/rubuqun" target="_blank" rel="noopener noreferrer" aria-label="Sponsor Andrei Paramonov on GitHub">♡</a>
      </footer>
    </section>`;
  button.after(panel);
  button.setAttribute('aria-describedby', 'eclipse-help');
  tooltip.hidden = true;

  const help = panel.querySelector('p')!;
  const [light, dark, release] = panel.querySelectorAll('button');
  function choose(theme: 'light' | 'dark' | null) {
    if (!setLock(theme)) help.textContent = 'Allow session storage to change the theme lock.';
  }
  light.onclick = () => choose('light');
  dark.onclick = () => choose('dark');
  release.onclick = () => choose(null);

  return (mode: Mode, locked: boolean) => {
    glyph.innerHTML = mode === 'system' ? system : mode === 'light' ? sun : moon;
    badge.hidden = !locked;
    button.setAttribute('aria-label', `Eclipse, ${mode} theme, ${locked ? 'locked' : 'switch theme'}`);
    light.setAttribute('aria-pressed', String(locked && mode === 'light'));
    dark.setAttribute('aria-pressed', String(locked && mode === 'dark'));
    if (!locked && toolbar.activeElement === release) button.focus();
    release.disabled = !locked;
    help.textContent = locked
      ? `This tab stays in ${mode} mode across reloads. Once unlocked, click Eclipse to switch themes or reload to restore your system theme.`
      : 'Click Eclipse to switch themes. Reload to return to your system theme. Lock a theme to keep it across reloads.';
  };
}
