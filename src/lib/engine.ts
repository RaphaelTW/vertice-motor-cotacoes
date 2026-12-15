export type QuoteInput = {
  data: string;
  base: string;
  uf?: string;
  tipo: "carro" | "moto" | "caminhao";
  marca: string;
  modelo: string;
  ano_modelo?: number;
  valor_fipe_centavos: number;
  plano?: string;
  adicionais?: Record<string, string[]>;
  adesoes?: Record<string, number>;
  cupom_pct?: number;
};
export type Catalog = {
  regionais: { id: string; nome: string; ufs: string[] }[];
  bases: { id: string; nome: string; regionais: string[] }[];
  categorias: { id: string; tipo_veiculo: string; desempate: number }[];
  servicos: { id: string; nome: string }[];
  adicionais: {
    id: string;
    nome: string;
    preco_centavos: number;
    conflita_com: string[];
  }[];
  planos: {
    id: string;
    nome: string;
    descricao: string;
    ordem: number;
    regionais: string[];
    composicao: Record<
      string,
      {
        servicos: { servico: string; detalhe?: string }[];
        adicionais: { adicional: string; preco_centavos: number }[];
      }
    >;
  }[];
  tabelas: {
    id: string;
    nome: string;
    regional: string;
    vigente_de: string;
    vigente_ate: string | null;
    adesao_padrao_centavos: number;
    lista_de_veiculos: string;
    faixas: {
      categoria: string;
      fipe_de_centavos: number;
      fipe_ate_centavos: number;
      adesao_centavos: number | null;
      participacao: { tipo: string; centavos?: number; bps?: number };
      cobra_rastreador: boolean;
      mensalidades: Record<string, number>;
    }[];
  }[];
  listas_de_veiculos: Record<
    string,
    Record<
      string,
      {
        marca: string;
        ano_minimo: number | null;
        familias: string[];
        versoes: string[];
      }[]
    >
  >;
};
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
export const roundHalfUp = (
  value: number,
  multiplier: number,
  divisor: number,
) =>
  Number(
    (BigInt(value) * BigInt(multiplier) * 2n + BigInt(divisor)) /
      (BigInt(divisor) * 2n),
  );
export const money = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    n / 100,
  );
