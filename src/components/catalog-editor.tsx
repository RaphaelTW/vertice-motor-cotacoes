"use client";
import { useState } from "react";
import type { Catalog } from "../lib/engine";
import { validateCatalog } from "../lib/catalog-validation";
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
  revision,
  onChange,
}: {
  catalog: Catalog;
  revision: number;
  onChange: (c: Catalog, revision: number) => void;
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
      const response = await fetch("/api/catalog", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ catalog: next, revision }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      onChange(next, body.revision);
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
