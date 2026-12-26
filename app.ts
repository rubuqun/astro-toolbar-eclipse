import { defineToolbarApp } from 'astro/toolbar';
import { attachInfo } from './info';
import { createPreview, type Mode, type Theme } from './preview';

const lockKey = 'astro-toolbar-eclipse:lock';

function readLock(): Theme | null {
  try {
    const value = sessionStorage.getItem(lockKey);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

function saveLock(theme: Theme | null) {
  try {
    if (theme) sessionStorage.setItem(lockKey, theme);
    else sessionStorage.removeItem(lockKey);
    return true;
  } catch {
    return false;
  }
}

export default defineToolbarApp({
  init(canvas, app) {
    const apply = createPreview();
    const systemDark = matchMedia('(prefers-color-scheme: dark)');
    let mode: Mode = 'system';
    let locked = false;

    function currentTheme(): Theme {
      if (mode !== 'system') return mode;
      return systemDark.matches ? 'dark' : 'light';
    }

    function show(next: Mode, storageError = false) {
      mode = next;
      apply(mode);
      render?.(mode, locked, storageError);
    }

    const render = attachInfo(canvas, (enabled) => {
      if (enabled === locked) return;
      const theme = enabled ? currentTheme() : null;
      if (!saveLock(theme)) {
        render?.(mode, locked, true);
        return;
      }
      locked = enabled;
      show(theme ?? mode);
    });

    // Never restore a lock if the controls to release it are unavailable.
    const saved = render && readLock();
    locked = !!saved;
    show(saved ?? 'system');

    app.onToggled(({ state }) => {
      if (!state) return;
      app.toggleState({ state: false });
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      show(next, locked && !saveLock(next));
    });

    document.addEventListener('astro:after-swap', () => apply(mode));
  },
});
