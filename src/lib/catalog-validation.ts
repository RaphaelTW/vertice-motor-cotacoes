import type { Catalog } from "./engine";

export function validateCatalog(d: Catalog) {
  const integer = (n: unknown) =>
    typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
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
  for (const p of d.planos)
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
  for (const t of d.tabelas) {
    if (
      !d.regionais.some((r) => r.id === t.regional) ||
      !d.listas_de_veiculos[t.lista_de_veiculos] ||
      !/^\d{4}-\d{2}-\d{2}$/.test(t.vigente_de) ||
      (t.vigente_ate && t.vigente_ate < t.vigente_de) ||
      !integer(t.adesao_padrao_centavos)
    )
      throw new Error(
        "Confira a regional, lista, vigência e adesão da tabela.",
      );
    for (const f of t.faixas)
      if (
        !integer(f.fipe_de_centavos) ||
        !integer(f.fipe_ate_centavos) ||
        f.fipe_de_centavos > f.fipe_ate_centavos ||
        Object.values(f.mensalidades).some((n) => !integer(n)) ||
        (f.adesao_centavos != null && !integer(f.adesao_centavos))
      )
        throw new Error("Faixa de preço inválida.");
  }
}
