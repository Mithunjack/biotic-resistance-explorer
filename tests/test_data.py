"""Tests that need no papers, so they can run on GitHub.

Usage: python -m unittest discover tests
"""

import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from check_quotes import check_source, normalise  # noqa: E402

PAPERS = [json.loads(p.read_text(encoding="utf-8")) for p in (ROOT / "data" / "papers").glob("*.json")]
PARTS = ("hypothesis", "operationalization", "context", "evidence", "caveats")


class Normalise(unittest.TestCase):
    def test_ignores_line_breaks_ligatures_and_quote_marks(self):
        self.assertEqual(normalise("the ﬁrst non-\nnative"), normalise("the first non-native"))
        self.assertEqual(normalise("Earth’s"), normalise("Earth's"))

    def test_keeps_minus_signs_and_decimal_points(self):
        self.assertNotEqual(normalise("rs = -0.034"), normalise("rs = 0.034"))
        self.assertNotEqual(normalise("0.34"), normalise("0.034"))


class CheckSource(unittest.TestCase):
    def check(self, quote, page):
        pages = [normalise("first page"), normalise("second page")]
        return check_source({"evidence": [{"label": "x", "quote": quote, "page": page}]}, pages)

    def test_accepts_a_correct_quote(self):
        self.assertEqual(self.check("second page", 2), [])

    def test_rejects_wrong_page_missing_and_empty_quotes(self):
        for quote, page in (("second page", 1), ("third page", 1), ("", 1)):
            self.assertEqual(len(self.check(quote, page)), 1)


class Data(unittest.TestCase):
    def test_every_part_has_facts_with_unique_labels(self):
        self.assertEqual(len(PAPERS), 3)
        for paper in PAPERS:
            for part in PARTS:
                labels = [fact["label"] for fact in paper[part]]
                self.assertTrue(labels, f"{paper['id']} has no {part}")
                self.assertEqual(len(labels), len(set(labels)))

    def test_differences_point_to_existing_facts(self):
        known = {f"{p['id']}/{part}/{fact['label']}" for p in PAPERS for part in PARTS for fact in p[part]}
        for difference in json.loads((ROOT / "data" / "differences.json").read_text(encoding="utf-8")):
            self.assertEqual(set(difference["values"]), {p["id"] for p in PAPERS})
            for ref in difference["facts"]:
                self.assertIn(ref, known)

    def test_chart_numbers_appear_in_the_quotes_they_cite(self):
        quotes = {f"{p['id']}/evidence/{fact['label']}": fact["quote"] for p in PAPERS for fact in p["evidence"]}
        charts = json.loads((ROOT / "data" / "charts.json").read_text(encoding="utf-8"))

        def cited(paper):
            return " ".join(quotes[ref] for ref in charts[paper]["facts"])

        leprieur = [charts["leprieur2008"]["native"]] + [h["value"] for h in charts["leprieur2008"]["human"]]
        for value in leprieur:
            self.assertIn(f"{value:.3f}", cited("leprieur2008"))
        for row in charts["gu2014"]["growth"]:
            self.assertIn(f"{row['mean']:.2f} ± {row['sd']:.2f}", cited("gu2014"))
        self.assertEqual(charts["fernandes2013"]["dominated"], [0] * 7 + [2])


if __name__ == "__main__":
    unittest.main()
