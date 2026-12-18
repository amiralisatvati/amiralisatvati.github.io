# Amir Ali Satvati — Portfolio

[![Live website](https://img.shields.io/website?url=https%3A%2F%2Famiralisatvati.github.io)](https://amiralisatvati.github.io/)
[![Last commit](https://img.shields.io/github/last-commit/amiralisatvati/amiralisatvati.github.io)](https://github.com/amiralisatvati/amiralisatvati.github.io/commits/main)
[![Repository size](https://img.shields.io/github/repo-size/amiralisatvati/amiralisatvati.github.io)](https://github.com/amiralisatvati/amiralisatvati.github.io)

**Live site:** https://amiralisatvati.github.io/

A bilingual (English/Persian) portfolio for statistics, data analysis, and software projects. The site is intentionally lightweight: semantic HTML, modular CSS, and vanilla JavaScript, with no build step for the main portfolio.

## Pages

| Page | Purpose |
| --- | --- |
| `index.html` | Profile, skills, featured work, education, contact, interactive terminal |
| `projects.html` | Filterable GitHub project catalogue |
| `certificates.html` | Training and workshop record; documents are shared on request |
| `resources.html` | Searchable Persian study notes and learning resources |
| `posts/` | Standalone statistical learning articles and guides |

## Technology

- HTML5 and CSS (modular files under `assets/css/`)
- Vanilla JavaScript (modular files under `assets/js/`)
- GitHub REST API for the live repository section
- Web App Manifest and Service Worker for installability/offline fallback
- Google Fonts (Inter and Vazirmatn)

The main landing page does not require Node.js, a package manager, or a compilation step. Some secondary pages currently use Tailwind CDN and Font Awesome CDN.

## Run locally

Clone the repository and serve it over HTTP (recommended for Service Worker testing):

```bash
git clone https://github.com/amiralisatvati/amiralisatvati.github.io.git
cd amiralisatvati.github.io
python -m http.server 8000
```

Open http://localhost:8000. Opening files directly with `file://` will not fully test browser APIs such as Service Workers.

## Project structure

```text
.
├── index.html
├── projects.html
├── certificates.html
├── resources.html
├── posts/
├── assets/
│   ├── css/       # Base, motion, widgets, cat, theme
│   ├── js/        # Language, effects, widgets, cat, contact, navigation
│   ├── profile.jpg
│   ├── og-image.jpg
│   └── icon-*.png
├── manifest.json
├── pwa-setup.js
├── sw.js
├── sitemap.xml
└── README.md
```

## Maintenance notes

- Keep the live profile, skills, project descriptions, and education status consistent with the résumé and LinkedIn profile.
- For every certificate, provide a verifiable issuer/date and (where sharing is permitted) a scan or credential URL. The certificates page currently offers email requests rather than public downloads.
- Treat GitHub API descriptions and repository metadata as untrusted input; render them as text and validate external links.
- Test both language directions, mobile navigation, keyboard access, reduced-motion preferences, and offline behavior after changes.
- Update the sitemap whenever a public page is added or removed.

## Contact

- Email: amirali.satvati@gmail.com
- GitHub: https://github.com/amiralisatvati
- LinkedIn: https://linkedin.com/in/amirali-satvati
