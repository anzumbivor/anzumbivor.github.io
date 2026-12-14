"""Check the portfolio before merging. Uses only Python's standard library."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import csv
import re

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links = []
        self.scripts = []
        self.ids = set()
        self.headings = 0
        self.path = path
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            assert attrs["id"] not in self.ids, (self.path, attrs["id"])
            self.ids.add(attrs["id"])
        if tag == "img":
            assert "alt" in attrs, (self.path, attrs)
        if tag == "h1":
            self.headings += 1
        if tag == "script" and attrs.get("src"):
            self.scripts.append(Path(attrs["src"]).name)
        for key in ("href", "src"):
            if attrs.get(key):
                self.links.append(attrs[key])
        if attrs.get("id") == "traffic-source":
            self.data = attrs["href"]


def check():
    pages = {p.name: Page(p) for p in ROOT.glob("*.html") if not p.name.startswith("google")}
    for name, page in pages.items():
        assert page.headings == 1, name
        for script in ("portfolio.js", "visits.js", "publications.js"):
            if script in page.scripts:
                assert page.scripts.index("settings.js") < page.scripts.index(script), (name, script)
        for link in page.links:
            dest = urlsplit(link)
            if dest.scheme or dest.netloc:
                continue
            path = unquote(dest.path) or name
            assert (ROOT / path).is_file(), (name, link)
            if path in pages and dest.fragment:
                assert unquote(dest.fragment) in pages[path].ids, (name, link)
    for style in (ROOT / "assets/css").glob("*.css"):
        for url in re.findall(r"url\(([^)]+)\)", style.read_text()):
            assert (style.parent / url.strip("'\"")).is_file(), (style, url)
    data = ROOT / pages["municipal.html"].data
    with data.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        required = {"year", "weekday", "month_start", "time_period", "quadrant", "hour", "incident_info"}
        assert required.issubset(reader.fieldnames), data
        years = Counter(row["year"] for row in reader)
        assert years and all(y.isdigit() for y in years), data
    print(f"Checked {len(pages)} pages, {sum(len(p.links) for p in pages.values())} references and "
          f"{sum(years.values()):,} incident records. External URLs skipped.")


if __name__ == "__main__":
    check()
