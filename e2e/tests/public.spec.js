const { test, expect } = require("@playwright/test");
const api = require("../helpers/api");

test.describe("Visitor journey", () => {
  test("home page loads with the main sections", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: /our games/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /contact us/i })).toBeVisible();
  });

  test.describe("game catalog", () => {
    let title, platforms;

    test.beforeAll(async () => {
      // Arrange through the API: fast and independent of the UI
      title = api.unique("E2E Game");
      platforms = await api.getPlatforms();
      const categories = await api.getCategories();
      test.skip(platforms.length < 2 || categories.length < 1,
        "needs at least 2 platforms and 1 category in the database");

      const res = await api.createGame({
        title,
        description: "Created by an automated test",
        genre: categories[0].name,
        price: 9.99,
        platform: platforms[0].name,
      });
      expect(res.status).toBe(201);
    });

    test.afterAll(async () => {
      await api.deleteGamesByTitle(title); // always clean up
    });

    test("a new game is visible to visitors", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
    });

    test("platform filter shows and hides the game", async ({ page }) => {
      await page.goto("/");
      const card = page.getByRole("heading", { name: title });
      await expect(card).toBeVisible();

      // Another platform: the game must disappear
      await page.getByRole("button", { name: platforms[1].name }).click();
      await expect(card).toBeHidden();

      // Its own platform: the game must come back
      await page.getByRole("button", { name: platforms[0].name }).click();
      await expect(card).toBeVisible();
    });
  });

  test.describe("contact form", () => {
    const email = `e2e-${Date.now().toString(36)}@example.com`;

    test.afterAll(async () => {
      await api.deleteContactsByEmail(email);
    });

    test("sends a message and shows a success alert", async ({ page }) => {
      // The form also calls EmailJS (a real email service). Never hit
      // third-party services from tests: answer the request ourselves.
      let emailJsCalls = 0;
      await page.route("**/api.emailjs.com/**", (route) => {
        emailJsCalls++;
        return route.fulfill({ status: 200, body: "OK" });
      });

      await page.goto("/");
      await page.getByPlaceholder("Your name").fill("E2E Tester");
      await page.getByPlaceholder("Your email").fill(email);
      await page.getByPlaceholder("Your message...").fill("Hello from Playwright");
      await page.getByRole("button", { name: /send message/i }).click();

      await expect(page.getByText("Message Sent!")).toBeVisible();
      expect(emailJsCalls).toBe(1);
    });

    test("an invalid email is blocked by the browser", async ({ page }) => {
      await page.goto("/");
      const emailInput = page.getByPlaceholder("Your email");
      await emailInput.fill("not-an-email");

      const invalid = await emailInput.evaluate((el) => el.validity.typeMismatch);
      expect(invalid).toBe(true);
    });
  });
});
