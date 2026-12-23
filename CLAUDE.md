# CLAUDE.md

Guidance for Claude Code (and any other contributor) working in this repository.

cyber-profile is EthicSyber's personal site: projects, story, music, professional legacy, and later a faith section. The owner's books have their own site, https://ethicsyber.github.io/raven-dove/ (repo EthicSyber/raven-dove), linked from Legacy and My Story. It is a static site in `site/`, published to GitHub Pages at https://ethicsyber.github.io/cyber-profile/ by `.github/workflows/pages.yml`.

## Commands

```bash
python3 -m unittest -v                    # the pre-push check: the same step CI runs
python3 -m http.server 8000 -d site       # preview (fetch needs a server; file:// won't load the cards)
```

## Layout

| Path | What it holds |
| --- | --- |
| `site/*.html` | the pages; `404.html` uses root-absolute `/cyber-profile/` links because Pages serves it at any path |
| `site/assets/css/site.css` | the one stylesheet and the theme variables |
| `site/assets/js/shell.js` | shared page behaviour (menu toggle); every page loads it |
| `site/assets/js/cards.js` | loads `data/projects.json` and builds cards with DOM calls |
| `site/assets/js/home.js`, `projects.js` | one module per page that needs more than the shell |
| `site/assets/js/music.js` | builds the Music page from `data/music.json`: series themes and banners, albums, Suno players |
| `site/assets/music/` | album covers and series banners; AgentX1009's banner is a still (`agentx1009-loop.jpg`, the poster and the reduced-motion version) plus a muted looping video (`agentx1009-loop.mp4`, H.264, no audio track, under 4 MB, tested) |
| `site/data/music.json` | Suno profile, story series (each with albums of songs, `https://suno.com/song/<id>`) and single songs, format `cyber-profile.music/1` |
| `site/data/projects.json` | every project card, format `cyber-profile.projects/1` |
| `site/assets/projects/` | one banner image per project card |
| `tests/test_site.py` | the site checks |
| `tools/update_versions.py` | looks up each project's latest version (PyPI, then crates.io, then the first heading of the repo's `CHANGELOG.md`) and writes it into `projects.json`; the Pages workflow runs it before publishing, on every push and daily. A failed lookup keeps the old version. |
| `tests/test_versions.py` | offline checks for the version lookup |

## Rules

**One menu everywhere.** Every page except `404.html` has the same header (Home `./`, Projects, My Story, Music, Legacy, then Books (the raven-dove site) and GitHub as outside links; on wide screens GitHub shows only its icon, with the name kept for screen readers) with `aria-current="page"` on its own entry and the hidden `.nav-toggle` button. A new page must be added to `CURRENT` in `tests/test_site.py`.

**Nothing from other origins.** No CDNs, web fonts, analytics or embeds. Every page carries exactly the CSP in `tests/test_site.py`. The one approved exception (2026-12-22) is Suno players on `music.html`: that page adds `frame-src https://suno.com`, and only `music.js` builds frames. Every song card keeps a plain Suno link in case the player doesn't load. No inline scripts, `<style>`, `style=` or `on*=` attributes.

**Motion.** Anything that moves must have a still version under `prefers-reduced-motion: reduce` (tested for banners). Videos are muted, `aria-hidden`, have a Pause button, and are not loaded at all under reduced motion; the still image carries the alt text.

**No HTML strings in JavaScript.** Build DOM with `createElement` and `textContent`; `innerHTML`, `insertAdjacentHTML` and `eval` are refused by the tests.

**Projects file.** Unknown keys are errors. Each project needs a `github` link; link kinds are `github`, `pypi`, `crates`, `website`, `demo`, `docs`, all `https`. Exactly three projects are `featured` (shown on Home). Categories: `security`, `systems`, `tools`, `learning`, `writing`, `faith`. `version` is optional (the books' site has none) and is refreshed automatically at publish time, so the value in the file is only the fallback. Every project has an `image` (`assets/projects/<id>.jpg`, 900×300, 3:1, taken from the project's own banner) with alt text, and a `theme` of `accent`, `accent2` and `surface` hex colours from the project's own palette. Theme colours must pass the contrast test (4.5:1). The card's main button goes to the `website` link, or to GitHub when there is none.

**The owner's words.** My Story, Legacy and Faith content is written by the owner. Shape and edit it, never invent biography, dates, credentials or beliefs. Never name employers or training companies: describe the kind of work and the industry instead.

**Copyright.** Every page footer, `404.html` included, carries `© 2026 Christopher Aaron Moore. All rights reserved.` (tested), the README has a Copyright section, and `LICENSE` at the root reserves all rights and grants no license (owner's choice, 2026-12-22). All rights are reserved on everything here: code, design, story, lyrics (all written by the owner), the Suno songs and recordings (made on a paid plan), art and book text. Don't add an open source license, loosen `LICENSE`, or change the notice unless the owner asks. Character lore from the owner's unpublished book stays off the site and out of the repo unless they say otherwise.

**No runtime dependencies.** Tests use the Python standard library only. Ask before adding any tool or vendored file.

**Changelog and versions.** Every change gets a line in `CHANGELOG.md`. Each release bumps `?v=<version>` on every script, stylesheet and module import to the newest changelog version (tested), so browsers never mix old and new files.
