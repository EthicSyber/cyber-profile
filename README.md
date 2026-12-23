# cyber-profile

My home on the web: the projects I build, the story of how I got here, and the professional legacy I want to leave.

**Live site:** [ethicsyber.github.io/cyber-profile](https://ethicsyber.github.io/cyber-profile/)

**My books:** [The Raven and the Dove](https://ethicsyber.github.io/raven-dove/), my poetry site

## What's here

| Page | What it holds |
| --- | --- |
| Home | Who I am, featured projects, and the way into the rest of the site |
| Projects | Every project as a card with links to GitHub, PyPI and its website, including my books' site |
| My Story | My path, told in chapters, from growing up to today |
| Music | My story albums and songs from Suno, with players, starting with AgentX1009 |
| Professional Legacy | Career, education, certifications, writing and content |

## How it's built

Plain HTML, CSS and JavaScript modules in a cyber blue and black theme. No frameworks, no npm packages, nothing loaded from other sites (except Suno players on the Music page), and a strict Content Security Policy on every page. GitHub Actions runs the checks and publishes `site/` to GitHub Pages on every push to `main`.

## Work on it

```sh
python3 -m unittest -v                     # the pre-push check (same as CI)
python3 -m http.server 8000 -d site        # preview at http://localhost:8000
```

To add a project, add an entry to `site/data/projects.json`. The cards on Home and Projects are built from it. Version numbers update themselves: each time the site publishes (on every push and once a day), `tools/update_versions.py` looks up each project's latest version on PyPI, crates.io or its repo's `CHANGELOG.md`.

To add music, edit `site/data/music.json`. Albums belong to a story series and keep their place in the story; cover art goes in `site/assets/music/`.

## Copyright

© 2026 Christopher Aaron Moore. All rights reserved. No license is granted. See [LICENSE](LICENSE) for the full terms.

This covers everything in this repository: the code, the design, my story and other writing, the song lyrics (I wrote them all, including every AgentX1009 song), the songs and recordings I made on Suno (on a paid plan, claimed to the fullest extent the law allows), album and character art, the AgentX1009 characters and story, and book text. None of it may be copied, reused, sold or used to train AI without my written permission. This repository is public so the site can be hosted; that does not make it open source.

The songs are hosted on Suno. Suno's player, service and trademarks belong to Suno.
