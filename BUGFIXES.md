# Portfolio maintenance and quality notes

This file records the current implementation status of the public portfolio. It replaces the older February 2026 issue list, which contained outdated statements about missing icons and metadata.

## Current implementation

- Main public pages: home, projects, certificates and learning resources.
- Shared design system: modular CSS with shared secondary-page styles.
- Language support: English and Persian, with correct LTR/RTL switching.
- Project catalogue: curated case studies plus GitHub repository metadata.
- Certificate record: course and workshop listings with an explicit note that supporting scans are not publicly hosted.
- Searchable learning resources with category filters.
- PWA manifest and Service Worker with versioned caches and offline navigation fallback.
- Static site checks in `scripts/check-site.mjs`, run through GitHub Actions.

## Known limitations and follow-up work

1. **Image weight:** the profile and social preview images should be reviewed and exported in appropriately sized WebP/AVIF variants. No binary image conversion was made in this maintenance branch; the original assets are preserved.
2. **Credential evidence:** the page lists training activities, but does not claim that public scans or verification links are hosted. Add those only after confirming the original files and sharing permissions.
3. **Runtime testing:** automated checks validate local references, metadata, scripts and PWA paths. They do not replace browser testing, Lighthouse measurements, screen-reader testing or external-link availability checks.
4. **Legacy Jekyll content:** `_posts/`, `_pages/`, `_layouts/` and `_sass/` remain in the repository because they may be part of the existing publishing workflow. Remove them only after confirming that no deployed content depends on them.

## Release procedure

1. Review the current pull request and its file diff.
2. Let the GitHub Actions site-quality check complete.
3. Test the four main pages at desktop and mobile widths, in both languages and both themes.
4. Test offline navigation after the Service Worker has installed.
5. Merge only after visual and browser-level checks pass.

## Links

- Live website: https://amiralisatvati.github.io/
- Repository: https://github.com/amiralisatvati/amiralisatvati.github.io
- Quality workflow: .github/workflows/site-quality.yml
