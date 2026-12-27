import { expect, test } from "@playwright/test";

test("choosing English on the Portuguese terms page lands on the English terms page", async ({
  page,
}) => {
  await page.goto("/pt-br/terms-of-use");

  await page.locator("summary").click();
  await page.getByRole("link", { name: /English/ }).click();

  await expect(page).toHaveURL(/\/en\/terms-of-use$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("the language menu closes on Escape and on a click outside, and the pill still toggles it", async ({
  page,
}) => {
  await page.goto("/pt-br/terms-of-use");
  const menu = page.locator("details");
  const pill = page.locator("summary");

  await pill.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open");
  await expect(pill).toBeFocused();

  await pill.click();
  await expect(menu).toHaveAttribute("open", "");
  await page.getByRole("heading", { level: 1 }).click();
  await expect(menu).not.toHaveAttribute("open");

  await pill.click();
  await pill.click();
  await expect(menu).not.toHaveAttribute("open");
});
