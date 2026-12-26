import { fileURLToPath, URL } from 'node:url';

export default function eclipse() {
  return {
    name: 'astro-toolbar-eclipse',
    hooks: {
      'astro:config:setup'({ command, addDevToolbarApp }) {
        if (command !== 'dev') return;
        addDevToolbarApp({
          id: 'astro-toolbar-eclipse',
          name: 'Eclipse · Switch theme',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="9"/><path fill="currentColor" stroke="none" d="M12 3a9 9 0 0 1 0 18Z"/></svg>',
          entrypoint: fileURLToPath(new URL('./app.ts', import.meta.url)),
        });
      },
    },
  };
}
