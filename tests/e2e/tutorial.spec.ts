import { test, expect, type Page } from "@playwright/test";
async function open(page: Page, accept = false) {
  await page.goto("/manual");
  await page
    .getByRole("button", {
      name: accept ? "Aceitar todos" : "Rejeitar opcionais",
      exact: true,
    })
    .click();
  await expect(
    page.locator('.rapha-launcher [data-pose="pensando"]'),
  ).toBeVisible();
}
async function start(page: Page) {
  await page
    .getByRole("button", { name: "Iniciar tutorial", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("Olá, eu sou o Rapha!");
  await page
    .getByRole("button", { name: "Vamos começar", exact: true })
    .click();
  await expect(
    page.locator('.vertice-tour [data-pose="apontando"]'),
  ).toBeVisible();
  await expect(page.locator(".driver-popover-progress-text")).toHaveText(
    "Etapa 1 de 11",
  );
}
test("Rapha: cancelamento, teclado e retorno de foco sem persistência", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await start(page);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".driver-popover-progress-text")).toHaveText(
    "Etapa 2 de 11",
  );
  await page.getByRole("button", { name: "Voltar", exact: true }).click();
  await expect(page.locator(".driver-popover-progress-text")).toHaveText(
    "Etapa 1 de 11",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator(".driver-overlay")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Iniciar tutorial", exact: true }),
  ).toBeFocused();
  await expect(
    page.getByText("Parabéns! Você concluiu o tutorial."),
  ).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((k) => /tutorial|rapha/i.test(k)),
    ),
  ).toEqual([]);
  expect(errors).toEqual([]);
});
for (const mobile of [false, true])
  test(`Rapha: conclusão, reinício e layout ${mobile ? "mobile" : "desktop"}`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width: mobile ? 390 : 1440,
      height: mobile ? 844 : 1000,
    });
    if (mobile) await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, true);
    await page.evaluate(() => {
      document.body.className = "p-type p-dark-mode";
    });
    await start(page);
    for (let i = 1; i <= 11; i++) {
      await expect(page.locator(".driver-popover-progress-text")).toHaveText(
        `Etapa ${i} de 11`,
      );
      const box = await page.locator(".vertice-tour").boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(mobile ? 391 : 1441);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
      await page
        .getByRole("button", {
          name: i === 11 ? "Finalizar" : "Próximo",
          exact: true,
        })
        .click();
    }
    await expect(page.getByRole("dialog")).toContainText(
      "Parabéns! Você concluiu o tutorial.",
    );
    await expect(
      page.locator('.rapha-dialog [data-pose="joinha"]'),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Reiniciar tutorial", exact: true })
      .click();
    await expect(page.locator(".driver-popover-progress-text")).toHaveText(
      "Etapa 1 de 11",
    );
    await page
      .getByRole("button", { name: "Encerrar tutorial", exact: true })
      .click();
    await expect(page.locator(".driver-overlay")).toHaveCount(0);
    expect(
      await page.evaluate(() =>
        Object.keys(localStorage).filter((k) => /tutorial|rapha/i.test(k)),
      ),
    ).toEqual([]);
  });
test("Rapha: apresentação acessível, não inicia sozinho e permite recusar", async ({
  page,
}) => {
  await open(page);
  await expect(page.locator(".driver-overlay")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Iniciar tutorial", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Vamos começar", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    page.getByRole("button", { name: "Agora não", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Iniciar tutorial", exact: true }),
  ).toBeFocused();
});
