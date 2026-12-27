# Astro Toolbar Eclipse

[![Tests](https://github.com/rubuqun/astro-toolbar-eclipse/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/rubuqun/astro-toolbar-eclipse/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/astro-toolbar-eclipse)](https://www.npmjs.com/package/astro-toolbar-eclipse)
[![MIT license](https://img.shields.io/badge/license-MIT-6544bc)](https://github.com/rubuqun/astro-toolbar-eclipse/blob/main/LICENSE)

Preview light and dark themes with one click in the Astro Dev Toolbar. Check your CSS and responsive images together while keeping your system settings unchanged.

![The Eclipse button switches an alpine lake illustration and the surrounding page from day to night and back.](https://raw.githubusercontent.com/rubuqun/astro-toolbar-eclipse/main/assets/demo.webp)

Click **◐ Eclipse** to preview the opposite of your system theme. Each click switches between light (sun) and dark (moon). The preview survives CSS hot updates and Astro client-side navigation.

**On touchscreens or in windows up to 600 px wide**, tap Eclipse to open or close the panel without changing the theme. Tap the sun or moon to switch themes. Use the padlock switch to remember your choice across reloads. Tap ×, tap outside the panel, or tap Eclipse again to close it.

**Remember your last choice on desktop.** Hover over Eclipse or focus it with the keyboard. Click the open padlock below the description to close it. While it’s closed, each click on the toolbar button saves the new theme for the next reload.

Click the padlock again to **unlock** without changing the current preview. The next reload restores your system theme and the half-shaded circle.

Eclipse stores only the locked theme in `sessionStorage` for the current tab and origin. It restores the lock when the toolbar initializes. It uses no cookies or `localStorage` and adds no scripts to production builds.

## Installation

Requires Astro 6 or 7 with the [Dev Toolbar](https://docs.astro.build/en/guides/dev-toolbar/) enabled.

Let Astro install and configure Eclipse in one step.

```sh
npx astro add astro-toolbar-eclipse
```

Alternatively, install the package manually and follow the configuration step below.

```sh
npm install --save-dev astro-toolbar-eclipse
```

### Manual configuration

Add `eclipse()` alongside your existing integrations in `astro.config.mjs`.

```js
import { defineConfig } from 'astro/config';
import eclipse from 'astro-toolbar-eclipse';

export default defineConfig({
  integrations: [eclipse()],
});
```

Start your dev server with `npm run dev` and look for the half-shaded circle in the toolbar.

## What you can preview

Eclipse rewrites explicit `prefers-color-scheme: light` and `prefers-color-scheme: dark` conditions in accessible stylesheets, including nested rules and imports. Other conditions, such as viewport width, still apply.

```css
@media (prefers-color-scheme: dark) and (min-width: 48rem) {
  .hero {
    background: midnightblue;
  }
}
```

It also updates the `media` attributes of `source`, `link` and `style` elements and sets the root `color-scheme` for native controls.

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="/night.svg" />
  <img src="/day.svg" alt="An alpine lake" />
</picture>
```

### Limits

- JavaScript `matchMedia()` still reports the system preference. Eclipse leaves theme classes and `data-theme` attributes alone.
- Browser security rules can block access to cross-origin stylesheets. Eclipse does not traverse shadow roots, adopted stylesheets or iframes.
- The lock controls use Astro's toolbar markup. If the button is in the overflow menu or the markup changes, Eclipse skips lock restoration so you can still switch themes.

## Development

From a checkout of this repository, install the demo dependencies and run the two-page example.

```sh
npm ci --prefix demo
npm run dev --prefix demo
```

You can also start the installed demo with **Eclipse: Start demo** in VS Code. The demo loads the source files directly. Switch themes, open **Field notes** and go back. Check that the colors, Day/Night label and illustration stay in sync.

Run the checks from the repository root with Node.js 26.

| Command | What it checks |
| --- | --- |
| `npm test` | Media queries and toolbar registration |
| `npm run test:browser` | CSS nesting, imports, style updates and theme locking in headless Chrome. Set `CHROME_BIN` for a custom browser path. |
| `npm pack --dry-run` | Files included in the npm package |

## Credits

Designed by [Andrei Paramonov](https://prmnv.com/) and programmed by [OpenAI Codex](https://openai.com/codex/).

[MIT license](https://github.com/rubuqun/astro-toolbar-eclipse/blob/main/LICENSE) · [Sponsor Andrei on GitHub](https://github.com/sponsors/rubuqun)
