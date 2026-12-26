import { defineToolbarApp } from 'astro/toolbar';
import { attachInfo } from './info';
import { createPreview, type Mode } from './preview';

const lockKey = 'astro-toolbar-eclipse:lock';

function readLock() {
  try {
    const value = sessionStorage.getItem(lockKey);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

export default defineToolbarApp({
  init(canvas, app) {
    const apply = createPreview();
    const systemDark = matchMedia('(prefers-color-scheme: dark)');
    let mode: Mode = 'system';
    let locked = false;

    function show(next: Mode) {
      mode = next;
      apply(mode);
      render?.(mode, locked);
    }

    const render = attachInfo(canvas, (theme) => {
      try {
        if (theme) sessionStorage.setItem(lockKey, theme);
        else sessionStorage.removeItem(lockKey);
      } catch {
        return false;
      }
      locked = theme !== null;
      show(theme ?? mode);
      return true;
    });

    // Never restore a lock if the controls to release it are unavailable.
    const saved = render && readLock();
    locked = !!saved;
    show(saved || 'system');

    app.onToggled(({ state }) => {
      if (!state) return;
      app.toggleState({ state: false });
      if (locked) return;
      const dark = mode === 'system' ? systemDark.matches : mode === 'dark';
      show(dark ? 'light' : 'dark');
    });

    document.addEventListener('astro:after-swap', () => apply(mode));
  },
});
