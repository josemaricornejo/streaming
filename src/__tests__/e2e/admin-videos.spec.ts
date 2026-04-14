import { test, expect } from "@playwright/test"

test.describe("Admin videos route protection", () => {
  test("redirects anonymous users to login", async ({ page }) => {
    await page.goto("/admin/videos")
    await expect(page).toHaveURL(/\/login/)
  })
})
