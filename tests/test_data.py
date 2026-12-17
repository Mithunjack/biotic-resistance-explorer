"""Check the data files the application is built from.

Usage: python -m unittest discover tests
"""

import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from reanalysis import spearman_interval  # noqa: E402

PAPERS = [json.loads(p.read_text(encoding="utf-8")) for p in (ROOT / "data" / "papers").glob("*.json")]
PARTS = ("hypothesis", "operationalization", "context", "evidence", "caveats")


def load(name):
    return json.loads((ROOT / "data" / name).read_text(encoding="utf-8"))


CHARTS = load("charts.json")
DIFFERENCES = load("differences.json")
STUDY_MAP = load("study_map.json")
RULE = load("scoring_rule.json")
FACTS = {f"{p['id']}/{part}/{fact['label']}": fact for p in PAPERS for part in PARTS for fact in p[part]}
SOURCED = set(FACTS) | {f"{RULE['id']}/rules/{fact['label']}" for fact in RULE["rules"]}


class Data(unittest.TestCase):
    """The application trusts these files, so every value it relies on is checked here."""

    def test_papers_use_known_values(self):
        for paper in PAPERS:
            with self.subTest(paper["id"]):
                self.assertIn(paper["verdict"]["ours"], ("supports", "contradicts", "neutral"))
                self.assertIn(paper["verdict"]["hi_knowledge"], ("Supported", "Questioned", "Undecided"))
                self.assertIn(paper["overview"]["diagram"]["arrow"], ("tested", "unresolved"))
                self.assertIn(paper["overview"]["organism"], ("fish", "plant"))
        for source in [*PAPERS, RULE]:
            self.assertIn(source["citation"]["link_kind"], ("pdf", "web", "doi"))

    def test_facts_are_complete(self):
        for fact in [*FACTS.values(), *RULE["rules"]]:
            with self.subTest(fact["label"]):
                self.assertEqual(set(fact), {"label", "text", "quote", "page", "location"})
                self.assertTrue(all(fact[key] for key in ("label", "text", "quote", "location")))

    def test_only_web_pages_lack_page_numbers(self):
        for source in [*PAPERS, RULE]:
            facts = source.get("rules") or [fact for part in PARTS for fact in source[part]]
            for fact in facts:
                self.assertEqual(fact["page"] is None, source["citation"]["link_kind"] == "web", fact["label"])

    def test_every_part_has_facts_with_unique_labels(self):
        self.assertEqual(len(PAPERS), 3)
        for paper in PAPERS:
            for part in PARTS:
                labels = [fact["label"] for fact in paper[part]]
                self.assertTrue(labels, f"{paper['id']} has no {part}")
                self.assertEqual(len(labels), len(set(labels)))

    def test_differences_are_complete_and_sourced(self):
        for difference in DIFFERENCES:
            with self.subTest(difference["id"]):
                self.assertIn(difference["kind"], ("meaning", "measurement", "context"))
                self.assertEqual(set(difference["values"]), {p["id"] for p in PAPERS})
                self.assertTrue(difference["facts"])
                self.assertLessEqual(set(difference["facts"]), SOURCED)

    def test_study_map_is_complete_and_sourced(self):
        self.assertEqual({point["paper"] for point in STUDY_MAP}, {p["id"] for p in PAPERS})
        for point in STUDY_MAP:
            with self.subTest(point["name"]):
                self.assertIn(point["stage"], ("settling", "settled"))
                self.assertIn(point["scale"], ("patch", "site", "basin"))
                self.assertTrue(point["facts"])
                self.assertLessEqual(set(point["facts"]), set(FACTS))


class Charts(unittest.TestCase):
    """Chart numbers must match the quotes they cite, each in its own place."""

    def cited(self, paper):
        return " ".join(FACTS[ref]["quote"] for ref in CHARTS[paper]["facts"])

    def test_leprieur(self):
        chart, quote = CHARTS["leprieur2008"], self.cited("leprieur2008")
        in_paper = {"Wealth (GDP)": "Gross domestic product", "Urban area": "Percentage of urban area",
                    "Population density": "Population density"}
        self.assertIn(f"Number of native species {chart['native']:.3f}", quote)
        self.assertEqual({row["name"] for row in chart["human"]}, set(in_paper))
        for row in chart["human"]:
            self.assertIn(f"{in_paper[row['name']]} {row['value']:.3f}", quote)

    def test_leprieur_interval_matches_the_calculation(self):
        chart = CHARTS["leprieur2008"]
        self.assertIn(f"subsample of {chart['basins']} basins", FACTS["leprieur2008/context/Sample used in the test"]["quote"])
        calculated = spearman_interval(chart["native"], chart["basins"])
        self.assertEqual(chart["interval"], [round(limit, 2) for limit in calculated])

    def test_gu(self):
        growth = CHARTS["gu2014"]["growth"]
        self.assertEqual([row["species"] for row in growth], [1, 2, 3, 4, 5])
        values = [f"{row['mean']:.2f} ± {row['sd']:.2f}" for row in growth]
        self.assertEqual(", ".join(values[:-1]) + " and " + values[-1], self.cited("gu2014"))

    def test_fernandes(self):
        chart, quote = CHARTS["fernandes2013"], self.cited("fernandes2013")
        others = chart["others"]
        self.assertEqual(chart["dominated"], [0] * 7 + [2])
        self.assertIn("No native species were found in seven, out of the eight", quote)
        self.assertIn("one dominated site where two native species", quote)
        self.assertIn(f"varied between {others['lowest']} and {others['highest']} taxa", quote)
        self.assertIn(f"In total {len(chart['dominated']) + others['patches']} patches", FACTS["fernandes2013/context/Sample"]["quote"])


if __name__ == "__main__":
    unittest.main()
