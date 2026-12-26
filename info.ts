// Astro exposes toggle events but no API for interactive hover content.
// Keep the native label when the button is in More or the markup changes.
export function attachInfo(canvas: ShadowRoot) {
  const toolbar = canvas.host.getRootNode();
  if (!(toolbar instanceof ShadowRoot)) return;
  const button = toolbar.querySelector('button[data-app-id="astro-toolbar-eclipse"]');
  const tooltip = button?.querySelector<HTMLElement>('.item-tooltip');
  if (!button || !tooltip || toolbar.getElementById('eclipse-info')) return;

  const panel = document.createElement('aside');
  panel.id = 'eclipse-info';
  panel.setAttribute('aria-label', 'About Eclipse');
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
      #dev-toolbar-root:not([data-hidden]) #eclipse-info:is(:hover, :focus-within) {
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
      <p id="eclipse-help">Click to switch between light and dark. Reload to follow your system again.</p>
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
  button.setAttribute('aria-label', 'Eclipse, switch color scheme');
  button.setAttribute('aria-describedby', 'eclipse-help');
  tooltip.hidden = true;
}
