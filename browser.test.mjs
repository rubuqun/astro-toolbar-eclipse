import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const chrome = process.env.CHROME_BIN ?? (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : 'google-chrome');

function runPage(t, content) {
  const dir = mkdtempSync(join(tmpdir(), 'eclipse-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const page = join(dir, 'index.html');
  writeFileSync(page, content);
  const html = execFileSync(chrome, [
    '--headless', '--no-first-run', '--disable-background-networking',
    '--user-data-dir=' + join(dir, 'profile'), '--dump-dom', pathToFileURL(page).href,
  ], { encoding: 'utf8', timeout: 60_000, stdio: ['ignore', 'pipe', 'pipe'] });
  return html.match(/<pre>(.*?)<\/pre>/s)?.[1].split('\n');
}

test('previews nested and imported CSS across toggles and style replacements', (t) => {
  const preview = stripTypeScriptTypes(readFileSync(new URL('./preview.ts', import.meta.url), 'utf8'));
  const result = runPage(t, `<!doctype html>
<style>
  @import "data:text/css,body{--conditional:dark}" (prefers-color-scheme: dark);
  @import "data:text/css,@media(prefers-color-scheme:dark){body{--imported:dark}}";
</style>
<style id="nested">
  @layer theme {
    body {
      @media (prefers-color-scheme: dark) and (min-width: 1px) { --nested: dark }
      @media (prefers-color-scheme: light) { --nested: light }
    }
  }
</style>
<body><pre></pre>
<script type="module">
  ${preview}
  window.onload = async () => {
    const apply = createPreview();
    const style = document.querySelector('#nested');
    const output = document.querySelector('pre');
    function snapshot() {
      const css = getComputedStyle(document.body);
      return ['nested', 'conditional', 'imported']
        .map(key => css.getPropertyValue('--' + key).trim() || '-').join(' ');
    }
    const initial = snapshot();
    for (const mode of ['light', 'dark', 'light']) {
      apply(mode);
      output.textContent += snapshot() + '\\n';
      style.textContent += ' ';
      await Promise.resolve();
      output.textContent += snapshot() + '\\n';
    }
    apply('system');
    output.textContent += snapshot() === initial ? 'restored' : 'changed';
  };
</script>`);

  const light = 'light - -';
  const dark = 'dark dark dark';
  assert.deepEqual(result, [
    light, light, dark, dark, light, light, 'restored',
  ]);
});

test('locked previews restore the latest toolbar choice until unlocked', (t) => {
  const source = (name) => stripTypeScriptTypes(readFileSync(new URL(name, import.meta.url), 'utf8'));
  const moduleUrl = (code) => 'data:text/javascript,' + encodeURIComponent(code);
  const imports = {
    'astro/toolbar': moduleUrl('export const defineToolbarApp = app => window.eclipse = app'),
    './preview': moduleUrl(source('./preview.ts')),
    './info': moduleUrl(source('./info.ts')),
  };
  const result = runPage(t, `<!doctype html>
<script type="importmap">${JSON.stringify({ imports })}</script>
<body><pre></pre>
<script type="module">
  ${source('./app.ts')}
  const output = [];
  const system = Object.assign(new EventTarget(), { matches: false });
  const screenMode = Object.assign(new EventTarget(), { matches: false });
  window.matchMedia = query => query.includes('prefers-color-scheme') ? system : screenMode;
  function mount(withControls = true) {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    document.body.append(root.host);
    root.innerHTML = '<button data-app-id="astro-toolbar-eclipse"><span class="icon"><svg></svg></span><span class="item-tooltip"></span></button>';
    const canvas = root.appendChild(document.createElement('div')).attachShadow({mode: 'open'});
    const button = root.querySelector('button');
    if (!withControls) button.querySelector('.item-tooltip').remove();
    let active = false;
    let notify;
    function toggleState({ state }) {
      active = state;
      notify({ state });
    }
    window.eclipse.init(canvas, {
      onToggled(fn) {
        notify = fn;
        button.onclick = () => toggleState({ state: !active });
      },
      toggleState,
    });
    const toggles = root.querySelectorAll('aside .lock');
    if (toggles.length !== Number(withControls)) throw new Error('Unexpected lock controls');
    const toggle = toggles[0];
    const record = () => output.push([
      getComputedStyle(document.documentElement).colorScheme,
      root.querySelector('#eclipse-lock')?.hidden === false,
      toggle?.getAttribute('aria-pressed') ?? '-',
      toggle?.dataset.action ?? '-',
    ].join(' '));
    return { button, toggle, record };
  }
  const first = mount();
  first.record();
  system.matches = true;
  system.dispatchEvent(new Event('change'));
  first.toggle.click();
  first.record();
  first.button.click();
  first.record();
  document.querySelectorAll('style').forEach(style => style.remove());
  mount(false).record();
  const second = mount();
  second.record();
  second.button.click();
  second.record();
  document.querySelectorAll('style').forEach(style => style.remove());
  const third = mount();
  third.record();
  third.toggle.click();
  third.record();
  third.button.click();
  third.record();
  document.querySelectorAll('style').forEach(style => style.remove());
  const mobile = mount();
  mobile.record();
  const panel = mobile.button.nextElementSibling;
  screenMode.matches = true;
  screenMode.dispatchEvent(new Event('change'));
  mobile.button.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
  const tap = () => mobile.button.click();
  const snapshot = () => output.push([
    mobile.button.getAttribute('aria-expanded'),
    panel.hasAttribute('data-open'),
    mobile.toggle.getAttribute('aria-checked'),
    getComputedStyle(document.documentElement).colorScheme,
  ].join(' '));
  tap();
  snapshot();
  tap();
  snapshot();
  tap();
  panel.querySelector('.theme').click();
  mobile.toggle.click();
  snapshot();
  panel.querySelector('.theme').click();
  panel.querySelector('.close').click();
  snapshot();
  tap();
  tap();
  snapshot();
  tap();
  mobile.toggle.click();
  document.body.dispatchEvent(new PointerEvent('pointerdown'));
  snapshot();
  document.querySelector('pre').textContent = output.join('\\n');
</script>`);
  assert.deepEqual(result, [
    'normal false false Lock', 'dark true true Unlock', 'light true true Unlock', 'normal false - -',
    'light true true Unlock', 'dark true true Unlock', 'dark true true Unlock', 'dark false false Lock',
    'light false false Lock', 'normal false false Lock',
    'true true false normal', 'false false false normal', 'true true true light', 'false false true dark',
    'false false true dark', 'false false false dark',
  ]);
});