export const reasons: Record<string, string> = {
  nao_coberto: "Sem plano disponível para esse veículo",
  ano_nao_coberto: "Ano do veículo não coberto",
  sem_faixa: "Categoria sem faixa de preço",
  acima_do_teto: "Valor FIPE acima do teto da categoria",
  base_inexistente: "Base inexistente",
  uf_obrigatoria: "Escolha o estado de circulação",
  uf_sem_regional: "Estado sem regional",
  regional_fora_da_base: "Esta base não atende a regional",
  sem_tabela_vigente: "Nenhuma tabela vigente nesta data",
  sem_plano_na_faixa: "Nenhum plano na faixa",
  plano_indisponivel: "Plano indisponível",
  adicionais_conflitantes: "Os adicionais selecionados se excluem",
  entrada_invalida: "Confira os dados informados",
};
export function calculate(i: QuoteInput, d: Catalog) {
  const error = (codigo: string) => ({
    status: "erro" as const,
    codigo,
    mensagem: reasons[codigo],
  });
  if (
    !i ||
    !/^\d{4}-\d{2}-\d{2}$/.test(i.data) ||
    !Number.isFinite(Date.parse(i.data)) ||
    new Date(i.data).toISOString().slice(0, 10) !== i.data ||
    !["carro", "moto", "caminhao"].includes(i.tipo) ||
    !Number.isSafeInteger(i.valor_fipe_centavos) ||
    i.valor_fipe_centavos < 0 ||
    i.valor_fipe_centavos > 100000000000 ||
    !i.marca?.trim() ||
    !i.modelo?.trim() ||
    (i.ano_modelo !== undefined &&
      (!Number.isInteger(i.ano_modelo) ||
        i.ano_modelo < 1900 ||
        i.ano_modelo > 2200)) ||
    (i.cupom_pct !== undefined && ![0, 5, 10, 15].includes(i.cupom_pct)) ||
    Object.values(i.adesoes ?? {}).some(
      (n) => !Number.isSafeInteger(n) || n < 0 || n > 100000000000,
    )
  )
    return error("entrada_invalida");
  const base = d.bases.find((b) => b.id === i.base);
  if (!base) return error("base_inexistente");
  const regional = i.uf?.trim()
    ? d.regionais.find((r) => r.ufs.includes(i.uf!.trim().toUpperCase()))
    : base.regionais.length === 1
      ? d.regionais.find((r) => r.id === base.regionais[0])
      : undefined;
  if (!regional)
    return error(i.uf?.trim() ? "uf_sem_regional" : "uf_obrigatoria");
  if (!base.regionais.includes(regional.id))
    return error("regional_fora_da_base");
  const tabela = d.tabelas
    .filter(
      (t) =>
        t.regional === regional.id &&
        t.vigente_de <= i.data &&
        (!t.vigente_ate || i.data <= t.vigente_ate),
    )
    .sort((a, b) => b.vigente_de.localeCompare(a.vigente_de))[0];
  if (!tabela) return error("sem_tabela_vigente");
  let category: string | null = i.tipo === "caminhao" ? "caminhao" : null,
    minimum: number | null = null;
  if (!category) {
    const matches: {
      id: string;
      exact: boolean;
      length: number;
      rank: number;
      minimum: number | null;
    }[] = [];
    for (const c of d.categorias.filter((c) => c.tipo_veiculo === i.tipo)) {
      for (const brand of d.listas_de_veiculos[tabela.lista_de_veiculos]?.[
        c.id
      ] ?? []) {
        if (normalize(brand.marca) !== normalize(i.marca)) continue;
        const exact = brand.versoes.some(
          (v) => normalize(v) === normalize(i.modelo),
        );
        const lengths = brand.familias
          .filter((v) => normalize(i.modelo).startsWith(normalize(v)))
          .map((v) => normalize(v).length);
        if (exact || lengths.length)
          matches.push({
            id: c.id,
            exact,
            length: Math.max(0, ...lengths),
            rank: c.desempate,
            minimum: brand.ano_minimo,
          });
      }
    }
    matches.sort(
      (a, b) =>
        Number(b.exact) - Number(a.exact) ||
        (a.exact ? 0 : b.length - a.length) ||
        a.rank - b.rank,
    );
    category = matches[0]?.id ?? null;
    minimum = matches[0]?.minimum ?? null;
  }
  const common = {
    regional: regional.id,
    tabela: tabela.id,
    categoria: category,
  };
  const outside = (
    motivo: string,
    teto_centavos: number | null = null,
    cobre_desde: number | null = null,
  ) => ({
    status: "fora_da_tabela" as const,
    ...common,
    motivo,
    mensagem: reasons[motivo],
    teto_centavos,
    cobre_desde,
    planos: [],
  });
  if (!category) return outside("nao_coberto");
  if (minimum && i.ano_modelo && i.ano_modelo < minimum)
    return outside("ano_nao_coberto", null, minimum);
  const ranges = tabela.faixas.filter((f) => f.categoria === category);
  if (!ranges.length) return outside("sem_faixa");
  const cap = Math.max(...ranges.map((f) => f.fipe_ate_centavos));
  if (i.valor_fipe_centavos > cap) return outside("acima_do_teto", cap);
  const faixa = ranges.find(
    (f) =>
      f.fipe_de_centavos <= i.valor_fipe_centavos &&
      i.valor_fipe_centavos <= f.fipe_ate_centavos,
  );
  if (!faixa) return outside("sem_faixa");
  const available = d.planos
    .filter(
      (p) =>
        p.regionais.includes(regional.id) && faixa.mensalidades[p.id] != null,
    )
    .sort((a, b) => a.ordem - b.ordem);
  if (!available.length) return error("sem_plano_na_faixa");
  if (i.plano && !available.some((p) => p.id === i.plano))
    return error("plano_indisponivel");
  const adesao = faixa.adesao_centavos ?? tabela.adesao_padrao_centavos;
  const planos = available.map((p) => {
    const composition = p.composicao[regional.id];
    const adicionais = (composition?.adicionais ?? []).map((a) => ({
      ...a,
      nome: d.adicionais.find((x) => x.id === a.adicional)?.nome ?? a.adicional,
      marcado: (i.adicionais?.[p.id] ?? []).includes(a.adicional),
    }));
    const marked = adicionais.filter((a) => a.marcado);
    const total = marked.reduce((s, a) => s + a.preco_centavos, 0);
    const servicos = (composition?.servicos ?? []).map(
      (s) =>
        (d.servicos.find((x) => x.id === s.servico)?.nome ?? s.servico) +
        (s.detalhe ? " — " + s.detalhe : ""),
    );
    return {
      plano: p.id,
      nome: p.nome,
      descricao: p.descricao,
      selecionado: p.id === i.plano,
      servicos,
      qtd_servicos: servicos.length,
      adicionais,
      adicionais_marcados: marked.map((a) => a.adicional).sort(),
      mensalidade_original_centavos: faixa.mensalidades[p.id],
      adicionais_centavos: total,
      cupom_pct: i.cupom_pct ?? 0,
      mensalidade_final_centavos: roundHalfUp(
        faixa.mensalidades[p.id] + total,
        100 - (i.cupom_pct ?? 0),
        100,
      ),
      adesao_original_centavos: adesao,
      adesao_final_centavos: i.adesoes?.[p.id] ?? adesao,
    };
  });
  for (const p of planos) {
    if (
      p.adicionais_marcados.some((id) =>
        d.adicionais
          .find((a) => a.id === id)
          ?.conflita_com.some((id) => p.adicionais_marcados.includes(id)),
      )
    )
      return error("adicionais_conflitantes");
  }
  const date = new Date(i.data + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + 7);
  return {
    status: "ok" as const,
    ...common,
    faixa: [faixa.fipe_de_centavos, faixa.fipe_ate_centavos],
    participacao: {
      tipo: faixa.participacao.tipo,
      bps: faixa.participacao.bps ?? null,
      valor_centavos:
        faixa.participacao.tipo === "fixa"
          ? faixa.participacao.centavos!
          : roundHalfUp(i.valor_fipe_centavos, faixa.participacao.bps!, 10000),
    },
    cobra_rastreador: faixa.cobra_rastreador,
    adesao_original_centavos: adesao,
    adesao_final_centavos:
      planos.find((p) => p.selecionado)?.adesao_final_centavos ?? adesao,
    planos,
    valida_ate: date.toISOString().slice(0, 10),
  };
}
export type QuoteResult = ReturnType<typeof calculate>;
