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
      info?.render(storageError);
    }

    function switchTheme() {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      show(next, locked && !saveLock(next));
    }

    const close = () => app.toggleState({ state: false });
    function toggleLock() {
      const theme = locked ? null : currentTheme();
      if (!saveLock(theme)) {
        info?.render(true);
        return;
      }
      locked = theme !== null;
      show(theme ?? mode);
    }

    const info = attachInfo(canvas, {
      switchTheme, close, toggleLock,
      state: () => ({ mode, locked, dark: currentTheme() === 'dark' }),
    });
    systemDark.addEventListener('change', () => {
      if (mode === 'system') info?.render();
    });

    // Never restore a lock if the controls to release it are unavailable.
    const saved = info && readLock();
    locked = !!saved;
    show(saved ?? 'system');

    app.onToggled(({ state }) => {
      if (info?.handleTouch(state) || !state) return;
      close();
      switchTheme();
    });

    document.addEventListener('astro:after-swap', () => apply(mode));
  },
});
