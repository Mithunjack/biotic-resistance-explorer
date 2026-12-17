"""Check that the quote checker catches wrong quotes. Needs no papers.

Usage: python -m unittest discover tests
"""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

from check_quotes import check_source, normalise, restore_signs  # noqa: E402


class Normalise(unittest.TestCase):
    def test_ignores_line_breaks_ligatures_and_quote_marks(self):
        self.assertEqual(normalise("the ﬁrst non-\nnative"), normalise("the first non-native"))
        self.assertEqual(normalise("Earth’s"), normalise("Earth's"))

    def test_keeps_minus_signs_and_decimal_points(self):
        self.assertNotEqual(normalise("rs = -0.034"), normalise("rs = 0.034"))
        self.assertNotEqual(normalise("0.34"), normalise("0.034"))

    def test_keeps_comparison_signs(self):
        for other in ("P > 0.001", "P = 0.001", "P 0.001"):
            self.assertNotEqual(normalise("P < 0.001"), normalise(other))


class CheckSource(unittest.TestCase):
    def check(self, quote, page):
        pages = [normalise("first page"), normalise("second page")]
        return check_source({"evidence": [{"label": "x", "quote": quote, "page": page}]}, pages)

    def test_accepts_a_correct_quote(self):
        self.assertEqual(self.check("second page", 2), [])

    def test_rejects_wrong_page_missing_and_empty_quotes(self):
        for quote, page in (("second page", 1), ("third page", 1), ("", 1)):
            self.assertEqual(len(self.check(quote, page)), 1)

    def test_rejects_a_number_cut_out_of_a_longer_one(self):
        pages = [normalise("R2 = 10.345")]
        for quote in ("0.345", "10.34", "345"):
            source = {"evidence": [{"label": "x", "quote": quote, "page": 1}]}
            self.assertEqual(len(check_source(source, pages)), 1, quote)


class RestoreSigns(unittest.TestCase):
    def test_restores_signs_but_leaves_normal_commas(self):
        self.assertEqual(restore_signs("0.550* ,0.0001 (n ¼ 597)"), "0.550* <0.0001 (n = 597)")
        self.assertEqual(restore_signs("59, 51 and 1,055"), "59, 51 and 1,055")


if __name__ == "__main__":
    unittest.main()
