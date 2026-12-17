import { papers } from "./data";
import { h } from "./dom";
import { verdictTag } from "./overview";
import { factLink } from "./source-panel";
import type { PaperId } from "./types";

interface Point {
  paper: PaperId;
  name: string;
  stage: 0 | 1;
  scale: 0 | 1 | 2;
  facts: string[];
}

const stages = ["Settling in", "After settling in"];
const scales = ["Patch or tank", "River site", "River basin"];

const points: Point[] = [
  { paper: "leprieur2008", name: "Leprieur", stage: 0, scale: 2,
    facts: ["leprieur2008/hypothesis/Invasion stage", "leprieur2008/context/Ecosystem and scale", "leprieur2008/evidence/Main result"] },
  { paper: "gu2014", name: "Gu, rivers", stage: 1, scale: 1,
    facts: ["gu2014/hypothesis/Invasion stage", "gu2014/context/Ecosystem and scale", "gu2014/evidence/Field result"] },
  { paper: "gu2014", name: "Gu, tanks", stage: 1, scale: 0,
    facts: ["gu2014/hypothesis/Invasion stage", "gu2014/context/Tank conditions", "gu2014/evidence/Tank result"] },
  { paper: "fernandes2013", name: "Fernandes", stage: 1, scale: 0,
    facts: ["fernandes2013/operationalization/Invasion success", "fernandes2013/context/Ecosystem and scale", "fernandes2013/evidence/Authors' conclusion"] },
];

export function studyMap(): HTMLElement {
  const details = h("div", { class: "map-details", "aria-live": "polite" });

  const buttons = points.map((point, i) => {
    const paper = papers.find((p) => p.id === point.paper)!;
    return h("button", {
      type: "button", class: "point", "aria-pressed": "false",
      click: () => select(i),
    }, h("strong", {}, point.name), verdictTag(paper.verdict.ours));
  });

  function select(selected: number) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === selected)));
    const point = points[selected];
    details.replaceChildren(
      h("h3", {}, point.name),
      h("p", {}, `${stages[point.stage]}, at the scale of a ${scales[point.scale].toLowerCase()}.`),
      ...point.facts.map((ref) => factLink(ref)));
  }

  const rows = [2, 1, 0].map((scale) =>
    h("tr", {},
      h("th", { scope: "row" }, scales[scale]),
      ...[0, 1].map((stage) => {
        const here = points.flatMap((p, i) => (p.scale === scale && p.stage === stage ? [buttons[i]] : []));
        return h("td", {}, ...(here.length ? here : [h("span", { class: "empty" }, "No study here")]));
      })));

  select(0);

  return h("section", { id: "map" },
    h("h2", {}, "Where each study looks"),
    h("p", { class: "lead" },
      "The studies differ in the stage of invasion and in the size of the area. Select a study to see where this comes from."),
    h("div", { class: "map-layout" },
      h("table", { class: "map" },
        h("thead", {}, h("tr", {}, h("td", {}), ...stages.map((s) => h("th", { scope: "col" }, s)))),
        h("tbody", {}, ...rows)),
      details),
    h("p", { class: "takeaway" },
      "The study that contradicts the hypothesis is also the only one about settling in, and the only one at basin scale. Three studies cannot tell us which of the two explains the disagreement."));
}
