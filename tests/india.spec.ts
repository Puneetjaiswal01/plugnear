import { test, expect } from "./fixtures";
test("India-wide positioning preserves honest availability and recognises the spaced brand name", async ({
  page,
}) => {
  await page.goto("http://localhost:4175/");
  await expect(page).toHaveTitle(
    "PlugNear | Find & Share EV Chargers Across India",
  );
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "in India",
  );
  await expect(page.locator(".announcement")).toContainText("Across India");
  const entities = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent())!,
  )["@graph"];
  expect(entities[0].alternateName).toBe("Plug Near");
  expect(entities[0].areaServed.name).toBe("India");
  await page
    .getByText("Can I use PlugNear anywhere in India?", { exact: false })
    .click();
  await expect(
    page.getByText("registration does not guarantee a charger in every city", {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "About PlugNear", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "PlugNear",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://www.plugnear.in/about/",
  );
});
