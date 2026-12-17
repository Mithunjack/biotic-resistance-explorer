import differencesJson from "../data/differences.json";
import fernandes from "../data/papers/fernandes2013.json";
import gu from "../data/papers/gu2014.json";
import leprieur from "../data/papers/leprieur2008.json";
import referencesJson from "../data/references.json";
import ruleJson from "../data/scoring_rule.json";
import studyMapJson from "../data/study_map.json";
import type { Citation, Difference, Fact, Paper, ScoringRule, StudyPoint } from "./types";

// TypeScript cannot check values inside JSON files. tests/test_data.py does, before every publish.
export const papers = [leprieur, gu, fernandes] as Paper[];
export const scoringRule = ruleJson as ScoringRule;
export const differences = differencesJson as Difference[];
/** Works cited besides the papers that are quoted. */
export const otherReferences = referencesJson;
export const studyPoints = studyMapJson as StudyPoint[];

/** A fact together with the paper it came from. */
export interface SourcedFact {
  ref: string;
  fact: Fact;
  sourceName: string;
  citation: Citation;
}

const index = new Map<string, SourcedFact>();

function addFacts(id: string, group: string, facts: Fact[], sourceName: string, citation: Citation) {
  for (const fact of facts) {
    const ref = `${id}/${group}/${fact.label}`;
    index.set(ref, { ref, fact, sourceName, citation });
  }
}

for (const paper of papers) {
  for (const group of ["hypothesis", "operationalization", "context", "evidence", "caveats"] as const) {
    addFacts(paper.id, group, paper[group], paper.overview.short_name, paper.citation);
  }
}
addFacts(scoringRule.id, "rules", scoringRule.rules, "Jeschke 2012", scoringRule.citation);

export function findFact(ref: string): SourcedFact | undefined {
  return index.get(ref);
}

export function getFact(ref: string): SourcedFact {
  const found = index.get(ref);
  if (!found) throw new Error(`Unknown fact: ${ref}`);
  return found;
}

/** Link to the source, as close to the passage as the publisher's site allows. */
export function sourceLink({ fact, citation }: SourcedFact): string {
  if (citation.link_kind === "pdf" && fact.page !== null) {
    return `${citation.link}#page=${fact.page}`;
  }
  if (citation.link_kind === "web") {
    const passage = encodeURIComponent(fact.quote).replace(/-/g, "%2D");
    return `${citation.link}#:~:text=${passage}`;
  }
  return citation.link;
}

/** "Page 6, Results and Figure 4" */
export function describeLocation(fact: Fact): string {
  return fact.page === null ? fact.location : `Page ${fact.page}, ${fact.location}`;
}
