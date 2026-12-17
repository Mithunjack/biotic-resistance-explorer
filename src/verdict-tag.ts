import { h, svg } from "./dom";
import type { Verdict } from "./types";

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
