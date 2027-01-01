const { test, expect } = require("@playwright/test");
const path = require("path");
const api = require("../helpers/api");
const { adminCredentials } = require("../helpers/env");

const ADMIN_STATE = path.join(__dirname, "..", ".auth", "admin.json");

test.describe("Admin: not logged in", () => {
  test("a protected page redirects to the login page", async ({ page }) => {
    await page.goto("/admin/games");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("wrong password shows an error and stays on the login page", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByPlaceholder("Enter username").fill("admin");
    await page.getByPlaceholder("Enter password").fill("definitely-wrong");
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page.locator(".login-page__error")).toContainText(/invalid credentials/i);
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("correct credentials open the dashboard", async ({ page }) => {
    const { username, password } = adminCredentials();
    await page.goto("/admin/login");
    await page.getByPlaceholder("Enter username").fill(username);
    await page.getByPlaceholder("Enter password").fill(password);
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL(/\/admin\/dashboard/);
  });
});

test.describe("Admin: manage games (already logged in)", () => {
  // Start every test with the saved session from global-setup.js
  test.use({ storageState: ADMIN_STATE });

  const title = api.unique("E2E Admin Game");

  test.afterAll(async () => {
    await api.deleteGamesByTitle(title); // cleanup even if the test failed
  });

  test("create a game, see it in the table, then delete it", async ({ page }) => {
    await page.goto("/admin/games");
    await page.getByRole("button", { name: /add game/i }).click();

    // Fill the form (labels are not linked to inputs, so use field names)
    await page.locator('input[name="title"]').fill(title);
    await page.locator('select[name="genre"]').selectOption({ index: 1 });
    await page.locator('input[name="price"]').fill("12.50");
    await page.locator('select[name="platform"]').selectOption({ index: 1 });
    await page.locator('textarea[name="description"]').fill("Created by Playwright");
    await page.getByRole("button", { name: "Create Game" }).click();

    // Created: the row appears in the table
    const row = page.getByRole("row", { name: new RegExp(title) });
    await expect(row).toBeVisible();
    await expect(row).toContainText("$12.5");

    // Delete: confirm in the SweetAlert dialog
    await row.getByRole("button", { name: /delete/i }).click();
    await page.getByRole("button", { name: "Yes, delete" }).click();
    await expect(row).toBeHidden();
  });

  test("the form refuses a negative price (browser min=0)", async ({ page }) => {
    await page.goto("/admin/games");
    await page.getByRole("button", { name: /add game/i }).click();
    await page.locator('input[name="price"]').fill("-5");

    const tooLow = await page
      .locator('input[name="price"]')
      .evaluate((el) => el.validity.rangeUnderflow);
    expect(tooLow).toBe(true);
  });
});
