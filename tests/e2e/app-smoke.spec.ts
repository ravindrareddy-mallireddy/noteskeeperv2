import { expect, test } from "@playwright/test";

test("landing page shows the primary call to action", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: "Keep notes clean, collaborative, and easy to return to."
    })
  ).toBeVisible();

  await expect(page.getByRole("link", { name: "Start free" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
});

test("auth page creates an account and opens the dashboard", async ({ page }) => {
  const email = `ravi-${Date.now()}@example.com`;

  await page.goto("/auth");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByPlaceholder("Your name").fill("Ravi");
  await page.getByPlaceholder("you@example.com").fill(email);
  await page.getByPlaceholder("Enter a secure password").fill("notes123");
  await page.getByRole("button", { name: "Create account" }).nth(1).click();

  await expect(page).toHaveURL(/\/notes$/);
  await expect(page.getByRole("heading", { name: "Your notes, kept in rhythm." })).toBeVisible();
  await expect(page.getByRole("button", { name: /switch to/i })).toBeVisible();
});

test("dashboard redirects guests to auth", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.clear();
  });

  await page.goto("/notes");

  await expect(page).toHaveURL(/\/auth\?next=%2Fnotes$/);
  await expect(page.getByRole("heading", { name: "Sign in and keep your notes in one place." })).toBeVisible();
});
