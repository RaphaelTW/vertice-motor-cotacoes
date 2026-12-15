import { test } from "node:test";
import assert from "node:assert/strict";
import data from "../data/dados.json";
import {
  calculate,
  roundHalfUp,
  type Catalog,
  type QuoteInput,
} from "../src/lib/engine";
const catalog = data as unknown as Catalog;
function subset(actual: unknown, expected: unknown, path = "result") {
  if (Array.isArray(expected)) {
    assert.ok(Array.isArray(actual), path);
    assert.equal(actual.length, expected.length, path);
    expected.forEach((v, k) => subset(actual[k], v, path + "." + k));
  } else if (expected && typeof expected === "object") {
    for (const [k, v] of Object.entries(expected))
      subset((actual as Record<string, unknown>)[k], v, path + "." + k);
  } else assert.deepEqual(actual, expected, path);
}
for (const c of data.casos_de_conferencia.casos)
  test(c.id + " " + c.titulo, () =>
    subset(calculate(c.entrada as QuoteInput, catalog), c.esperado),
  );
const input = data.casos_de_conferencia.casos[0].entrada as QuoteInput;
test("Arredondamento exato de meio centavo", () =>
  assert.equal(roundHalfUp(2580150, 700, 10000), 180611));
for (const [name, patch, code] of [
  ["UF obrigatória", { uf: "" }, "uf_obrigatoria"],
  ["Base inválida", { base: "inexistente" }, "base_inexistente"],
  ["Cupom inválido", { cupom_pct: 7 }, "entrada_invalida"],
  ["Dinheiro fracionado", { valor_fipe_centavos: 1.5 }, "entrada_invalida"],
  ["Data impossível", { data: "2026-02-30" }, "entrada_invalida"],
  ["Adesão negativa", { adesoes: { principal: -1 } }, "entrada_invalida"],
  ["Plano inválido", { plano: "motocicleta" }, "plano_indisponivel"],
] as const)
  test(name, () =>
    assert.equal(
      (
        calculate({ ...input, ...patch } as QuoteInput, catalog) as {
          codigo: string;
        }
      ).codigo,
      code,
    ),
  );
test("Conflitos configurados", () => {
  const custom = structuredClone(catalog);
  custom.adicionais[0].conflita_com = [custom.adicionais[1].id];
  assert.equal(
    (
      calculate(
        {
          ...input,
          adicionais: {
            principal: [custom.adicionais[0].id, custom.adicionais[1].id],
          },
        },
        custom,
      ) as { codigo: string }
    ).codigo,
    "adicionais_conflitantes",
  );
});
test("Adesão pode ser zero sem alterar mensalidade", () => {
  const r = calculate({ ...input, adesoes: { principal: 0 } }, catalog);
  assert.equal(r.status, "ok");
  if (r.status === "ok") {
    assert.equal(r.adesao_final_centavos, 0);
    assert.equal(r.planos[1].mensalidade_final_centavos, 32905);
  }
});
