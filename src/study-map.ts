import { papers, studyPoints } from "./data";
import { h } from "./dom";
import { factLink } from "./source-panel";
import type { StudyPoint } from "./types";
import { verdictTag } from "./verdict-tag";

const stages: { id: StudyPoint["stage"]; text: string }[] = [
  { id: "settling", text: "Settling in" },
  { id: "settled", text: "After settling in" },
];
/** Largest first, as the rows of the table. */
const scales: { id: StudyPoint["scale"]; text: string }[] = [
  { id: "basin", text: "River basin" },
  { id: "site", text: "River site" },
  { id: "patch", text: "Patch or tank" },
];

export function studyMap(): HTMLElement {
  const details = h("div", { class: "map-details", "aria-live": "polite" });

  const buttons = studyPoints.map((point, i) => {
    const paper = papers.find((p) => p.id === point.paper)!;
    return h("button", {
      type: "button", class: "point", "aria-pressed": "false",
      click: () => select(i),
    }, h("strong", {}, point.name), verdictTag(paper.verdict.ours));
  });

  function select(selected: number) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === selected)));
    const point = studyPoints[selected];
    const stage = stages.find(({ id }) => id === point.stage)!;
    const scale = scales.find(({ id }) => id === point.scale)!;
    details.replaceChildren(
      h("h3", {}, point.name),
      h("p", {}, `${stage.text}, at the scale of a ${scale.text.toLowerCase()}.`),
      ...point.facts.map((ref) => factLink(ref)));
  }

  const rows = scales.map((scale) =>
    h("tr", {},
      h("th", { scope: "row" }, scale.text),
      ...stages.map((stage) => {
        const here = studyPoints.flatMap((p, i) => (p.scale === scale.id && p.stage === stage.id ? [buttons[i]] : []));
        return h("td", {}, ...(here.length ? here : [h("span", { class: "empty" }, "No study here")]));
      })));

  select(0);

  return h("section", { id: "map" },
    h("h2", {}, "Where each study looks"),
    h("p", { class: "lead" },
      "The studies differ in the stage of invasion and in the size of the area. Select a study to see where this comes from."),
    h("div", { class: "map-layout" },
      h("table", { class: "map" },
        h("thead", {}, h("tr", {}, h("td", {}), ...stages.map(({ text }) => h("th", { scope: "col" }, text)))),
        h("tbody", {}, ...rows)),
      details),
    h("p", { class: "takeaway" },
      "The study that contradicts the hypothesis is also the only one about settling in, and the only one at basin scale. Three studies cannot tell us which of the two explains the disagreement."));
}
