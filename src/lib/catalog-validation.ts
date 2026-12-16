import type { Catalog } from "./engine";

export function validateCatalog(d: Catalog) {
  const integer = (n: unknown) =>
    typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
  const validDate = (s: unknown) =>
    typeof s === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    !Number.isNaN(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s;
  for (const key of [
    "regionais",
    "bases",
    "servicos",
    "adicionais",
    "planos",
    "tabelas",
  ] as const) {
    const ids = d[key].map((x) => x.id);
    if (new Set(ids).size !== ids.length)
      throw new Error("IDs duplicados em " + key);
  }
  const ufs = d.regionais.flatMap((r) => r.ufs);
  if (
    new Set(ufs).size !== ufs.length ||
    ufs.some((s) => !/^[A-Z]{2}$/.test(s))
  )
    throw new Error("Cada UF deve pertencer a uma única regional.");
  for (const b of d.bases)
    if (
      !b.regionais.length ||
      b.regionais.some((id) => !d.regionais.some((r) => r.id === id))
    )
      throw new Error("Regional de base inválida.");
  for (const a of d.adicionais)
    if (!integer(a.preco_centavos) || !Array.isArray(a.conflita_com))
      throw new Error("Adicional inválido.");
  for (const p of d.planos) {
    if (
      !p.regionais.length ||
      p.regionais.some((r) => !d.regionais.some((x) => x.id === r)) ||
      p.regionais.some((r) => !p.composicao[r])
    )
      throw new Error("Confira as regionais e a composição dos planos.");
    for (const [r, c] of Object.entries(p.composicao)) {
      if (
        !d.regionais.some((x) => x.id === r) ||
        c.servicos.some((s) => !d.servicos.some((x) => x.id === s.servico)) ||
        c.adicionais.some(
          (a) =>
            !d.adicionais.some((x) => x.id === a.adicional) ||
            !integer(a.preco_centavos),
        )
      )
        throw new Error("Confira a composição e as referências dos planos.");
    }
  }
  for (const t of d.tabelas) {
    if (
      !d.regionais.some((r) => r.id === t.regional) ||
      !d.listas_de_veiculos[t.lista_de_veiculos] ||
      !validDate(t.vigente_de) ||
      (t.vigente_ate !== null &&
        (!validDate(t.vigente_ate) || t.vigente_ate < t.vigente_de)) ||
      !integer(t.adesao_padrao_centavos)
    )
      throw new Error(
        "Confira a regional, lista, vigência e adesão da tabela.",
      );
    for (const f of t.faixas)
      if (
        !d.categorias.some((c) => c.id === f.categoria) ||
        !integer(f.fipe_de_centavos) ||
        !integer(f.fipe_ate_centavos) ||
        f.fipe_de_centavos > f.fipe_ate_centavos ||
        Object.entries(f.mensalidades).some(
          ([id, n]) => !d.planos.some((p) => p.id === id) || !integer(n),
        ) ||
        (f.adesao_centavos != null && !integer(f.adesao_centavos)) ||
        !f.participacao ||
        (f.participacao.tipo === "fixa"
          ? !integer(f.participacao.centavos)
          : f.participacao.tipo === "percentual"
            ? !integer(f.participacao.bps) || f.participacao.bps! > 10000
            : true) ||
        typeof f.cobra_rastreador !== "boolean"
      )
        throw new Error("Faixa de preço inválida.");
    for (const categoria of new Set(t.faixas.map((f) => f.categoria))) {
      const faixas = t.faixas
        .filter((f) => f.categoria === categoria)
        .sort((a, b) => a.fipe_de_centavos - b.fipe_de_centavos);
      if (
        faixas.some(
          (f, index) =>
            index > 0 &&
            f.fipe_de_centavos <= faixas[index - 1].fipe_ate_centavos,
        )
      )
        throw new Error("Faixas de preço sobrepostas na mesma categoria.");
    }
  }
}
