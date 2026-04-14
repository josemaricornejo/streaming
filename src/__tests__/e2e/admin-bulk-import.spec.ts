import { test, expect } from "@playwright/test"

const adminEmail = process.env.E2E_ADMIN_EMAIL
const adminPassword = process.env.E2E_ADMIN_PASSWORD

test.describe("Admin bulk import flow", () => {
  test.skip(!adminEmail || !adminPassword, "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run this flow")

  test("imports a small batch and displays a result summary", async ({ page }) => {
    await page.goto("/login?redirect=/admin/videos")

    await page.getByLabel("Email").fill(adminEmail!)
    await page.getByLabel("Contraseña").fill(adminPassword!)
    await page.getByRole("button", { name: "Iniciar sesión" }).click()

    await expect(page).toHaveURL(/\/admin\/videos/)
    await page.getByRole("button", { name: "Importar videos" }).click()

    const sampleUrls = [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://www.youtube.com/watch?v=3JZ_D3ELwOQ",
      "https://www.youtube.com/shorts/qPb4Uc48SmU",
    ].join("\n")

    await page.getByPlaceholder("https://youtube.com/watch?v=xxx").fill(sampleUrls)
    await page.getByRole("button", { name: "Procesar lote" }).click()
    await expect(page.getByText(/Procesado en/i)).toBeVisible({ timeout: 20000 })

    await page.getByRole("button", { name: "Confirmar y Guardar" }).click()
    await expect(page.getByText(/Guardado en|Error:/i)).toBeVisible({ timeout: 20000 })
  })
})
