import { strict as assert } from 'node:assert';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import eclipse from 'astro-toolbar-eclipse';

function toolbarApps(command) {
  const apps = [];
  eclipse().hooks['astro:config:setup']({
    command,
    addDevToolbarApp: (app) => apps.push(app),
  });
  return apps;
}

test('registers a single Eclipse button with a local entrypoint in dev', () => {
  const apps = toolbarApps('dev');
  assert.equal(apps.length, 1);
  assert.equal(apps[0].id, 'astro-toolbar-eclipse');
  assert.equal(apps[0].name, 'Eclipse · Switch theme');
  assert.ok(existsSync(apps[0].entrypoint));
});

test('skips registration outside the dev server', () => {
  for (const command of ['build', 'preview', 'sync']) {
    assert.deepEqual(toolbarApps(command), []);
  }
});
