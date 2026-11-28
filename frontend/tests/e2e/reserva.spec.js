import { expect, test } from "@playwright/test";

test("abre a tela de boas-vindas do GuardAqui-INATEL", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Bem-vindo ao GuardAqui-INATEL" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ver armários" }),
  ).toBeVisible();
});

test("reserva, consulta e cancela um armário", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Ver armários" }).click();

  await page.getByRole("button", { name: "Armário 7, disponível" }).click();
  const janela = page.getByRole("dialog", { name: "Realizar reserva" });
  await janela.getByLabel("Nome completo").fill("Matheus");
  await janela.getByLabel("Matrícula").fill("2025");
  await janela.getByLabel("O que você vai guardar").fill("Notebook");
  await janela.getByRole("button", { name: "Confirmar reserva" }).click();

  await expect(page.getByRole("status")).toHaveText(/Armário 7 reservado/);
  await expect(
    page.getByRole("button", { name: "Armário 7, reservado" }),
  ).toBeDisabled();

  await page.getByRole("button", { name: "Minha reserva" }).click();
  await page.getByLabel("Matrícula").fill("2025");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByRole("heading", { name: "Armário 7" })).toBeVisible();
  await expect(page.getByText("Matheus")).toBeVisible();

  await page.getByRole("button", { name: "Cancelar reserva" }).click();
  await page.getByRole("button", { name: "Confirmar cancelamento" }).click();
  await expect(
    page.getByText("Nenhuma reserva para essa matrícula."),
  ).toBeVisible();
});
