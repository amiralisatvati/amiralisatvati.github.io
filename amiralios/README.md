# AMIRALI.OS

A bilingual Persian/English interactive desktop-style portfolio built with React, TypeScript, Vite, Tailwind CSS and Lucide icons.

## Build locally

```bash
npm install
npm run build
npm run preview
```

The deploy workflow builds this folder and copies `dist/` into the repository root used by GitHub Pages. The surrounding portfolio pages remain in the root; the AMIRALI.OS application owns only the homepage and its generated static assets.

## Runtime notes

- The default locale is Persian with RTL layout; the language switch changes the document direction.
- The boot curtain respects the operating system's reduced-motion preference.
- The desktop uses local wallpapers and project imagery from `src/assets/images/`.
- The pixel companion uses browser speech synthesis so it does not depend on a private audio endpoint.
- Static deployment is supported; no Node server or API route is required for the portfolio shell.
