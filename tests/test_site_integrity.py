"""Static publication checks; not browser, accessibility or performance tests."""
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import unittest
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.elements = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attributes):
        self.elements.append((tag, dict(attributes)))


class SiteIntegrityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages = {name: Page(ROOT / name) for name in ("index.html", "ar/index.html")}
        cls.release = json.loads((ROOT / "RELEASE.json").read_text(encoding="utf-8"))

    def test_language_and_direction_are_explicit(self):
        for name, language, direction in (("index.html", "en", "ltr"),
                                          ("ar/index.html", "ar-EG", "rtl")):
            with self.subTest(page=name):
                html = next(attrs for tag, attrs in self.pages[name].elements if tag == "html")
                self.assertEqual(html.get("lang"), language)
                self.assertEqual(html.get("dir", "ltr"), direction)

    def test_ids_are_unique_and_local_anchor_targets_exist(self):
        for name, page in self.pages.items():
            ids = [attrs["id"] for _, attrs in page.elements if "id" in attrs]
            with self.subTest(page=name):
                self.assertEqual(len(ids), len(set(ids)), "Duplicate HTML id")
                for tag, attrs in page.elements:
                    href = attrs.get("href", "")
                    if tag == "a" and href.startswith("#") and len(href) > 1:
                        self.assertIn(unquote(href[1:]), ids, href)

    def test_local_link_and_media_targets_exist(self):
        for name, page in self.pages.items():
            for tag, attrs in page.elements:
                references = [attrs[key] for key in ("href", "src", "poster") if attrs.get(key)]
                if attrs.get("srcset"):
                    references.extend(item.strip().split()[0] for item in attrs["srcset"].split(","))
                for reference in references:
                    url = urlsplit(reference)
                    if url.scheme or url.netloc or not url.path:
                        continue
                    with self.subTest(page=name, tag=tag, reference=reference):
                        target = ((ROOT / name).parent / unquote(url.path)).resolve()
                        self.assertTrue(target.is_relative_to(ROOT), "Local URL escapes site root")
                        self.assertTrue(target.exists(), "Missing local resource")

    def test_images_have_alternative_text(self):
        for name, page in self.pages.items():
            for tag, attrs in page.elements:
                if tag == "img":
                    with self.subTest(page=name, image=attrs.get("src")):
                        self.assertIn("alt", attrs)

    def test_release_hashes_match_retained_files(self):
        for name, expected in self.release["sha256"].items():
            with self.subTest(file=name):
                data = (ROOT / name).read_bytes()
                actual = hashlib.sha256(data).hexdigest()
                # Windows Git checkouts may expand stored LF text to CRLF.
                if actual != expected and b"\x00" not in data:
                    actual = hashlib.sha256(data.replace(b"\r\n", b"\n")).hexdigest()
                self.assertEqual(actual, expected)

    def test_release_inventory_matches_retained_files(self):
        files = {path.relative_to(ROOT).as_posix() for path in ROOT.rglob("*")
                 if path.is_file() and ".git" not in path.relative_to(ROOT).parts
                 and "__pycache__" not in path.relative_to(ROOT).parts}
        self.assertEqual(files, set(self.release["sha256"]) | {"RELEASE.json"})
        self.assertEqual(len(files), self.release["file_count_including_this_record"])


if __name__ == "__main__":
    unittest.main()
