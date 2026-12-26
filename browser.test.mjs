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
  window.matchMedia = () => system;
  function mount(withControls = true) {
    const root = document.createElement('div').attachShadow({mode: 'open'});
    document.body.append(root.host);
    root.innerHTML = '<button data-app-id="astro-toolbar-eclipse"><span class="icon"><svg></svg></span><span class="item-tooltip"></span></button>';
    const canvas = root.appendChild(document.createElement('div')).attachShadow({mode: 'open'});
    const button = root.querySelector('button');
    if (!withControls) button.querySelector('.item-tooltip').remove();
    window.eclipse.init(canvas, {
      onToggled(fn) { button.onclick = () => fn({state: true}); },
      toggleState() {},
    });
    const [lock, unlock] = root.querySelectorAll('aside button');
    const record = () => output.push([
      getComputedStyle(document.documentElement).colorScheme,
      root.querySelector('#eclipse-lock')?.hidden === false,
      root.querySelector('[aria-pressed=true]')?.getAttribute('aria-label') ?? '-',
    ].join(' '));
    return { button, lock, unlock, record };
  }
  const first = mount();
  first.record();
  system.matches = true;
  system.dispatchEvent(new Event('change'));
  first.lock.click();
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
  third.unlock.click();
  third.record();
  third.button.click();
  third.record();
  document.querySelectorAll('style').forEach(style => style.remove());
  mount().record();
  document.querySelector('pre').textContent = output.join('\\n');
</script>`);
  assert.deepEqual(result, [
    'normal false Unlock', 'dark true Lock', 'light true Lock', 'normal false -',
    'light true Lock', 'dark true Lock', 'dark true Lock', 'dark false Unlock',
    'light false Unlock', 'normal false Unlock',
  ]);
});
