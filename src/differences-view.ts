import { differences, papers } from "./data";
import { h } from "./dom";
import { factLink } from "./source-panel";
import type { Difference, DifferenceKind } from "./types";

const kinds: { kind: DifferenceKind; title: string; test: string; tag: string }[] = [
  { kind: "meaning", title: "Meaning", test: "A shared method would not make it the same question", tag: "Different meaning" },
  { kind: "measurement", title: "Measurement", test: "Another method, still the same question", tag: "Different measurement" },
  { kind: "context", title: "Context", test: "Same question, another place or setup", tag: "Different context" },
];

export function differencesView(): HTMLElement {
  const detail = h("div", { class: "difference-detail", "aria-live": "polite" });
  const buttons = new Map<string, HTMLButtonElement>();

  function show(difference: Difference) {
    for (const [id, button] of buttons) button.setAttribute("aria-pressed", String(id === difference.id));
    detail.replaceChildren(
      h("p", { class: "meta" }, kinds.find((k) => k.kind === difference.kind)!.tag),
      h("h3", {}, difference.title),
      h("dl", {}, ...papers.map((paper) =>
        h("div", {},
          h("dt", {}, paper.overview.short_name),
          h("dd", {}, difference.values[paper.id])))),
      h("p", {}, difference.why),
      h("p", { class: "fact-list" }, ...difference.facts.map((ref) => factLink(ref, true))));
  }

  function choose(difference: Difference) {
    show(difference);
    // On a phone the explanation sits below the list, so bring it into view.
    if (window.matchMedia("(max-width: 56rem)").matches) detail.scrollIntoView({ block: "start" });
  }

  const groups = kinds.map(({ kind, title, test }) =>
    h("div", { class: "difference-group" },
      h("h3", {}, title),
      h("p", { class: "meta" }, test),
      ...differences.filter((d) => d.kind === kind).map((difference) => {
        const button = h("button", { type: "button", click: () => choose(difference) }, difference.title);
        buttons.set(difference.id, button);
        return button;
      })));

  show(differences[0]);
  return h("section", { id: "differences" },
    h("h2", {}, "Different measurement, or different meaning?"),
    h("p", { class: "lead" },
      "One question sorts the differences: if a study borrowed another study's method, would it still be asking the same question?"),
    h("div", { class: "difference-layout" }, h("div", { class: "difference-list" }, ...groups), detail),
    h("p", { class: "meta" }, "This sorting is a judgement, not a result from the papers. The sources let you check it."));
}
