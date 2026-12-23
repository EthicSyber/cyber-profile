"""Checks for the static site. Standard library only: run with `python3 -m unittest`."""

import json
import pathlib
import re
import unittest
from html.parser import HTMLParser
from urllib.parse import urlparse

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"

CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; "
       "font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'")

# Page file -> the menu entry it marks with aria-current. Add new pages here.
CURRENT = {
    "index.html": "./",
    "projects.html": "projects.html",
    "story.html": "story.html",
    "legacy.html": "legacy.html",
    "music.html": "music.html",
}

# The one exception to "nothing from other origins": Suno players, on the Music page only.
PAGE_CSP = {
    "music.html": CSP.replace("connect-src 'self';", "connect-src 'self'; frame-src https://suno.com;"),
}
NO_MENU = {"404.html"}

LINK_KINDS = {"github", "pypi", "crates", "website", "demo", "docs"}
CATEGORIES = {"security", "systems", "tools", "learning", "writing", "faith"}
PROJECT_KEYS = {"id", "name", "tagline", "mission", "language", "category", "featured", "image", "theme", "links"}
OPTIONAL_PROJECT_KEYS = {"version"}
THEME_KEYS = {"accent", "accent2", "surface"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = []          # (tag, attrs dict)
        self.inline_scripts = 0
        self._in_script_without_src = False
        self.nav_html = []
        self._in_nav = False
        self.current_links = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if tag == "script" and "src" not in a:
            self._in_script_without_src = True
        if tag == "nav" and a.get("id") == "site-nav":
            self._in_nav = True
        elif self._in_nav:
            attrs_no_current = sorted((k, v) for k, v in attrs if k != "aria-current")
            self.nav_html.append((tag, tuple(attrs_no_current)))
            if tag == "a" and a.get("aria-current") == "page":
                self.current_links.append(a.get("href"))

    def handle_endtag(self, tag):
        if tag == "script":
            self._in_script_without_src = False
        if tag == "nav":
            self._in_nav = False

    def handle_data(self, data):
        if self._in_script_without_src and data.strip():
            self.inline_scripts += 1
        if self._in_nav and data.strip():
            self.nav_html.append(("#text", data.strip()))


def parse(path):
    p = Page()
    p.feed(path.read_text(encoding="utf-8"))
    return p


def pages():
    return sorted(SITE.glob("*.html"))


class TestPages(unittest.TestCase):
    def test_every_page_is_listed(self):
        names = {p.name for p in pages()}
        self.assertEqual(names, set(CURRENT) | NO_MENU, "add new pages to CURRENT or NO_MENU")

    def test_csp_on_every_page(self):
        for path in pages():
            with self.subTest(page=path.name):
                metas = [a for t, a in parse(path).tags
                         if t == "meta" and a.get("http-equiv") == "Content-Security-Policy"]
                self.assertEqual(len(metas), 1)
                self.assertEqual(metas[0].get("content"), PAGE_CSP.get(path.name, CSP))

    def test_no_inline_script_or_style(self):
        for path in pages():
            with self.subTest(page=path.name):
                page = parse(path)
                self.assertEqual(page.inline_scripts, 0, "inline <script>")
                self.assertFalse([t for t, _ in page.tags if t == "style"], "<style> element")
                self.assertFalse([t for t, a in page.tags if "style" in a], "style= attribute")
                self.assertFalse([a for _, a in page.tags if any(k.startswith("on") for k in a)],
                                 "inline event handler")

    def test_assets_load_from_this_site_only(self):
        for path in pages():
            for tag, a in parse(path).tags:
                for attr in ("src", "srcset") + (("href",) if tag == "link" else ()):
                    if attr in a:
                        with self.subTest(page=path.name, tag=tag, value=a[attr]):
                            self.assertFalse(urlparse(a[attr]).netloc, "loads from another origin")

    def test_one_menu_everywhere(self):
        reference = None
        for name, current in CURRENT.items():
            with self.subTest(page=name):
                page = parse(SITE / name)
                self.assertTrue(page.nav_html, "missing <nav id=site-nav>")
                self.assertEqual(page.current_links, [current], "aria-current must mark this page")
                if reference is None:
                    reference = page.nav_html
                self.assertEqual(page.nav_html, reference, "menu differs from index.html")
                toggles = [a for t, a in page.tags if t == "button" and "nav-toggle" in a.get("class", "")]
                self.assertEqual(len(toggles), 1)
                self.assertIn("hidden", toggles[0])

    def test_copyright_in_every_footer(self):
        notice = "\u00a9 2026 Christopher Aaron Moore. All rights reserved."
        for path in pages():
            with self.subTest(page=path.name):
                text = path.read_text(encoding="utf-8")
                footer = text[text.find("<footer"):text.find("</footer>")]
                self.assertIn(notice, footer)

    def test_menu_breakpoint_matches(self):
        import re
        css = re.findall(r"@media \(max-width: (\d+)px\)", (SITE / "assets/css/site.css").read_text(encoding="utf-8"))
        js = re.findall(r"max-width: (\d+)px", (SITE / "assets/js/shell.js").read_text(encoding="utf-8"))
        self.assertEqual(len(js), 1)
        self.assertIn(js[0], css, "shell.js and site.css must fold the menu at the same width")

    def test_local_links_resolve(self):
        for path in pages():
            for tag, a in parse(path).tags:
                for attr in ("href", "src"):
                    value = a.get(attr)
                    if not value or value.startswith(("#", "mailto:")):
                        continue
                    url = urlparse(value)
                    if url.scheme or url.netloc:
                        continue
                    target = url.path
                    if path.name == "404.html":
                        self.assertTrue(target.startswith("/cyber-profile/"), value)
                        target = target[len("/cyber-profile/"):]
                    with self.subTest(page=path.name, link=value):
                        resolved = SITE / target
                        if target in ("", "./") or target.endswith("/"):
                            resolved = resolved / "index.html"
                        self.assertTrue(resolved.is_file(), f"{value} does not exist")

    def test_external_links_are_https(self):
        for path in pages():
            for tag, a in parse(path).tags:
                href = a.get("href", "")
                if tag == "a" and urlparse(href).scheme not in ("", "https"):
                    self.fail(f"{path.name}: {href} is not https")


class TestMusic(unittest.TestCase):
    def setUp(self):
        self.data = json.loads((SITE / "data" / "music.json").read_text(encoding="utf-8"))

    def test_format(self):
        self.assertEqual(set(self.data), {"format", "profile", "series", "songs"})
        self.assertEqual(self.data["format"], "cyber-profile.music/1")
        self.assertRegex(self.data["profile"], r"^https://suno\.com/@[A-Za-z0-9_-]+$")

    def albums(self):
        for series in self.data["series"]:
            self.assertLessEqual(set(series), {"title", "note", "theme", "banner", "albums"})
            if "theme" in series:
                theme = series["theme"]
                self.assertEqual(set(theme), {"accent", "accent2", "surface", "ink"})
                for colour in theme.values():
                    self.assertRegex(colour, r"^#[0-9a-fA-F]{6}$")
                for key in ("accent", "accent2", "ink"):
                    self.assertGreaterEqual(contrast(theme[key], theme["surface"]), 4.5, f"{key} on surface")
                self.assertGreaterEqual(contrast("#05060a", theme["accent"]), 4.5, "dark text on accent")
            if "banner" in series:
                banner = series["banner"]
                self.assertLessEqual({"src", "alt"}, set(banner))
                self.assertLessEqual(set(banner), {"src", "alt", "video"})
                self.assertTrue((SITE / banner["src"]).is_file())
                self.assertTrue(banner["alt"].strip())
                if "video" in banner:
                    self.assertRegex(banner["video"], r"^assets/music/[a-z0-9-]+\.mp4$")
                    video = SITE / banner["video"]
                    self.assertTrue(video.is_file(), banner["video"])
                    self.assertLess(video.stat().st_size, 4_000_000, "keep banner videos small")
                    css = (SITE / "assets/css/site.css").read_text(encoding="utf-8")
                    self.assertRegex(css, r"prefers-reduced-motion: reduce\)\s*\{\s*\.series__banner-video",
                                     "moving banners need a still version for reduced motion")
            self.assertTrue(series["title"].strip())
            yield from series["albums"]

    def all_songs(self):
        for album in self.albums():
            yield from album.get("songs", [])
        yield from self.data["songs"]

    def test_each_album(self):
        for album in self.albums():
            with self.subTest(album=album.get("title")):
                self.assertLessEqual(set(album), {"title", "place", "note", "cover", "url", "songs"})
                if "cover" in album:
                    self.assertEqual(set(album["cover"]), {"src", "alt"})
                    self.assertRegex(album["cover"]["src"], r"^assets/music/[a-z0-9-]+\.(jpg|png|webp)$")
                    self.assertTrue((SITE / album["cover"]["src"]).is_file(), album["cover"]["src"])
                    self.assertTrue(album["cover"]["alt"].strip(), "cover needs alt text")
                self.assertTrue({"title", "url"} <= set(album))
                self.assertTrue(album["title"].strip())
                self.assertRegex(album["url"], r"^https://suno\.com/[A-Za-z0-9@/_-]+$")

    def test_each_song(self):
        ids = set()
        for song in self.all_songs():
            with self.subTest(song=song.get("title")):
                self.assertLessEqual(set(song), {"title", "note", "url"})
                self.assertTrue({"title", "url"} <= set(song))
                self.assertTrue(song["title"].strip())
                self.assertRegex(song["url"], r"^https://suno\.com/song/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/?$")
                self.assertNotIn(song["url"], ids, "duplicate song")
                ids.add(song["url"])

    def test_only_music_page_frames_suno(self):
        for path in sorted((SITE / "assets" / "js").glob("*.js")):
            if path.name != "music.js":
                with self.subTest(script=path.name):
                    self.assertNotIn("iframe", path.read_text(encoding="utf-8"))


def latest_version():
    m = re.search(r"^## \[(\d+\.\d+\.\d+)\]", (ROOT / "CHANGELOG.md").read_text(encoding="utf-8"), re.M)
    return m.group(1)


class TestCacheBusting(unittest.TestCase):
    """Browsers and GitHub Pages cache scripts and styles. Every reference carries
    ?v=<latest CHANGELOG version> so a release never pairs a new page with an old script."""

    def test_pages_reference_current_version(self):
        version = latest_version()
        for path in pages():
            for tag, a in parse(path).tags:
                ref = a.get("src") if tag == "script" else a.get("href") if tag == "link" and a.get("rel") == "stylesheet" else None
                if ref:
                    with self.subTest(page=path.name, ref=ref):
                        self.assertTrue(ref.endswith(f"?v={version}"), f"expected ?v={version}")

    def test_imports_reference_current_version(self):
        version = latest_version()
        for path in sorted((SITE / "assets" / "js").glob("*.js")):
            for spec in re.findall(r'(?:from|import)\s+"(\./[^"]+)"', path.read_text(encoding="utf-8")):
                with self.subTest(script=path.name, spec=spec):
                    self.assertTrue(spec.endswith(f"?v={version}"), f"expected ?v={version}")


class TestScripts(unittest.TestCase):
    def test_no_innerhtml_or_eval(self):
        for path in sorted((SITE / "assets" / "js").glob("*.js")):
            text = path.read_text(encoding="utf-8")
            with self.subTest(script=path.name):
                for bad in ("innerHTML", "outerHTML", "insertAdjacentHTML", "eval(", "new Function"):
                    self.assertNotIn(bad, text)


def luminance(hex_colour):
    def channel(c):
        c = c / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (int(hex_colour[i:i + 2], 16) for i in (1, 3, 5))
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)


