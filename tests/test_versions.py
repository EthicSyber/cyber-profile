"""Checks for tools/update_versions.py, run offline with fake responses."""

import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))
import update_versions as uv  # noqa: E402


def project(*kinds, version="1.0.0"):
    urls = {
        "github": "https://github.com/EthicSyber/demo",
        "pypi": "https://pypi.org/project/demo/",
        "crates": "https://crates.io/crates/demo",
        "website": "https://ethicsyber.github.io/demo/",
    }
    p = {"id": "demo", "links": [{"kind": k, "url": urls[k]} for k in kinds]}
    if version:
        p["version"] = version
    return p


def responder(table):
    def get(url):
        for key, value in table.items():
            if key in url:
                if isinstance(value, Exception):
                    raise value
                return value
        raise OSError("offline")
    return get


class TestChangelog(unittest.TestCase):
    def test_first_release_heading(self):
        text = "# Changelog\n\n## [Unreleased]\n\n## [0.7.8] - 2026-12-23\n\n## [0.7.7]\n"
        self.assertEqual(uv.from_changelog(text), "0.7.8")

    def test_short_heading_style(self):
        self.assertEqual(uv.from_changelog("## 0.2, CPU exceptions (2026-12-20)"), "0.2")

    def test_v_prefix(self):
        self.assertEqual(uv.from_changelog("## v1.19.42"), "1.19.42")

    def test_skips_unreleased_version(self):
        self.assertEqual(uv.from_changelog("## 0.36.1 (unreleased)\n## 0.36.0 (2026-12-24)"), "0.36.0")

    def test_none(self):
        self.assertIsNone(uv.from_changelog("# Changelog\n\n## Unreleased\n"))


class TestLookup(unittest.TestCase):
    def test_pypi_first(self):
        get = responder({"pypi.org": json.dumps({"info": {"version": "2.0.0"}}),
                         "CHANGELOG": "## 9.9.9"})
        self.assertEqual(uv.lookup(project("github", "pypi"), get), ("2.0.0", "PyPI"))

    def test_crates(self):
        get = responder({"crates.io": json.dumps({"crate": {"max_stable_version": "0.3.1"}})})
        self.assertEqual(uv.lookup(project("github", "crates"), get), ("0.3.1", "crates.io"))

    def test_falls_back_to_changelog(self):
        get = responder({"pypi.org": OSError("down"), "CHANGELOG": "## [1.2.3]"})
        self.assertEqual(uv.lookup(project("github", "pypi"), get), ("1.2.3", "CHANGELOG.md"))

    def test_rejects_odd_values(self):
        get = responder({"pypi.org": json.dumps({"info": {"version": "<b>1</b>"}})})
        version, _ = uv.lookup(project("github", "pypi"), get)
        self.assertIsNone(version)


class TestMain(unittest.TestCase):
    def run_main(self, projects, get):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "projects.json"
            path.write_text(json.dumps({"format": "x", "projects": projects}), encoding="utf-8")
            self.assertEqual(uv.main(get, path), 0)
            return json.loads(path.read_text(encoding="utf-8"))["projects"]

    def test_failed_lookup_keeps_last_version(self):
        out = self.run_main([project("github", "pypi", version="0.4.0")], responder({}))
        self.assertEqual(out[0]["version"], "0.4.0")

    def test_no_version_stays_absent(self):
        out = self.run_main([project("github", "website", version=None)], responder({}))
        self.assertNotIn("version", out[0])

    def test_updates_version(self):
        get = responder({"pypi.org": json.dumps({"info": {"version": "0.5.0"}})})
        out = self.run_main([project("github", "pypi", version="0.4.0")], get)
        self.assertEqual(out[0]["version"], "0.5.0")


if __name__ == "__main__":
    unittest.main()
