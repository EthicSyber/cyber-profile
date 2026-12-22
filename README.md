# cyber-profile

My home on the web: the projects I build, the story of how I got here, and the professional legacy I want to leave.

**Live site:** [ethicsyber.github.io/cyber-profile](https://ethicsyber.github.io/cyber-profile/)

## What's here

| Page | What it holds |
| --- | --- |
| Home | Who I am, featured projects, and the way into the rest of the site |
| Projects | Every project as a card with links to GitHub, PyPI and its website |
| My Story | My path, told in chapters |
| Music | My albums and songs from Suno, with players |
| Professional Legacy | Career, certifications, writing and content |

## How it's built

Plain HTML, CSS and JavaScript modules in a cyber blue and black theme. No frameworks, no npm packages, nothing loaded from other sites (except Suno players on the Music page), and a strict Content Security Policy on every page. GitHub Actions runs the checks and publishes `site/` to GitHub Pages on every push to `main`.

## Work on it

```sh
python3 -m unittest -v                     # the pre-push check (same as CI)
python3 -m http.server 8000 -d site        # preview at http://localhost:8000
```

To add a project, add an entry to `site/data/projects.json`. The cards on Home and Projects are built from it.