def contrast(a, b):
    hi, lo = sorted((luminance(a), luminance(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


class TestProjects(unittest.TestCase):
    def setUp(self):
        self.data = json.loads((SITE / "data" / "projects.json").read_text(encoding="utf-8"))

    def test_format(self):
        self.assertEqual(self.data["format"], "cyber-profile.projects/1")
        self.assertEqual(set(self.data), {"format", "projects"})

    def test_each_project(self):
        ids = set()
        for p in self.data["projects"]:
            with self.subTest(project=p.get("id")):
                self.assertLessEqual(PROJECT_KEYS, set(p), "missing keys")
                self.assertLessEqual(set(p), PROJECT_KEYS | OPTIONAL_PROJECT_KEYS, "unknown keys")
                self.assertRegex(p["id"], r"^[a-z0-9][a-z0-9-]*$")
                self.assertNotIn(p["id"], ids, "duplicate id")
                ids.add(p["id"])
                for key in ("name", "tagline", "mission", "language") + (("version",) if "version" in p else ()):
                    self.assertIsInstance(p[key], str)
                    self.assertTrue(p[key].strip(), f"{key} is empty")
                self.assertLessEqual(len(p["mission"]), 220, "mission is too long for a card")
                self.assertIn(p["category"], CATEGORIES)
                self.assertIsInstance(p["featured"], bool)
                self.assertEqual(set(p["image"]), {"src", "alt"})
                self.assertRegex(p["image"]["src"], r"^assets/projects/[a-z0-9-]+\.(jpg|png|webp|svg)$")
                self.assertTrue((SITE / p["image"]["src"]).is_file(), p["image"]["src"])
                self.assertTrue(p["image"]["alt"].strip(), "image needs alt text")
                self.assertEqual(set(p["theme"]), THEME_KEYS)
                for colour in p["theme"].values():
                    self.assertRegex(colour, r"^#[0-9a-fA-F]{6}$")
                self.assertTrue(p["links"], "needs at least one link")
                kinds = [link["kind"] for link in p["links"]]
                self.assertIn("github", kinds)
                self.assertEqual(len(kinds), len(set(kinds)), "duplicate link kind")
                for link in p["links"]:
                    self.assertEqual(set(link), {"kind", "url"})
                    self.assertIn(link["kind"], LINK_KINDS)
                    self.assertTrue(re.match(r"^https://[^\s]+$", link["url"]), link["url"])

    def test_theme_contrast(self):
        # WCAG AA (4.5:1) for accent text on the card and dark button text on the accent.
        for p in self.data["projects"]:
            theme = p["theme"]
            with self.subTest(project=p["id"]):
                self.assertGreaterEqual(contrast(theme["accent"], theme["surface"]), 4.5, "accent on surface")
                self.assertGreaterEqual(contrast(theme["accent2"], theme["surface"]), 4.5, "accent2 on surface")
                self.assertGreaterEqual(contrast("#05060a", theme["accent"]), 4.5, "button text on accent")
                self.assertGreaterEqual(contrast("#05060a", theme["accent2"]), 4.5, "button hover text")

    def test_three_featured(self):
        self.assertEqual(sum(p["featured"] for p in self.data["projects"]), 3)


if __name__ == "__main__":
    unittest.main()
