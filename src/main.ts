import "@fontsource-variable/source-sans-3/wght.css";
import "@fontsource-variable/source-serif-4/wght.css";
import "./style.css";
import { compare } from "./compare";
import { differencesView } from "./differences-view";
import { answers, overview } from "./overview";
import { river } from "./river";
import { setUpSourcePanel } from "./source-panel";
import { studyMap } from "./study-map";
import { references, verdicts } from "./verdicts";

const { scene, control } = river();
document.querySelector(".hero-text")!.append(control);
document.querySelector(".hero-grid")!.append(scene);
document.querySelector(".hero")!.append(answers());
document.querySelector("main")!.append(
  overview(), compare(), studyMap(), differencesView(), verdicts(), references());
setUpSourcePanel();

// The page is built by script, so jump to the requested section once it exists.
if (location.hash && !location.hash.startsWith("#source=")) {
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
