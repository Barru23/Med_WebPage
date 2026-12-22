import { expect, test } from "@playwright/test";

test("public home keeps the selected locale and exposes navigation", async ({ page }) => {
  await page.goto("/ca");
  await expect(page).toHaveTitle(/XIVARRI/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ca");
  await expect(page.getByRole("link", { name: /Salta al contingut/i })).toBeAttached();
});

test("admin cannot be read without a valid signed session", async ({ page }) => {
  await page.goto("/admin/activities");
  await expect(page.getByRole("heading", { name: /XIVARRI admin/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Activitats" })).not.toBeVisible();
});

test("public home can be indexed and shared", async ({ page }) => {
  await page.goto("/es");
  await expect(page).toHaveTitle(/Girona/);
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", /^https?:\/\/.+\/es$/);
  await expect(page.locator("link[hreflang]")).toHaveCount(4);
  // The share card once went out as http://localhost:3000 in production.
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  const canonical = await page.locator("link[rel=canonical]").getAttribute("href");
  expect(new URL(image!).origin).toBe(new URL(canonical!).origin);
});

test("tickets and orders stay out of search engines", async ({ page }) => {
  for (const path of ["/ca/t/NOEXIST", "/ca/o/noexist"]) {
    await page.goto(path);
    await expect(page.locator("meta[name=robots]").first()).toHaveAttribute("content", /noindex/);
  }
});

test("home does not scroll sideways on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ca");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
