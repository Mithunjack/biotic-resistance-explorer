import { otherReferences, papers, scoringRule } from "./data";
import { h } from "./dom";
import { factLink } from "./source-panel";
import { verdictTag } from "./verdict-tag";

export function verdicts(): HTMLElement {
  return h("section", { id: "verdicts" },
    h("h2", {}, "How the verdicts were decided"),
    h("p", { class: "lead" },
      "The verdicts are based on the published rule of Jeschke et al. (2012), who are among the experts behind the Hi Knowledge network. The network's labels \"questioned\" and \"undecided\" appear here as \"contradicts\" and \"neutral\". Fernandes needs an extra step, explained below."),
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
  return h("section", { id: "references" },
    h("h2", {}, "References"),
    h("ul", { class: "references" },
      ...[...papers, scoringRule].map(({ citation }) =>
        h("li", {},
          `${citation.authors} (${citation.year}). ${citation.title}. ${citation.journal}. `,
          h("a", { href: `https://doi.org/${citation.doi}` }, `doi:${citation.doi}`),
          ` (${citation.licence})`)),
      ...otherReferences.map(({ text, link }) =>
        h("li", {}, `${text}. `, h("a", { href: link }, link.replace("https://doi.org/", "doi:"))))));
}
