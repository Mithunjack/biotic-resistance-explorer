import { papers } from "./data";
import { choice, h } from "./dom";
import { factLink } from "./source-panel";
import type { Part } from "./types";

const parts: { value: Part; text: string; question: string }[] = [
  { value: "hypothesis", text: "Hypothesis", question: "What does the study claim?" },
  { value: "operationalization", text: "Operationalization", question: "How is the hypothesis tested, and what is measured?" },
  { value: "context", text: "Context", question: "Which ecological or experimental conditions matter?" },
  { value: "evidence", text: "Evidence", question: "What was found?" },
];

export function compare(): HTMLElement {
  const question = h("p", { class: "part-question" });
  const columns = h("div", { class: "columns compare" });

  function show(part: Part) {
    question.textContent = parts.find((p) => p.value === part)!.question;
    columns.replaceChildren(...papers.map((paper) =>
      h("article", {},
        h("div", { class: "column-head" }, h("h3", {}, paper.overview.short_name), h("p", { class: "meta" }, paper.overview.setting)),
        ...paper[part].map((fact) => factLink(`${paper.id}/${part}/${fact.label}`)),
        ...(part === "evidence"
          ? paper.caveats.map((fact) => {
              const link = factLink(`${paper.id}/caveats/${fact.label}`);
              link.classList.add("caveat");
              link.prepend(h("span", { class: "caveat-label" }, "Keep in mind"));
              return link;
            })
          : []))));
  }

  show("hypothesis");
  return h("section", { id: "compare" },
    h("h2", {}, "Compare the studies"),
    h("p", { class: "lead" }, "Select any statement to see the exact words and page it comes from."),
    choice("Part of the study", parts, "hypothesis", show),
    question,
    columns);
}
