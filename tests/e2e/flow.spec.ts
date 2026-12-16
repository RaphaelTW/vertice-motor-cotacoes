import { test, expect } from "@playwright/test";
test("laboratório: P01, personalização, proposta e temas", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/laboratorio");
  await page.getByRole("button", { name: "Aceitar todos" }).click();
  await expect(
    page.getByRole("heading", { name: "Visão geral" }),
  ).toBeVisible();
  await page.screenshot({
    path: "public/manual/inicio-claro.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Nova negociação", exact: true })
    .first()
    .click();
  await page.getByLabel("Carregar caso oficial").selectOption("P01");
  await page.getByRole("button", { name: "Continuar para o veículo" }).click();
  await page.getByRole("button", { name: "Encontrar proteção" }).click();
  await expect(
    page.getByText("R$ 275,05", { exact: false }).first(),
  ).toBeVisible();
  await expect(
    page.getByText("R$ 329,05", { exact: false }).first(),
  ).toBeVisible();
  await page.screenshot({ path: "public/manual/planos.png", fullPage: true });
  await page.getByLabel("Cupom de desconto").selectOption("10");
  await expect(
    page.getByText("R$ 296,15", { exact: false }).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Visualizar proposta" }).click();
  await expect(
    page.getByRole("heading", { name: /Sua tranquilidade tem plano/ }),
  ).toBeVisible();
  await expect(
    page.getByText("PRÉVIA DA PROPOSTA", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Voltar para a cotação" }).click();
  await page
    .getByRole("button", { name: "Ajustes", exact: true })
    .first()
    .click();
  await page.getByText("Escuro", { exact: true }).click();
  await expect(page.locator("body")).toHaveClass(/p-dark-mode/);
  await page.reload();
  await expect(page.locator("body")).toHaveClass(/p-dark-mode/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "public/manual/inicio-escuro-mobile.png",
    fullPage: false,
  });
  await expect(
    page.getByRole("navigation", { name: "Navegação móvel" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});

test("consentimento: rejeição, escolha temporária, aceitação e revogação", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/laboratorio");
  await expect(
    page.getByRole("button", { name: "Rejeitar opcionais" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("vertice.appearance")),
  ).toBeNull();
  await page.getByRole("button", { name: "Rejeitar opcionais" }).click();
  await page
    .getByRole("button", { name: "Ajustes", exact: true })
    .first()
    .click();
  await page.getByText("Escuro", { exact: true }).click();
  await expect(page.locator("body")).toHaveClass(/p-dark-mode/);
  expect(
    await page.evaluate(() => localStorage.getItem("vertice.appearance")),
  ).toBeNull();
  await page.reload();
  await expect(page.locator("body")).toHaveClass(/p-auto-dark-mode/);
  await page
    .getByRole("button", { name: "Ajustes", exact: true })
    .first()
    .click();
  await page.getByText("Escuro", { exact: true }).click();
  await page.getByRole("button", { name: "Aceitar todos" }).click();
  expect(
    await page.evaluate(() => localStorage.getItem("vertice.appearance")),
  ).toBe("dark");
  await page.reload();
  await expect(page.locator("body")).toHaveClass(/p-dark-mode/);
  const second = await context.newPage();
  await second.goto("/laboratorio");
  await expect(second.locator("body")).toHaveClass(/p-dark-mode/);
  await page
    .getByRole("button", { name: "Ajustes", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Revogar consentimento" }).click();
  await expect(second.locator("body")).toHaveClass(/p-auto-dark-mode/);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Rejeitar opcionais" }),
  ).toBeVisible();
});

test("preferências personalizadas e documentos públicos", async ({
  page,
  request,
}) => {
  await page.goto("/laboratorio");
  await page.getByRole("button", { name: "Personalizar preferências" }).click();
  await page.getByLabel("Salvar estado do menu").check();
  await page.getByRole("button", { name: "Salvar preferências" }).click();
  await page.getByRole("button", { name: "Recolher menu lateral" }).click();
  expect(
    await page.evaluate(() => localStorage.getItem("vertice.sidebar-closed")),
  ).toBe("1");
  expect(
    await page.evaluate(() => localStorage.getItem("vertice.appearance")),
  ).toBeNull();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Expandir menu lateral" }),
  ).toBeVisible();
  await page.goto("/cookies");
  await expect(
    page.getByRole("heading", { name: "Política de Cookies e preferências" }),
  ).toBeVisible();
  await page.goto("/termos");
  await expect(
    page.getByRole("heading", { name: "Termos de Uso" }),
  ).toBeVisible();
  const proposal = await request.get("/p/token-invalido");
  expect(proposal.headers()["cache-control"]).toContain("no-store");
  const response = await request.get("/cookies");
  expect(response.headers()["content-security-policy"]).toContain("script-src");
});
test("páginas públicas e proteção da API", async ({ page, request }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Mais proteção. Menos complicação." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Rejeitar opcionais" }).focus();
  await page.keyboard.press("Enter");
  await expect(
    page
      .getByRole("button", { name: "Entrar na Vértice" })
      .or(page.getByRole("link", { name: "Configurar ambiente" })),
  ).toBeVisible();
  await page.goto("/design-system");
  await expect(
    page.getByRole("heading", { name: "Índice completo de classes" }),
  ).toBeVisible();
  await page.getByLabel("Buscar classe").fill("p-tab-bar");
  await expect(page.getByText("p-tab-bar", { exact: true })).toBeVisible();
  await page.goto("/manual");
  await expect(
    page.getByRole("heading", { name: /Da conversa à proteção/ }),
  ).toBeVisible();
  await page.goto("/p/token-invalido");
  await expect(page.getByText("404")).toBeVisible();
  const result = await request.post("/api/quote", { data: {} });
  expect(result.status()).toBe(401);
});

test("manual e documentos públicos não alargam a tela do celular", async ({
  page,
}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of [
      "/manual",
      "/privacidade",
      "/cookies",
      "/termos",
      "/design-system",
    ]) {
      await page.goto(route);
      await expect(page.locator(".manual-page .brand-logo")).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        `${width}px ${route}`,
      ).toBeTruthy();
    }
  }
});
