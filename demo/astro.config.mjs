import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import eclipse from '../index.js';

const toolbarFiles = ['app.ts', 'info.ts', 'preview.ts'].map((file) =>
  fileURLToPath(new URL('../' + file, import.meta.url)),
);

export default defineConfig({
  integrations: [eclipse()],
  vite: {
    resolve: { dedupe: ['astro'] },
    plugins: [{
      name: 'reload-eclipse-demo',
      handleHotUpdate({ file, server }) {
        // Astro initializes toolbar apps once per page.
        if (toolbarFiles.includes(file)) server.ws.send({ type: 'full-reload' });
      },
    }],
  },
});
