import { expect, test, type Page } from "@playwright/test";

const panel = (page: Page) => page.getByRole("dialog");
const firstFact = (page: Page) => page.locator("#compare .fact").first();

let errors: string[];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
});
test.afterEach(() => expect(errors).toEqual([]));

test("every statement opens its source", async ({ page }) => {
  test.slow();
  await page.goto("./");
  await page.getByText("Read the experts' rule").click();

  async function openAll(selector: string) {
    const links = await page.locator(selector).all();
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      await link.click();
      await expect(panel(page).locator("blockquote")).not.toBeEmpty();
      await page.getByRole("button", { name: "Close" }).click();
      await expect(panel(page)).toBeHidden();
    }
  }

  await openAll("#overview .fact-short");
  await openAll("#verdicts .fact");
  for (const part of ["Hypothesis", "Operationalization", "Context", "Evidence"]) {
    await page.getByRole("button", { name: part, exact: true }).click();
    await openAll("#compare .fact");
  }
  for (const point of await page.locator(".point").all()) {
    await point.click();
    await openAll(".map-details .fact");
  }
  for (const difference of await page.locator(".difference-list button").all()) {
    await difference.click();
    await openAll(".difference-detail .fact-short");
  }
});

test("Back closes the source and stays on the page", async ({ page }) => {
  await page.goto("about:blank");
  await page.goto("./");
  await firstFact(page).click();
  await expect(panel(page)).toBeVisible();
  await page.goBack();
  await expect(panel(page)).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("reading many sources does not fill the history", async ({ page }) => {
  await page.goto("./");
  const before = await page.evaluate(() => history.length);
  for (let i = 0; i < 4; i++) {
    await firstFact(page).click();
    await page.getByRole("button", { name: "Close" }).click();
  }
  expect(await page.evaluate(() => history.length)).toBeLessThanOrEqual(before + 1);
});

test("a shared link opens its source, and an outdated one says so", async ({ page }) => {
  await page.goto("./#source=gu2014%2Fevidence%2FField%20result");
  await expect(panel(page)).toContainText("R2 = 0.798");
  await page.goto("./#source=gu2014%2Fevidence%2FOld%20name");
  await expect(panel(page)).toContainText("This source link is out of date");
  await page.goto("./#source=%E0%A4%A");
  await expect(panel(page)).toContainText("This source link is out of date");
});
