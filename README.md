# Astro Toolbar Eclipse

Preview light and dark modes with one click in the Astro dev toolbar.

| Action | Result |
| --- | --- |
| Click **Eclipse** | Preview the opposite of your system preference |
| Click again | Switch between light and dark |
| Reload the page | Return to the system preference |

Eclipse keeps the preview in memory. It adds no scripts to your production build.

## Install from a local checkout

From your Astro project, install the plugin from a sibling checkout.

```sh
npm install --save-dev ../astro-toolbar-eclipse
```

Add Eclipse to the integrations in `astro.config.mjs`.

```js
import { defineConfig } from 'astro/config';
import eclipse from 'astro-toolbar-eclipse';

export default defineConfig({
  integrations: [eclipse()],
});
```

Start `astro dev` with the toolbar enabled. Click the half-shaded circle to preview the other color scheme.

## What changes

Eclipse updates explicit `prefers-color-scheme: light` and `prefers-color-scheme: dark` conditions in accessible CSS rules and in the media attributes of `source`, `link` and `style` elements. It also sets the root color scheme for native controls and reapplies the preview after Astro page swaps and stylesheet updates.

The preview leaves system preferences, JavaScript `matchMedia()` results and class-based theme switches alone. Browser security restrictions prevent access to some cross-origin stylesheets.

## Development

Tested with Astro 7.4.14 and Node.js 26. Run `npm test` to check media queries and toolbar registration. Run `npm pack --dry-run` to inspect the package contents.

## License

[MIT](LICENSE)
