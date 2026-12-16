import { test } from "node:test";
import assert from "node:assert/strict";
import data from "../data/dados.json";
import { validateCatalog } from "../src/lib/catalog-validation";
import type { Catalog } from "../src/lib/engine";

const catalog = data as unknown as Catalog;

test("O catálogo oficial completo é válido", () => {
  assert.doesNotThrow(() => validateCatalog(catalog));
});

test("Participação percentual sem taxa não pode quebrar a cotação", () => {
  const altered = structuredClone(catalog);
  altered.tabelas[0].faixas[0].participacao = { tipo: "percentual" };
  assert.throws(() => validateCatalog(altered), /Faixa de preço inválida/);
});

test("Faixas sobrepostas não podem mudar o preço pela ordem do JSON", () => {
  const altered = structuredClone(catalog);
  const first = altered.tabelas[0].faixas[0];
  const next = altered.tabelas[0].faixas.find(
    (f) =>
      f.categoria === first.categoria &&
      f.fipe_de_centavos > first.fipe_de_centavos,
  );
  assert.ok(next);
  next.fipe_de_centavos = first.fipe_ate_centavos;
  assert.throws(() => validateCatalog(altered), /Faixas de preço sobrepostas/);
});

test("Plano ofertado sem composição regional não pode omitir serviços", () => {
  const altered = structuredClone(catalog);
  delete altered.planos[0].composicao[altered.planos[0].regionais[0]];
  assert.throws(() => validateCatalog(altered), /composição dos planos/);
});
