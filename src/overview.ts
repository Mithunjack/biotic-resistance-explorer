import { chartInfo } from "./charts";
import { papers } from "./data";
import { h, svg } from "./dom";
import { fishIcon, plantIcon } from "./fish";
import { factLink } from "./source-panel";
import type { Paper, Verdict } from "./types";

const verdictText: Record<Verdict, string> = {
  supports: "Supports",
  contradicts: "Contradicts",
  neutral: "Neutral",
};
const verdictMark: Record<Verdict, string> = {
  supports: "M3.5 8.5 L6.5 11.5 L12.5 4.5",
  contradicts: "M4 4 L12 12 M12 4 L4 12",
  neutral: "M3.5 6 H12.5 M3.5 10 H12.5",
};

export function verdictTag(verdict: Verdict): HTMLElement {
  return h("span", { class: "verdict" },
    svg("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, svg("path", { d: verdictMark[verdict] })),
    verdictText[verdict]);
}

function arrow(kind: "tested" | "unresolved"): SVGElement {
  const unresolved = kind === "unresolved";
  return svg("svg", {
    viewBox: "0 0 48 20", class: "arrow", role: "img",
    "aria-label": unresolved ? "may affect, or be affected by" : "is tested as affecting",
  },
    svg("path", { d: "M3 10 H45" }),
    svg("path", { d: "M37 3 L45 10 L37 17" }),
    unresolved ? svg("path", { d: "M11 3 L3 10 L11 17" }) : null);
}

/** Three links under the river: the answers at a glance. */
export function answers(): HTMLElement {
  return h("div", { class: "answers" }, ...papers.map((paper) =>
    h("a", { href: `#${paper.id}` },
      verdictTag(paper.verdict.ours),
      h("strong", {}, paper.overview.short_name),
      h("span", {}, paper.overview.setting))));
}

function study(paper: Paper): HTMLElement {
  const { short_name, setting, plain, answer, diagram } = paper.overview;
  const chart = chartInfo[paper.id];
  const icon = paper.id === "fernandes2013" ? plantIcon : fishIcon;
  return h("article", { class: "study", id: paper.id },
    h("div", { class: "study-text" },
      h("p", { class: "meta" }, `${short_name}. ${setting}`),
      h("h3", {}, plain),
      h("p", { class: "study-answer" }, answer),
      verdictTag(paper.verdict.ours),
      h("div", { class: "cause" },
        h("div", { class: "native" }, icon("native"), diagram.left),
        arrow(diagram.arrow),
        h("div", { class: "invader" }, icon("invader"), diagram.right)),
      h("p", { class: "meta" }, diagram.note)),
    h("figure", {},
      h("figcaption", {}, chart.title),
      chart.draw(),
      h("p", { class: "meta" }, chart.note),
      h("p", { class: "fact-list" }, ...chart.facts.map((ref) => factLink(ref, true)))));
}

export function overview(): HTMLElement {
  return h("section", { id: "overview" },
    h("h2", {}, "One hypothesis, three different questions"),
    h("p", { class: "lead" },
      "A single arrow means the study tested one direction. A double arrow means it cannot tell which side affects the other."),
    h("p", { class: "legend" },
      h("span", {}, fishIcon("native"), "Native species"),
      h("span", {}, fishIcon("invader"), "Foreign species")),
    ...papers.map(study));
}
