import { expect, test } from "@playwright/test";

async function abrirArmarios(page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Ver armários" }).click();
  await expect(page.getByText("Carregando armários...")).toBeHidden();
}

async function reservar(page, numero, matricula) {
  await page
    .getByRole("button", { name: `Armário ${numero}, disponível` })
    .click();
  const janela = page.getByRole("dialog", { name: "Realizar reserva" });
  await janela.getByLabel("Nome completo").fill("Matheus");
  await janela.getByLabel("Matrícula").fill(matricula);
  await janela.getByLabel("O que você vai guardar").fill("Notebook");
  await janela.getByRole("button", { name: "Confirmar reserva" }).click();
  return janela;
}

test("abre a tela de boas-vindas do GuardAqui-INATEL", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Bem-vindo ao GuardAqui-INATEL" }),
  ).toBeVisible();
});

test("a reserva fica salva no banco, mesmo depois de recarregar", async ({
  page,
}) => {
  await abrirArmarios(page);
  await reservar(page, 7, "2025");
  await expect(
    page.getByRole("button", { name: "Armário 7, reservado" }),
  ).toBeVisible();

  await abrirArmarios(page);
  await expect(
    page.getByRole("button", { name: "Armário 7, reservado" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Minha reserva" }).click();
  await page.getByLabel("Matrícula").fill("2025");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByRole("heading", { name: "Armário 7" })).toBeVisible();

  await page.getByRole("button", { name: "Cancelar reserva" }).click();
  await page.getByRole("button", { name: "Confirmar cancelamento" }).click();
  await expect(
    page.getByText("Nenhuma reserva para essa matrícula."),
  ).toBeVisible();

  await abrirArmarios(page);
  await expect(
    page.getByRole("button", { name: "Armário 7, disponível" }),
  ).toBeVisible();
});

test("mostra a mensagem da API quando a matrícula já tem reserva", async ({
  page,
}) => {
  await abrirArmarios(page);
  await reservar(page, 8, "3030");
  await expect(
    page.getByRole("button", { name: "Armário 8, reservado" }),
  ).toBeVisible();

  const janela = await reservar(page, 9, "3030");

  await expect(janela.getByRole("alert")).toHaveText(
    "Essa matrícula já tem uma reserva",
  );
  await expect(janela.getByLabel("Matrícula")).toHaveValue("3030");
});
