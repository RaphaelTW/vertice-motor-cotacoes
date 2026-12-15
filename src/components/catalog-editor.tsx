"use client";
import { useState } from "react";
import { browserDb } from "../lib/supabase";
import type { Catalog } from "../lib/engine";
import { Notice, primary } from "./ui";
const sections = [
  ["regionais", "Regionais"],
  ["bases", "Bases"],
  ["servicos", "Serviços"],
  ["adicionais", "Adicionais"],
  ["planos", "Planos"],
  ["tabelas", "Tabelas de preços"],
] as const;
export function CatalogEditor({
  catalog,
  onChange,
}: {
  catalog: Catalog;
  onChange: (c: Catalog) => void;
}) {
  const [section, setSection] =
      useState<(typeof sections)[number][0]>("regionais"),
    [value, setValue] = useState(JSON.stringify(catalog.regionais, null, 2)),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function save() {
    setMessage("");
    setBusy(true);
    try {
      const parsed = JSON.parse(value);
      if (
        !Array.isArray(parsed) ||
        !parsed.length ||
        parsed.some(
          (x) => !x || typeof x.id !== "string" || typeof x.nome !== "string",
        )
      )
        throw new Error("Use uma lista de registros com id e nome.");
      const next = { ...catalog, [section]: parsed };
      validateCatalog(next);
      const { error } = await browserDb()
        .from("catalog")
        .update({ data: next, updated_at: new Date().toISOString() })
        .eq("id", 1);
      if (error) throw error;
      onChange(next);
      setMessage(
        "Configuração salva. As cotações já emitidas continuam iguais.",
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="surface catalog-editor">
      <span className="eyebrow">EXCLUSIVO DO ADMINISTRADOR</span>
      <h2>Configuração da operação</h2>
      <p className="muted">
        Edite os registros em JSON. Valores monetários em centavos inteiros. A
        lista de veículos permanece importada.
      </p>
      <div className="p-segmented p-segmented-touch editor-tabs">
        {sections.map(([key, label]) => (
          <button
            className={"p-segment " + (section === key ? "selected" : "")}
            aria-pressed={section === key}
            key={key}
            onClick={() => {
              setSection(key);
              setValue(JSON.stringify(catalog[key], null, 2));
              setMessage("");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="form-field">
        <span>{sections.find((s) => s[0] === section)?.[1]}</span>
        <textarea
          className="p-field"
          rows={18}
          value={value}
          spellCheck={false}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <button className={primary} disabled={busy} onClick={() => void save()}>
        {busy ? "Salvando…" : "Salvar configuração"}
      </button>
      {message && <Notice>{message}</Notice>}
      <p className="muted">
        Usuários e perfis: crie acessos no painel Supabase Authentication e
        defina o perfil na tabela profiles. O cadastro público fica
        desabilitado.
      </p>
    </section>
  );
}
function validateCatalog(d: Catalog) {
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
