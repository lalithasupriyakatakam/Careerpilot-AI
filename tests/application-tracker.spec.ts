import { test, expect } from "@playwright/test";

test.describe("Application Tracker", () => {
  test.beforeEach(async ({ page }) => {
    const email = `e2e-tracker-${Date.now()}@example.com`;
    await page.goto("/register");
    await page.getByPlaceholder("Full name").fill("Tracker E2E");
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill("SuperSecret123");
    await page.getByRole("button", { name: /create account/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("can add an application and see it on the board", async ({ page }) => {
    await page.goto("/applications");
    await page.getByRole("button", { name: /add application/i }).click();
    await page.getByPlaceholder("Company").fill("Acme Corp");
    await page.getByPlaceholder("Role title").fill("SWE Intern");
    await page.getByRole("button", { name: /save/i }).click();
    await expect(page.getByText("Acme Corp")).toBeVisible();
  });
});
