# CLAUDE.md

Guidance for Claude Code (and any other contributor) working in this repository.

cyber-profile is EthicSyber's personal site: projects, story, professional legacy, and later a faith section. It is a static site in `site/`, published to GitHub Pages at https://ethicsyber.github.io/cyber-profile/ by `.github/workflows/pages.yml`.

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
| `site/data/music.json` | Suno profile, story series (each with albums of songs, `https://suno.com/song/<id>`) and single songs, format `cyber-profile.music/1` |
| `site/data/projects.json` | every project card, format `cyber-profile.projects/1` |
| `site/assets/projects/` | one banner image per project card |
| `tests/test_site.py` | the site checks |

## Rules

**One menu everywhere.** Every page except `404.html` has the same header (Home `./`, Projects, My Story, Music, Legacy, GitHub) with `aria-current="page"` on its own entry and the hidden `.nav-toggle` button. A new page must be added to `CURRENT` in `tests/test_site.py`.

**Nothing from other origins.** No CDNs, web fonts, analytics or embeds. Every page carries exactly the CSP in `tests/test_site.py`. The one approved exception (2026-12-22) is Suno players on `music.html`: that page adds `frame-src https://suno.com`, and only `music.js` builds frames. Every song card keeps a plain Suno link in case the player doesn't load. No inline scripts, `<style>`, `style=` or `on*=` attributes.

**No HTML strings in JavaScript.** Build DOM with `createElement` and `textContent`; `innerHTML`, `insertAdjacentHTML` and `eval` are refused by the tests.

**Projects file.** Unknown keys are errors. Each project needs a `github` link; link kinds are `github`, `pypi`, `crates`, `website`, `demo`, all `https`. Exactly three projects are `featured` (shown on Home). Categories: `security`, `systems`, `tools`, `learning`. Every project has an `image` (`assets/projects/<id>.jpg`, 900×300, 3:1, taken from the project's own banner) with alt text, and a `theme` of `accent`, `accent2` and `surface` hex colours from the project's own palette. Theme colours must pass the contrast test (4.5:1). The card's main button goes to the `website` link, or to GitHub when there is none.

**The owner's words.** My Story, Legacy and Faith content is written by the owner. Shape and edit it, never invent biography, dates, credentials or beliefs. Never name employers or training companies: describe the kind of work and the industry instead.

**No runtime dependencies.** Tests use the Python standard library only. Ask before adding any tool or vendored file.

**Changelog and versions.** Every change gets a line in `CHANGELOG.md`. Each release bumps `?v=<version>` on every script, stylesheet and module import to the newest changelog version (tested), so browsers never mix old and new files.
