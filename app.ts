import { defineToolbarApp } from 'astro/toolbar';
import { attachInfo } from './info';
import { createPreview, type Mode } from './preview';

export default defineToolbarApp({
  init(canvas, app) {
    const apply = createPreview();
    const systemDark = matchMedia('(prefers-color-scheme: dark)');
    let mode: Mode = 'system';

    app.onToggled(({ state }) => {
      if (!state) return;
      // Treat the toolbar button as a command, ready for the next click.
      app.toggleState({ state: false });
      const dark = mode === 'system' ? systemDark.matches : mode === 'dark';
      mode = dark ? 'light' : 'dark';
      apply(mode);
    });

    document.addEventListener('astro:after-swap', () => apply(mode));
    attachInfo(canvas);
  },
});
