"""Check that every quote in data/ really appears on the page it cites.

The papers are not in this repository. Download them yourself (see README)
and save each one as <papers folder>/<paper id>.pdf, or .html for a paper
read as a web page. Web pages have no page numbers, so their page is null.

Usage: python scripts/check_quotes.py [papers folder]
"""

import html
import json
import re
import sys
import unicodedata
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"


def normalise(text):
    """Reduce text to letters, digits and the signs that change a number's meaning.

    PDF text has line-break hyphens, ligatures and odd quote marks, so these
    are removed from both sides. Decimal points, minus signs and comparison
    signs stay, because losing them would let a wrong result pass.
    """
    text = unicodedata.normalize("NFKC", text).lower()
    text = re.sub(r"[‐-―−]", "-", text)
    text = re.sub(r"(?<![\w)])-(?=\d)", "~", text)   # minus sign, not a hyphen
    text = re.sub(r"(?<=\d)\.(?=\d)", "_", text)     # decimal point
    return re.sub(r"[^a-z0-9~_<>=≤≥≠±]", "", text)


def restore_signs(text):
    """Undo a font quirk in some PDFs, which store "=" as "¼" and "<" as ","."""
    return re.sub(r"(?<=\s),\s?(?=\d)", "<", text.replace("¼", "="))


def read_source(folder, paper_id):
    """Return the normalised pages of a paper, or None if there is no file."""
    pdf = folder / f"{paper_id}.pdf"
    page = folder / f"{paper_id}.html"
    if pdf.exists():
        return [normalise(restore_signs(p.extract_text())) for p in PdfReader(pdf).pages]
    if page.exists():
        text = page.read_text(encoding="utf-8", errors="ignore")
        return [normalise(html.unescape(re.sub(r"<[^>]+>", "", text)))]
    return None


def contains(text, quote):
    """Find a quote, but not if it cuts a number out of a longer one."""
    before = r"(?<![0-9_~])" if quote[0].isdigit() else ""
    after = r"(?![0-9_])" if quote[-1].isdigit() else ""
    return re.search(before + re.escape(quote) + after, text) is not None


def get_facts(source):
    """Yield (name, fact) for every list of quoted facts in a data file."""
    for part, value in source.items():
        if isinstance(value, list):
            for fact in value:
                yield f"{part} / {fact['label']}", fact


def check_source(source, pages):
    """Return a list of problems; an empty list means every quote was found."""
    problems = []
    for name, fact in get_facts(source):
        quote = normalise(fact["quote"])
        if not quote:
            problems.append(f"{name}: quote is empty")
            continue
        found = [n for n, text in enumerate(pages, start=1) if contains(text, quote)]
        if not found:
            problems.append(f"{name}: quote not found")
        elif fact["page"] is not None and fact["page"] not in found:
            problems.append(f"{name}: cites page {fact['page']}, found on {found}")
    return problems


def main():
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "papers"
    failed = False
    for path in sorted(DATA.rglob("*.json")):
        source = json.loads(path.read_text(encoding="utf-8"))
        if "citation" not in source:   # not a paper, so it has no quotes
            continue
        pages = read_source(folder, source["id"])
        if pages is None:
            print(f"MISSING  {source['id']}: no file in {folder}")
            failed = True
            continue
        problems = check_source(source, pages)
        total = len(list(get_facts(source)))
        print(f"{'FAIL' if problems else 'OK':<8} {source['id']}: "
              f"{total - len(problems)}/{total} quotes verified")
        for problem in problems:
            print(f"         {problem}")
        failed = failed or bool(problems)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
