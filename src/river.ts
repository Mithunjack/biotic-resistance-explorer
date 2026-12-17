import { h, svg } from "./dom";
import { fish, invaderLook, nativeLooks } from "./fish";

/** x, y, scale and direction of the twelve places a fish can take. */
const places: [number, number, number, 1 | -1][] = [
  [190, 120, 1.05, 1], [560, 330, 1.15, -1], [390, 215, 0.95, 1], [640, 110, 0.9, -1],
  [200, 345, 1.1, 1], [420, 440, 1.05, -1], [700, 225, 1, -1], [90, 235, 0.9, 1],
  [410, 80, 0.85, 1], [690, 440, 1, -1], [250, 235, 0.8, -1], [130, 455, 0.95, 1],
];
const MAX = places.length;

/** The prediction, drawn: the fewer places natives leave, the fewer invaders. */
function invadersFor(natives: number) {
  return Math.round((MAX - natives) * 0.75);
}

function describe(natives: number) {
  const invaders = invadersFor(natives);
  const amount = invaders >= 6 ? "Much" : invaders >= 3 ? "Some" : invaders >= 1 ? "Little" : "No";
  return `${amount} room left for invaders`;
}

function placed([x, y, scale, direction]: (typeof places)[number], child: SVGElement, kind: string) {
  return svg("g", { transform: `translate(${x} ${y}) scale(${scale * direction} ${scale})` },
    svg("g", { class: `swimmer ${kind}` }, child));
}

/** Water plants and stones along the bottom. */
function riverbed(): SVGElement[] {
  const plants: [number, number, number][] = [[60, 150, 14], [92, 100, -10], [330, 80, 10], [520, 120, -14], [552, 170, 12], [735, 110, -8]];
  const stones: [number, number, number][] = [[150, 46, 20], [215, 30, 13], [430, 54, 24], [630, 40, 18], [690, 26, 12]];
  return [
    ...plants.flatMap(([x, height, lean]) => [-12, 0, 12].map((offset, i) => {
      const tall = height * (1 - Math.abs(offset) / 40) * (i === 2 ? 0.85 : 1);
      return svg("path", { class: "weed", d: `M${x + offset} 620 q${lean} ${-tall / 3} 0 ${-tall / 1.5} t${lean / 2 + offset / 2} ${-tall / 2.4}` });
    })),
    ...stones.map(([x, w, height]) => svg("path", { class: "stone", d: `M${x - w} 620 Q${x - w * 0.9} ${620 - height * 1.5} ${x} ${620 - height * 1.5} T${x + w} 620 Z` })),
  ];
}

/** The river picture and the control that changes it. */
export function river(): { scene: SVGElement; control: HTMLElement } {
  const natives = nativeLooks.map((look, i) => placed(places[i], fish(look), "native"));
  const invaders = places.map((_, i) => placed(places[MAX - 1 - i], fish(invaderLook), "invader"));
  const scene = svg("svg", { viewBox: "0 40 790 580", class: "river", role: "img" }, ...riverbed(), ...natives, ...invaders);

  const count = h("output", { for: "natives" });
  const result = h("p", { class: "prediction", "aria-live": "polite" });
  const slider = h("input", {
    id: "natives", type: "range", min: "1", max: String(MAX), step: "1", value: "3",
    input: () => update(),
  });

  function update() {
    const n = Number(slider.value);
    natives.forEach((g, i) => g.firstElementChild!.classList.toggle("away", i >= n));
    invaders.forEach((g, i) => g.firstElementChild!.classList.toggle("away", i >= invadersFor(n)));
    count.textContent = String(n);
    result.textContent = describe(n);
    scene.setAttribute("aria-label", `${n} native fish and ${invadersFor(n)} foreign fish in a river`);
    slider.style.setProperty("--filled", `${((n - 1) / (MAX - 1)) * 100}%`);
  }
  update();

  const control = h("div", { class: "river-control" },
    h("div", { class: "river-label" }, h("label", { for: "natives" }, "Native species in this river"), count),
    slider,
    result,
    h("p", { class: "river-note" }, "Illustrates what the hypothesis predicts. These are not data."));
  return { scene, control };
}
