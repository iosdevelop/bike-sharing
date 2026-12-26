import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = ["", "bikes/", "bikes/gentle-giant/", "about/", "404.html"];

for (const path of pages) {
  test(`/${path} is accessible and fits the screen`, async ({ page }) => {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("every internal link and image works", async ({ page, request }) => {
  const queue = [new URL(test.info().project.use.baseURL!).href];
  const seen = new Set(queue);
  for (const address of queue) {
    const response = await request.get(address);
    expect(response.status(), address).toBe(200);
    if (!response.headers()["content-type"]?.includes("text/html")) continue;
    await page.goto(address);
    const found = await page.evaluate(() => [
      ...[...document.querySelectorAll("a")].map((a) => a.href),
      ...[...document.querySelectorAll("img")].flatMap((img) => [
        img.src,
        ...img.srcset
          .split(", ")
          .filter(Boolean)
          .map((part) => new URL(part.split(" ")[0], location.href).href),
      ]),
    ]);
    for (const link of found) {
      const target = new URL(link);
      target.hash = "";
      if (target.origin !== new URL(address).origin) continue;
      expect(target.pathname).toMatch(/^\/bike-sharing\//);
      if (!seen.has(target.href)) {
        seen.add(target.href);
        queue.push(target.href);
      }
    }
  }
  expect([...seen].filter((a) => /\/bikes\/[a-z-]+\/$/.test(a))).toHaveLength(
    6,
  );
});

test("filters narrow the list and survive a reload", async ({ page }) => {
  await page.goto("bikes/");
  const cards = page.locator("#bikes > li:visible");
  await expect(cards).toHaveCount(6);

  await page.getByLabel("Basket").check();
  await expect(cards).toHaveCount(2);
  await page.getByLabel("Multi-speed").check();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Gentle Giant");
  await expect(page.getByRole("status")).toHaveText("Showing 1 of 6 bikes");

  await page.reload();
  await expect(page.getByLabel("Basket")).toBeChecked();
  await expect(cards).toHaveCount(1);

  await cards.getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Gentle Giant",
  );
  await page.goBack();
  await expect(cards).toHaveCount(1);

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards).toHaveCount(6);
  await expect(page).toHaveURL(/\/bikes\/$/);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("all bikes show and the filters stay hidden", async ({ page }) => {
    await page.goto("bikes/");
    await expect(page.locator("#bikes > li:visible")).toHaveCount(6);
    await expect(page.locator("#filters")).toBeHidden();
  });
});

const moved = {
  "Green Big": "bikes/green-big/",
  Purple: "bikes/purple/",
  "Gentle Giant": "bikes/gentle-giant/",
  "Black panther": "bikes/black-panther/",
  "Grid Iron": "bikes/grid-iron/",
  "Gray Panda": "bikes/gray-panda/",
  "page-2": "",
  indexbackup: "",
  "about-css-modules": "",
};

for (const [from, to] of Object.entries(moved)) {
  test(`old address /${from}/ forwards`, async ({ page, baseURL }) => {
    await page.goto(`${encodeURIComponent(from)}/`);
    await expect(page).toHaveURL(baseURL + to);
  });
}
