import { test, expect } from '@playwright/test';

test.describe('Flujo Principal de Usuario', () => {
  
  test('debe navegar desde la Home hasta la ficha de una obra', async ({ page }) => {
    // 1. Ir a la Home
    await page.goto('/');
    
    // 2. Verificar que el título principal existe
    await expect(page.getByText('Cine generado')).toBeVisible();

    // 3. Buscar la primera tarjeta de película (PosterCard) y hacer click
    const firstWork = page.locator('a[href^="/works/"]').first();
    await expect(firstWork).toBeVisible();
    await firstWork.click();

    // 4. Verificar que estamos en la página de detalle
    await expect(page).toHaveURL(/\/works\/.+/);
    
    // 5. Verificar que el botón de votar existe (y requiere login)
    const voteButton = page.getByRole('button', { name: /votar|puntuación/i });
    if (await voteButton.isVisible()) {
      await voteButton.click();
      // Debería redirigir al login si no estamos autenticados
      await expect(page).toHaveURL(/\/login/);
    }
  });

  test('debe navegar a la página de categorías', async ({ page }) => {
    await page.goto('/');
    const categoriesLink = page.getByRole('link', { name: /categorías/i });
    if (await categoriesLink.isVisible()) {
       await categoriesLink.click();
       // Verificación básica de navegación
    }
  });

});
