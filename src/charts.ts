import charts from "../data/charts.json";
import { svg } from "./dom";
import type { PaperId } from "./types";

const WIDTH = 560;

function text(x: number, y: number, content: string, attributes: Record<string, string | number> = {}) {
  return svg("text", { x, y, ...attributes }, content);
}

function chart(height: number, label: string, ...children: (SVGElement | null)[]) {
  return svg("svg", { viewBox: `0 0 ${WIDTH} ${height}`, class: "chart", role: "img", "aria-label": label }, ...children);
}

/** Correlations with the number of foreign species, after removing other influences. */
function leprieur(): SVGElement {
  const { native, human } = charts.leprieur2008;
  const x = (value: number) => 170 + ((value + 0.2) / 0.8) * 350;
  // Approximate 95% interval, see scripts/reanalysis.py
  const interval = [-0.12, 0.05];
  const ticks = [-0.2, 0, 0.2, 0.4, 0.6];
  const y = 70;

  return chart(310,
    `Correlation with foreign species: native species ${native}, ${human.map((r) => `${r.name} ${r.value}`).join(", ")}`,
    svg("rect", { x: x(-0.2), y: 34, width: x(0) - x(-0.2), height: 220, class: "predicted" }),
    text(x(-0.2), 22, "Predicted side", { class: "native-text" }),
    ...ticks.map((t) => svg("line", { x1: x(t), x2: x(t), y1: 34, y2: 254, class: t === 0 ? "axis" : "grid" })),
    ...ticks.map((t) => text(x(t), 274, String(t), { class: "muted", "text-anchor": "middle" })),
    text(x(0.2), 302, "Correlation with foreign species", { class: "muted", "text-anchor": "middle" }),
    text(0, y + 5, "Native species", { class: "strong" }),
    svg("line", { x1: x(interval[0]), x2: x(interval[1]), y1: y, y2: y, class: "interval" }),
    svg("circle", { cx: x(native), cy: y, r: 8, class: "native-fill" }),
    text(x(interval[1]) + 12, y + 5, native.toFixed(3), { class: "strong" }),
    ...human.flatMap((row, i) => {
      const top = 112 + i * 46;
      return [
        text(0, top + 17, row.name),
        svg("rect", { x: x(0), y: top, width: x(row.value) - x(0), height: 24, rx: 3, class: "bar" }),
        text(x(row.value) - 10, top + 17, row.value.toFixed(3), { class: "on-bar", "text-anchor": "end" }),
      ];
    }));
}

/** Growth of young tilapia in tanks with one to five species. */
function gu(): SVGElement {
  const { growth } = charts.gu2014;
  const x = (species: number) => 90 + (species - 1) * 105;
  const y = (value: number) => 236 - (value / 2.2) * 206;
  const line = growth.map((g, i) => `${i ? "L" : "M"}${x(g.species)} ${y(g.mean)}`).join(" ");

  return chart(300,
    `Growth of tilapia by number of species: ${growth.map((g) => `${g.species}: ${g.mean}`).join(", ")}`,
    ...[0, 0.5, 1, 1.5, 2].flatMap((t) => [
      svg("line", { x1: 48, x2: 540, y1: y(t), y2: y(t), class: t === 0 ? "axis" : "grid" }),
      text(38, y(t) + 5, t.toFixed(1), { class: "muted", "text-anchor": "end" }),
    ]),
    svg("path", { d: line, class: "invader-line" }),
    ...growth.flatMap((g) => [
      svg("line", { x1: x(g.species), x2: x(g.species), y1: y(g.mean + g.sd), y2: y(g.mean - g.sd), class: "spread" }),
      svg("circle", { cx: x(g.species), cy: y(g.mean), r: 7, class: "invader-fill" }),
      text(x(g.species) + 13, y(g.mean) - 10, g.mean.toFixed(2), { class: "strong" }),
      text(x(g.species), 258, String(g.species), { class: "muted", "text-anchor": "middle" }),
    ]),
    text(300, 290, "Number of fish species in the tank (1 is tilapia alone)", { class: "muted", "text-anchor": "middle" }));
}

/** One square per patch, one dot per native plant type. */
function fernandes(): SVGElement {
  const { dominated, others } = charts.fernandes2013;
  const size = 56;
  const spots = [[16, 18], [40, 18], [28, 29], [16, 41], [40, 41]];
  const besideGrass = [[21, 20], [37, 32]];
  const x = (i: number) => i * 68 + 8;

  const patch = (i: number, top: number, kind: string, sure: number, possible: number) =>
    svg("g", { transform: `translate(${x(i)} ${top})` },
      svg("rect", { width: size, height: size, rx: 8, class: `patch ${kind}` }),
      kind === "invaded"
        ? svg("path", { class: "blades", d: "M14 46 Q16 26 9 15 M22 46 Q22 24 20 10 M30 46 Q31 24 35 11 M38 46 Q38 28 46 16" })
        : null,
      ...(kind === "invaded" ? besideGrass : spots).slice(0, possible).map(([cx, cy], n) =>
        svg("circle", { cx, cy, r: 5.5, class: n < sure ? "native-fill" : "native-maybe" })));

  return chart(300,
    "Native plant types per patch. Dominated patches: seven with none, one with two. Other patches: three to five each.",
    text(8, 20, "Dominated by the invasive grass", { class: "invader-text" }),
    ...dominated.map((n, i) => patch(i, 34, "invaded", n, n)),
    text(8, 112, "Seven patches have no native plants, one has two", { class: "muted" }),
    text(8, 162, "Not dominated", { class: "native-text" }),
    ...Array.from({ length: others.patches }, (_, i) => patch(i, 176, "open", others.lowest, others.highest)),
    text(8, 254, `Each patch has ${others.lowest} to ${others.highest} native plant types`, { class: "muted" }),
    svg("circle", { cx: 14, cy: 283, r: 5.5, class: "native-fill" }),
    text(26, 288, "One native plant type", { class: "muted" }),
    svg("circle", { cx: 264, cy: 283, r: 5.5, class: "native-maybe" }),
    text(276, 288, "Present in some patches only", { class: "muted" }));
}

export const chartInfo: Record<PaperId, { title: string; draw: () => SVGElement; facts: string[]; note: string }> = {
  leprieur2008: {
    title: "Native species make no visible difference, human activity does",
    draw: leprieur,
    facts: charts.leprieur2008.facts,
    note: "Each value is corrected for the other groups of influences. The line around the native value is an approximate 95% interval calculated for this page.",
  },
  gu2014: {
    title: "Tilapia grow less with each added species",
    draw: gu,
    facts: charts.gu2014.facts,
    note: "Average relative growth over two weeks in the tanks. Vertical lines show the spread printed in the paper.",
  },
  fernandes2013: {
    title: "Where the grass dominates, native plants are almost gone",
    draw: fernandes,
    facts: charts.fernandes2013.facts,
    note: "One square is one patch. The paper gives only the range for the patches that are not dominated.",
  },
};
