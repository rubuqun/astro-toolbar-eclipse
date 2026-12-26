import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { emulate } from './preview.ts';

const light = '(prefers-color-scheme: light)';
const dark = '(prefers-color-scheme: dark)';

test('replaces both schemes in nested conditions without changing other features', () => {
  const query = `screen and ((${dark} and (hover: hover)) or ${light})`;
  assert.equal(
    emulate(query, 'dark'),
    'screen and (((min-width: 0px) and (hover: hover)) or (max-width: -1px))',
  );
});

test('system mode leaves the original media list intact', () => {
  const query = `print, screen and ${light}`;
  assert.equal(emulate(query, 'system'), query);
});

test('preserves breakpoints, logical operators and unrelated features', () => {
  assert.equal(
    emulate(`(max-width: 980px) and ${light}, print and ${dark}`, 'light'),
    '(max-width: 980px) and (min-width: 0px), print and (max-width: -1px)',
  );
  assert.equal(emulate('not (prefers-color-scheme:DARK)', 'dark'), 'not (min-width: 0px)');
  const motion = '(prefers-reduced-motion: reduce)';
  assert.equal(emulate(motion, 'dark'), motion);
});
