# Amir Ali Satvati — Portfolio

[![Live website](https://img.shields.io/website?url=https%3A%2F%2Famiralisatvati.github.io)](https://amiralisatvati.github.io/)
[![Last commit](https://img.shields.io/github/last-commit/amiralisatvati/amiralisatvati.github.io)](https://github.com/amiralisatvati/amiralisatvati.github.io/commits/main)
[![Repository size](https://img.shields.io/github/repo-size/amiralisatvati/amiralisatvati.github.io)](https://github.com/amiralisatvati/amiralisatvati.github.io)

**Live website:** https://amiralisatvati.github.io/

A bilingual (English/Persian) portfolio focused on statistics, data analysis, data visualization and software projects. The main site uses semantic HTML, modular CSS and vanilla JavaScript; it does not require a frontend build step.

## Public sections

| Page | Purpose |
| --- | --- |
| `index.html` | Profile, skills, featured work, education, contact and interactive terminal |
| `projects.html` | Curated case studies and a live, filterable GitHub repository list |
| `certificates.html` | Training and workshop record; supporting documents are available on request where shareable |
| `resources.html` | Searchable bilingual study-note catalogue |
| `posts/` | Standalone statistical learning articles and guides |
| `Riwe/` | RView package documentation site |

## Technology

- HTML5 and modular CSS in `assets/css/`
- Vanilla JavaScript in `assets/js/`
- GitHub REST API for repository metadata
- Web App Manifest and Service Worker for installability and offline fallback
- Inter and Vazirmatn fonts
- GitHub Actions for static site quality checks

## Run locally

Serve the repository over HTTP to test the Service Worker and browser APIs:

```bash
git clone https://github.com/amiralisatvati/amiralisatvati.github.io.git
cd amiralisatvati.github.io
python -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` directly with `file://` will not fully test PWA functionality.

## Quality checks

Node.js 22 or later is required for the static checks:

```bash
node scripts/check-site.mjs
```

The check validates required metadata on the main pages, local page references, learning-resource destinations, sitemap paths, PWA manifest icons, Service Worker precache paths and JavaScript syntax. GitHub Actions runs it on pull requests and pushes to `main`.

## Project structure

```text
.
├── index.html
├── projects.html
├── certificates.html
├── resources.html
├── posts/
├── Riwe/
├── assets/
│   ├── css/       # Base, motion, widgets, cat, theme and shared subpage styles
│   ├── js/        # Shared interactions and page-specific project/resource/certificate data
│   ├── profile.jpg
│   ├── og-image.jpg
│   └── icon-*.png
├── scripts/check-site.mjs
├── .github/workflows/site-quality.yml
├── manifest.json
├── pwa-setup.js
├── sw.js
├── sitemap.xml
└── README.md
```

## Maintenance

- Keep the profile, skills, project descriptions and education status consistent with the current résumé.
- Do not publish private certificate scans without checking that they may be shared. The certificate page clearly distinguishes a training record from hosted credential files.
- Treat GitHub API values as untrusted input. Render them as text and validate external destinations.
- Test both language directions, mobile navigation, keyboard controls, reduced-motion settings and offline behavior before merging.
- Update the sitemap and static quality checks when a public page is added or removed.
- Keep the manifest files in sync if PWA metadata changes.

## Contact

- Email: amirali.satvati@gmail.com
- GitHub: https://github.com/amiralisatvati
- LinkedIn: https://linkedin.com/in/amirali-satvati
