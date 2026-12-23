# Astro Toolbar Theme

Click **Theme** in the Astro dev toolbar to switch between light and dark mode. The first click previews the opposite of the current system preference. Reload the page to follow the system again. The choice stays in memory for the current document only.

## Integration

This directory is a self-contained local package. From an Astro project, install it with `npm install -D /path/to/astro-toolbar-theme` and add it to `astro.config.mjs`.

```js
import { defineConfig } from 'astro/config';
import toolbarTheme from 'astro-toolbar-theme';

export default defineConfig({
  integrations: [toolbarTheme()],
});
```

Run `astro dev` with the toolbar enabled. The integration only registers the app during development. No site-specific selectors or production scripts are required.

## Scope

The app updates explicit `prefers-color-scheme: light` and `prefers-color-scheme: dark` conditions in readable CSS media rules and in the media attributes of source, link and style elements. It also sets the root color scheme for native controls. It reapplies the preview after Astro page swaps and stylesheet updates.

The preview does not change operating system preferences, JavaScript `matchMedia()` results, cross-origin stylesheets without CSSOM access, or class-based theme switches.

## Local checks

Tested with Astro 7.4.14 and Node.js 26. Run `node --test preview.test.mjs` to test query substitutions and `npm pack --dry-run` to inspect package contents.
