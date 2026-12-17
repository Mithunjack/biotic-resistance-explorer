type Child = Node | string | null;
type Attributes = Record<string, string | boolean | ((event: Event) => void)>;

/** Create an HTML element. Text is never parsed as HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attributes: Attributes = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (typeof value === "function") element.addEventListener(name, value);
    else if (value === true) element.setAttribute(name, "");
    else if (value !== false) element.setAttribute(name, value);
  }
  element.append(...children.filter((child): child is Node | string => child !== null));
  return element;
}

export function svg(tag: string, attributes: Record<string, string | number>, ...children: Child[]): SVGElement {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  element.append(...children.filter((child): child is Node | string => child !== null));
  return element;
}

/** A row of buttons where exactly one is active. */
export function choice<T extends string>(
  label: string,
  options: { value: T; text: string }[],
  initial: T,
  onChange: (value: T) => void,
): HTMLElement {
  const buttons = options.map(({ value, text }) =>
    h("button", {
      type: "button",
      "aria-pressed": String(value === initial),
      click: () => {
        buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(options[i].value === value)));
        onChange(value);
      },
    }, text));
  return h("div", { class: "choice", role: "group", "aria-label": label }, ...buttons);
}
