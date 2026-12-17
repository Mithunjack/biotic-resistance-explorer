import { svg } from "./dom";

export interface FishLook {
  length: number;
  height: number;
  body: string;
  mark: string;
  pattern: "plain" | "stripes" | "spots" | "line";
}

/** Twelve native species, each with its own shape and pattern. */
export const nativeLooks: FishLook[] = [
  { length: 150, height: 52, body: "#7cc7a8", mark: "#2f7d68", pattern: "line" },
  { length: 104, height: 58, body: "#c9d99a", mark: "#6f8a45", pattern: "stripes" },
  { length: 128, height: 36, body: "#9fd3cf", mark: "#3f8287", pattern: "plain" },
  { length: 92, height: 44, body: "#e2d08c", mark: "#94803a", pattern: "spots" },
  { length: 168, height: 44, body: "#5fae98", mark: "#225f55", pattern: "spots" },
  { length: 84, height: 30, body: "#cfe6d2", mark: "#5c9577", pattern: "line" },
  { length: 118, height: 62, body: "#8fbf8a", mark: "#42734a", pattern: "stripes" },
  { length: 100, height: 34, body: "#b5d9e0", mark: "#4f8795", pattern: "stripes" },
  { length: 136, height: 48, body: "#d6dcae", mark: "#83894c", pattern: "plain" },
  { length: 76, height: 36, body: "#8ed6bd", mark: "#36836c", pattern: "spots" },
  { length: 144, height: 40, body: "#a8cfa0", mark: "#557f54", pattern: "line" },
  { length: 96, height: 50, body: "#bcd6c6", mark: "#5d8573", pattern: "stripes" },
];

/** The foreign species always looks the same: it is one invader, many times. */
export const invaderLook: FishLook = {
  length: 122, height: 58, body: "#ff8a5c", mark: "#b8401a", pattern: "stripes",
};

/** A fish facing right, centred on 0,0. */
export function fish({ length, height, body, mark, pattern }: FishLook): SVGElement {
  const nose = length / 2;
  const tail = -length * 0.32;
  const half = height / 2;
  const back = (x: number) => half * Math.sqrt(Math.max(0, 1 - ((x - 0.09 * length) / (0.46 * length)) ** 2));

  const marks: SVGElement[] = [];
  const places = [-0.18, -0.06, 0.06, 0.17];
  if (pattern === "stripes") {
    for (const p of places) {
      const x = p * length;
      marks.push(svg("path", { d: `M${x} ${-back(x) * 0.86} Q${x + 5} 0 ${x} ${back(x) * 0.55}`, stroke: mark, "stroke-width": length * 0.035, fill: "none", "stroke-linecap": "round", opacity: 0.75 }));
    }
  } else if (pattern === "spots") {
    places.forEach((p, i) => marks.push(svg("circle", { cx: p * length, cy: (i % 2 ? -0.16 : 0.02) * height, r: height * 0.075, fill: mark, opacity: 0.8 })));
  } else if (pattern === "line") {
    marks.push(svg("path", { d: `M${tail} 0 Q0 ${-height * 0.1} ${nose * 0.58} ${-height * 0.02}`, stroke: mark, "stroke-width": height * 0.07, fill: "none", "stroke-linecap": "round", opacity: 0.75 }));
  }

  return svg("g", {},
    svg("path", { fill: mark, d: `M${tail + 4} 0 L${-nose} ${-half * 0.85} Q${-nose * 0.84} 0 ${-nose} ${half * 0.85} Z` }),
    svg("path", { fill: mark, d: `M${-length * 0.16} ${-half * 0.75} Q${-length * 0.02} ${-half * 1.6} ${length * 0.2} ${-half * 0.8} Z` }),
    svg("path", { fill: body, d: `M${nose} 0 C${nose * 0.66} ${-half * 1.2} ${-length * 0.1} ${-half * 1.25} ${tail} ${-half * 0.16} L${tail} ${half * 0.16} C${-length * 0.1} ${half * 1.25} ${nose * 0.66} ${half * 1.2} ${nose} 0 Z` }),
    svg("path", { fill: "#fff", opacity: 0.28, d: `M${nose * 0.92} ${half * 0.2} C${nose * 0.5} ${half * 1.05} ${-length * 0.08} ${half * 1.05} ${tail} ${half * 0.16} Q0 ${half * 0.55} ${nose * 0.92} ${half * 0.2} Z` }),
    ...marks,
    svg("path", { d: `M${length * 0.27} ${-half * 0.5} Q${length * 0.21} 0 ${length * 0.27} ${half * 0.5}`, stroke: mark, "stroke-width": 2, fill: "none", opacity: 0.8 }),
    svg("path", { fill: mark, opacity: 0.85, d: `M${length * 0.14} ${half * 0.18} Q${length * 0.02} ${half * 0.9} ${-length * 0.04} ${half * 0.62} Q${length * 0.02} ${half * 0.2} ${length * 0.14} ${half * 0.18} Z` }),
    svg("circle", { cx: length * 0.35, cy: -half * 0.2, r: Math.max(3.4, height * 0.085), fill: "#fff" }),
    svg("circle", { cx: length * 0.355, cy: -half * 0.2, r: Math.max(1.9, height * 0.05), fill: "#12262a" }));
}

/** A small one-colour plant for labels. */
export function plantIcon(kind: "native" | "invader"): SVGElement {
  const shape = kind === "native"
    ? "M13 20 V8 M13 13 C6 13 4 9 4 5 C10 5 13 8 13 13 M13 10 C13 5 16 2 22 2 C22 7 19 10 13 10"
    : "M6 20 Q7 10 3 4 M11 20 Q11 8 10 1 M16 20 Q16 9 19 2 M21 20 Q21 12 26 6";
  return svg("svg", { viewBox: "0 0 28 21", class: `plant-icon ${kind}`, "aria-hidden": "true" }, svg("path", { d: shape }));
}

/** A small one-colour fish for labels. */
export function fishIcon(kind: "native" | "invader"): SVGElement {
  return svg("svg", { viewBox: "0 0 28 16", class: `fish-icon ${kind}`, "aria-hidden": "true" },
    svg("path", { d: "M27 8 C22 1 13 0 7 6.6 L1 2 Q3.4 8 1 14 L7 9.4 C13 16 22 15 27 8 Z" }),
    svg("circle", { cx: 21.5, cy: 6.8, r: 1.4, fill: "#fff" }));
}
