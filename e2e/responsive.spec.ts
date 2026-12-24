import { test, expect } from "@playwright/test";

test("Summit Ridge has no horizontal overflow from 320px to 1920px", async ({ page }) => {
  for (const width of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow, `horizontal overflow at ${width}px`).toBe(false);
  }
});

test("mobile navigation opens, follows a link and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("link", { name: "Services", exact: true }).click();
  await expect(page).toHaveURL(/#services$/);
  await expect(page.getByRole("button", { name: "Open navigation" })).toHaveAttribute("aria-expanded", "false");
});

test("concept enquiry does not use a fictitious contractor email", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href^="mailto:hello@example.com"]')).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Discuss a similar website/ })).toHaveAttribute("href", "https://hakimtech.vercel.app/contact");
});
