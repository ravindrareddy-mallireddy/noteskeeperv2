# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app-smoke.spec.ts >> landing page shows the primary call to action
- Location: tests/e2e/app-smoke.spec.ts:3:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Keep notes clean, collaborative, and easy to return to.' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Keep notes clean, collaborative, and easy to return to.' })

```

# Page snapshot

```yaml
- generic [ref=e2]: Internal Server Error
```

# Test source

```ts
  1  | import { expect, test } from "@playwright/test";
  2  | 
  3  | test("landing page shows the primary call to action", async ({ page }) => {
  4  |   await page.goto("/");
  5  | 
  6  |   await expect(
  7  |     page.getByRole("heading", {
  8  |       name: "Keep notes clean, collaborative, and easy to return to."
  9  |     })
> 10 |   ).toBeVisible();
     |     ^ Error: expect(locator).toBeVisible() failed
  11 | 
  12 |   await expect(page.getByRole("link", { name: "Start free" })).toBeVisible();
  13 |   await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
  14 | });
  15 | 
  16 | test("auth page creates an account and opens the dashboard", async ({ page }) => {
  17 |   const email = `ravi-${Date.now()}@example.com`;
  18 | 
  19 |   await page.goto("/auth");
  20 |   await page.getByRole("button", { name: "Create account" }).click();
  21 |   await page.getByPlaceholder("Your name").fill("Ravi");
  22 |   await page.getByPlaceholder("you@example.com").fill(email);
  23 |   await page.getByPlaceholder("Enter a secure password").fill("notes123");
  24 |   await page.getByRole("button", { name: "Create account" }).nth(1).click();
  25 | 
  26 |   await expect(page).toHaveURL(/\/notes$/);
  27 |   await expect(page.getByRole("heading", { name: "Your notes, kept in rhythm." })).toBeVisible();
  28 |   await expect(page.getByRole("button", { name: /switch to/i })).toBeVisible();
  29 | });
  30 | 
  31 | test("dashboard redirects guests to auth", async ({ page }) => {
  32 |   await page.addInitScript(() => {
  33 |     window.localStorage.clear();
  34 |   });
  35 | 
  36 |   await page.goto("/notes");
  37 | 
  38 |   await expect(page).toHaveURL(/\/auth\?next=%2Fnotes$/);
  39 |   await expect(page.getByRole("heading", { name: "Sign in and keep your notes in one place." })).toBeVisible();
  40 | });
  41 | 
```