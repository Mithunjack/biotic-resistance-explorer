import { papers, scoringRule } from "./data";
import { h } from "./dom";
import { factLink } from "./source-panel";
import { verdictTag } from "./verdict-tag";

export function verdicts(): HTMLElement {
  return h("section", { id: "verdicts" },
    h("h2", {}, "How the verdicts were decided"),
    h("p", { class: "lead" },
      "The verdicts follow the published rule of the experts behind the Hi Knowledge network. Their labels \"questioned\" and \"undecided\" appear here as \"contradicts\" and \"neutral\"."),
    h("div", { class: "columns verdict-columns" }, ...papers.map((paper) =>
      h("article", {},
        h("h3", {}, paper.overview.short_name),
        verdictTag(paper.verdict.ours),
        h("p", {}, paper.verdict.reason),
        h("p", { class: "meta" }, `Hi Knowledge experts: ${paper.verdict.hi_knowledge}`)))),
    h("details", { class: "rule" },
      h("summary", {}, "Read the experts' rule"),
      h("div", { class: "rule-list" },
        ...scoringRule.rules.map((fact) => factLink(`${scoringRule.id}/rules/${fact.label}`)))));
}

export function references(): HTMLElement {
  const network = "https://v2020.hi-knowledge.org/invasion-biology/";
  return h("section", { id: "references" },
    h("h2", {}, "References"),
    h("ul", { class: "references" },
      ...[...papers, scoringRule].map(({ citation }) =>
        h("li", {},
          `${citation.authors} (${citation.year}). ${citation.title}. ${citation.journal}. `,
          h("a", { href: `https://doi.org/${citation.doi}` }, `doi:${citation.doi}`),
          ` (${citation.licence})`)),
      h("li", {}, "Hypothesis and expert labels: ", h("a", { href: network }, "Hi Knowledge, Invasion biology hypothesis network"))));
}
