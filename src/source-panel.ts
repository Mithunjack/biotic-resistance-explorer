import { describeLocation, findFact, getFact, sourceLink } from "./data";
import { h } from "./dom";

const panel = h("dialog", { class: "source-panel", "aria-labelledby": "source-title" });

/** Every fact has its own address, so a passage can be bookmarked or shared. */
function toHash(ref: string) {
  return `#source=${encodeURIComponent(ref)}`;
}

/** Marks the history entry a closed panel leaves behind, so the next one can reuse it. */
const SPARE = "closed source panel";

function show(ref: string) {
  const sourced = getFact(ref);
  const { fact, sourceName, citation } = sourced;
  const linkText = {
    pdf: `Open the paper at page ${fact.page}`,
    web: "Open the paper at this passage",
    doi: fact.page === null ? "Open the paper" : `Open the paper, then go to page ${fact.page}`,
  }[citation.link_kind];

  panel.replaceChildren(
    h("div", { class: "panel-head" },
      h("p", {}, sourceName),
      h("button", { type: "button", click: () => panel.close() }, "Close")),
    h("h2", { id: "source-title" }, fact.label),
    h("p", {}, fact.text),
    h("h3", {}, "Words from the paper"),
    h("blockquote", {}, fact.quote),
    h("p", { class: "meta" }, describeLocation(fact)),
    h("a", { class: "button", href: sourceLink(sourced), target: "_blank", rel: "noopener" }, linkText),
    h("p", { class: "meta" },
      `${citation.authors} (${citation.year}). ${citation.title}. ${citation.journal}.`),
  );
  if (!panel.open) panel.showModal();
}

function showOutdatedLink() {
  panel.replaceChildren(
    h("div", { class: "panel-head" },
      h("p", {}, "Source not found"),
      h("button", { type: "button", click: () => panel.close() }, "Close")),
    h("h2", { id: "source-title" }, "This source link is out of date"),
    h("p", {}, "The statement may have been renamed. Close this panel and select it on the page instead."));
  if (!panel.open) panel.showModal();
}

/** The fact named in the address: null if there is none, "" if it is unreadable. */
function refInAddress(): string | null {
  const match = location.hash.match(/^#source=(.*)$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return "";
  }
}

function readAddress() {
  const ref = refInAddress();
  if (ref === null) {
    if (panel.open) panel.close();
  } else if (findFact(ref)) {
    show(ref);
  } else {
    showOutdatedLink();
  }
}

export function setUpSourcePanel() {
  document.body.append(panel);
  panel.addEventListener("click", (event) => {
    if (event.target === panel) panel.close();   // click outside the panel
  });
  panel.addEventListener("close", () => {
    if (!panel.open && location.hash.startsWith("#source=")) {
      history.replaceState(SPARE, "", location.pathname + location.search);
    }
  });
  window.addEventListener("hashchange", readAddress);
  readAddress();
}

/** Open at once on a normal click. Ctrl-click and similar still open a new tab. */
function openOnClick(ref: string) {
  return (event: Event) => {
    const { ctrlKey, metaKey, shiftKey, altKey } = event as MouseEvent;
    if (ctrlKey || metaKey || shiftKey || altKey) return;
    event.preventDefault();
    // A new history entry lets the Back button close the panel.
    if (history.state === SPARE) history.replaceState(null, "", toHash(ref));
    else history.pushState(null, "", toHash(ref));
    show(ref);
  };
}

/** A statement that opens its source when clicked. */
export function factLink(ref: string, showSource = false): HTMLElement {
  const { fact, sourceName } = getFact(ref);
  if (showSource) {
    return h("a", { class: "fact-short", href: toHash(ref), click: openOnClick(ref) }, `${sourceName}: ${fact.label}`);
  }
  return h("a", { class: "fact", href: toHash(ref), click: openOnClick(ref) },
    h("strong", {}, fact.label),
    h("span", {}, fact.text),
    h("span", { class: "location" }, describeLocation(fact)));
}
