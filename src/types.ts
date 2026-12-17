/** One statement about a paper, always tied to the passage it came from. */
export interface Fact {
  label: string;
  text: string;
  quote: string;
  /** Page of the PDF, counted from 1. Null for papers read as a web page. */
  page: number | null;
  /** Section, figure or table. */
  location: string;
}

export interface Citation {
  authors: string;
  year: number;
  title: string;
  journal: string;
  doi: string;
  licence: string;
  link: string;
  /** "pdf" can open on a page, "web" can jump to a passage, "doi" can do neither. */
  link_kind: "pdf" | "web" | "doi";
}

export type Part = "hypothesis" | "operationalization" | "context" | "evidence";
export type Verdict = "supports" | "contradicts" | "neutral";
export type PaperId = "leprieur2008" | "gu2014" | "fernandes2013";

export interface Paper extends Record<Part, Fact[]> {
  id: PaperId;
  citation: Citation;
  overview: {
    short_name: string;
    setting: string;
    /** Decides which icon stands for the species. */
    organism: "fish" | "plant";
    plain: string;
    answer: string;
    diagram: {
      left: string;
      right: string;
      arrow: "tested" | "unresolved";
      note: string;
    };
  };
  caveats: Fact[];
  verdict: {
    ours: Verdict;
    reason: string;
    /** Label given by the Hi Knowledge experts. */
    hi_knowledge: "Supported" | "Undecided" | "Questioned";
  };
}

export interface ScoringRule {
  id: string;
  citation: Citation;
  rules: Fact[];
}

export type DifferenceKind = "meaning" | "measurement" | "context";

export interface Difference {
  id: string;
  kind: DifferenceKind;
  title: string;
  values: Record<PaperId, string>;
  why: string;
  /** References such as "gu2014/context/Study type". */
  facts: string[];
}

/** Where one result sits on the grid of invasion stage and area. */
export interface StudyPoint {
  paper: PaperId;
  name: string;
  stage: "settling" | "settled";
  scale: "patch" | "site" | "basin";
  facts: string[];
}
