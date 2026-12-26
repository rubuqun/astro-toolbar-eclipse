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

test('previews nested and imported CSS across toggles and style replacements', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'eclipse-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const page = join(dir, 'index.html');
  const preview = stripTypeScriptTypes(readFileSync(new URL('./preview.ts', import.meta.url), 'utf8'));
  writeFileSync(page, `<!doctype html>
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

  const html = execFileSync(chrome, [
    '--headless', '--no-first-run', '--disable-background-networking',
    '--user-data-dir=' + join(dir, 'profile'), '--dump-dom', pathToFileURL(page).href,
  ], { encoding: 'utf8', timeout: 20000, stdio: ['ignore', 'pipe', 'pipe'] });
  const light = 'light - -';
  const dark = 'dark dark dark';
  assert.deepEqual(html.match(/<pre>(.*?)<\/pre>/s)?.[1].split('\n'), [
    light, light, dark, dark, light, light, 'restored',
  ]);
});
