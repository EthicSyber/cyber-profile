"""Look up each project's latest version and write it into site/data/projects.json.

Runs in the Pages workflow before the site is published (on every push and once
a day), so visitors' browsers never contact another site. Python standard
library only.

Where each version comes from, first match wins:
  1. PyPI, when the project has a `pypi` link
  2. crates.io, when the project has a `crates` link
  3. the first version heading in CHANGELOG.md on the repo's default branch

A lookup that fails or finds nothing keeps the version already in the file,
so a network problem never stops the site from publishing.
"""

import json
import re
import sys
import urllib.request
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "site" / "data" / "projects.json"
VERSION = re.compile(r"^[0-9][0-9A-Za-z.+-]{0,31}$")
HEADING = re.compile(r"^##\s+\[?v?([0-9]+(?:\.[0-9A-Za-z+-]+)*)")
TIMEOUT = 15


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "cyber-profile-version-check"})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
        return resp.read().decode("utf-8")


def from_changelog(text):
    """The first released version heading, skipping Unreleased."""
    for line in text.splitlines():
        line = line.strip()
        m = HEADING.match(line)
        if m and "unreleased" not in line.lower():
            return m.group(1)
    return None


def github_repo(url):
    m = re.match(r"^https://github\.com/([\w.-]+)/([\w.-]+?)/?$", url)
    return (m.group(1), m.group(2)) if m else None


def lookup(project, get=fetch):
    """Return (version, source) or (None, reason)."""
    links = {link["kind"]: link["url"] for link in project["links"]}
    attempts = []
    if "pypi" in links:
        name = links["pypi"].rstrip("/").rsplit("/", 1)[-1]
        attempts.append(("PyPI", f"https://pypi.org/pypi/{name}/json",
                         lambda t: json.loads(t)["info"]["version"]))
    if "crates" in links:
        name = links["crates"].rstrip("/").rsplit("/", 1)[-1]
        attempts.append(("crates.io", f"https://crates.io/api/v1/crates/{name}",
                         lambda t: json.loads(t)["crate"]["max_stable_version"]))
    repo = github_repo(links.get("github", ""))
    if repo:
        attempts.append(("CHANGELOG.md",
                         f"https://raw.githubusercontent.com/{repo[0]}/{repo[1]}/HEAD/CHANGELOG.md",
                         from_changelog))
    problems = []
    for source, url, parse in attempts:
        try:
            version = parse(get(url))
        except Exception as err:  # any failure falls through to the next source
            problems.append(f"{source}: {err.__class__.__name__}")
            continue
        if isinstance(version, str) and VERSION.match(version):
            return version, source
        problems.append(f"{source}: no version found")
    return None, "; ".join(problems) or "no source"


def main(get=fetch, path=DATA):
    data = json.loads(path.read_text(encoding="utf-8"))
    for project in data["projects"]:
        version, note = lookup(project, get)
        old = project.get("version")
        if version:
            project["version"] = version
            change = "unchanged" if version == old else f"was {old}"
            print(f"{project['id']}: {version} from {note} ({change})")
        else:
            print(f"{project['id']}: kept {old or 'no version'} ({note})")
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
