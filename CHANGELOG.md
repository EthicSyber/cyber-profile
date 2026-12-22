# Changelog

## [Unreleased]

## [0.1.2] - 2026-12-22

### Changed

- cindertrace's card now opens its new website, and links to its in-browser lab terminal ("Try it").

## [0.1.1] - 2026-12-21

### Changed

- Project cards now wear each project's own theme: its banner across the top, and its accent colours on the border, tagline, badge and buttons (cindertrace blue flame, embercell ember orange, sparkquill neon cyan and magenta, hearthglyph Kindle orange).
- Each card has a clear "Visit the website" button that opens the project's GitHub Pages site (or GitHub when there is no site), and the banner links there too.

### Added

- `image` and `theme` fields in `projects.json`, with banners in `site/assets/projects/`.
- Tests for the new fields, and a WCAG AA contrast check on every project theme.

## [0.1.0] - 2026-12-21

### Added

- First version of the site: Home, Projects, My Story and Professional Legacy pages, and a 404 page.
- Cyber blue and black theme with a small-screen menu.
- Project cards for cindertrace, embercell, sparkquill and hearthglyph, built from `site/data/projects.json`, with a filter on the Projects page.
- Site checks (`python3 -m unittest`): one menu on every page, strict CSP, no inline scripts or styles, local links resolve, assets load only from this site, and the projects file is valid.
- GitHub Actions: CI on branches and pull requests, and deploy to GitHub Pages from `main`.
