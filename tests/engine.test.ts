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

test("A virada de vigência do Sudeste ocorre em 30/09/2026", () => {
  const reference = data.casos_de_conferencia.casos.find(
    (c) => c.id === "P08",
  )!;
  const earlier = calculate(
    { ...(reference.entrada as QuoteInput), data: "2026-09-29" },
    catalog,
  );
  const later = calculate(
    { ...(reference.entrada as QuoteInput), data: "2026-09-30" },
    catalog,
  );
  assert.equal(earlier.status, "ok");
  assert.equal(later.status, "ok");
  if (earlier.status === "ok" && later.status === "ok") {
    assert.equal(earlier.tabela, "sudeste-2026-09-18");
    assert.equal(later.tabela, "sudeste-2026-09-30");
  }
});

test("O centavo acima da primeira faixa entra na segunda", () => {
  const reference = data.casos_de_conferencia.casos.find(
    (c) => c.id === "P02",
  )!;
  const result = calculate(
    { ...(reference.entrada as QuoteInput), valor_fipe_centavos: 1500001 },
    catalog,
  );
  assert.equal(result.status, "ok");
  if (result.status === "ok")
    assert.deepEqual(result.faixa, [1500001, 2500000]);
});

test("Motocicleta acima do teto de R$ 80 mil fica fora da tabela", () => {
  const reference = data.casos_de_conferencia.casos.find(
    (c) => c.id === "P05",
  )!;
  const result = calculate(
    { ...(reference.entrada as QuoteInput), valor_fipe_centavos: 8000001 },
    catalog,
  );
  assert.equal(result.status, "fora_da_tabela");
  if (result.status === "fora_da_tabela") {
    assert.equal(result.motivo, "acima_do_teto");
    assert.equal(result.teto_centavos, 8000000);
  }
});

test("Base de uma regional dispensa UF e rejeita UF fora da base", () => {
  const custom = structuredClone(catalog);
  const reference = data.casos_de_conferencia.casos.find(
    (c) => c.id === "P03",
  )!;
  custom.bases.find((b) => b.id === reference.entrada.base)!.regionais = [
    "nordeste",
  ];
  const withoutUf = calculate(
    { ...(reference.entrada as QuoteInput), uf: undefined },
    custom,
  );
  assert.equal(withoutUf.status, "ok");
  if (withoutUf.status === "ok") assert.equal(withoutUf.regional, "nordeste");
  const wrongUf = calculate(
    { ...(reference.entrada as QuoteInput), uf: "SP" },
    custom,
  );
  assert.equal(wrongUf.status, "erro");
  if (wrongUf.status === "erro")
    assert.equal(wrongUf.codigo, "regional_fora_da_base");
});

test("Ano anterior ao mínimo da marca fica fora da tabela", () => {
  const reference = data.casos_de_conferencia.casos.find(
    (c) => c.id === "P02",
  )!;
  const result = calculate(
    {
      ...(reference.entrada as QuoteInput),
      marca: "FORD",
      modelo: "COURIER 1.3I/FURGÃO",
      ano_modelo: 1992,
    },
    catalog,
  );
  assert.equal(result.status, "fora_da_tabela");
  if (result.status === "fora_da_tabela") {
    assert.equal(result.motivo, "ano_nao_coberto");
    assert.equal(result.cobre_desde, 1993);
  }
});

test("Categoria sem mensalidades sinaliza erro de configuração", () => {
  const custom = structuredClone(catalog);
  const reference = data.casos_de_conferencia.casos.find(
    (c) => c.id === "P02",
  )!;
  const range = custom.tabelas
    .find((t) => t.id === "sul-2026-09-30")!
    .faixas.find(
      (f) => f.categoria === "carro" && f.fipe_ate_centavos === 1500000,
    )!;
  range.mensalidades = {};
  const result = calculate(reference.entrada as QuoteInput, custom);
  assert.equal(result.status, "erro");
  if (result.status === "erro")
    assert.equal(result.codigo, "sem_plano_na_faixa");
});
