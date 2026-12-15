"use client";
import { useState } from "react";
import {
  House,
  FileText,
  Gear,
  Check,
  ShieldCheck,
} from "@phosphor-icons/react";
import { Brand, Field, Select, primary, secondary } from "./ui";
import { AppearancePicker } from "./appearance";
export function DesignSystem({ classes }: { classes: string[] }) {
  const [query, setQuery] = useState(""),
    [on, setOn] = useState(true),
    [tab, setTab] = useState(0);
  return (
    <main className="manual-page design-preview">
      <Brand />
      <span className="eyebrow">BIBLIOTECA VISUAL</span>
      <h1>Familiar por natureza.</h1>
      <p>
        O pacote completo Puppertino 2.0 está carregado. Os componentes usados
        no Vértice aparecem abaixo. Este índice lista todas as {classes.length}{" "}
        classes disponíveis no CSS oficial, inclusive variantes e componentes
        que não fazem parte do fluxo comercial.
      </p>
      <div className="design-grid">
        <section className="surface">
          <h2>Botões</h2>
          <button className={primary} onClick={() => setOn(!on)}>
            <ShieldCheck /> {on ? "Proteção ativa" : "Ativar proteção"}
          </button>
          <button className={secondary} onClick={() => setOn(!on)}>
            Alternar estado
          </button>
          <button className="p-button p-button-touch" disabled>
            Indisponível
          </button>
        </section>
        <section className="surface">
          <h2>Aparência</h2>
          <AppearancePicker />
          <label className="extra-row">
            <span>Notificações de exemplo</span>
            <span className="p-switch p-switch-touch">
              <input
                type="checkbox"
                checked={on}
                onChange={(e) => setOn(e.target.checked)}
              />
              <span className="p-switch-slider" />
            </span>
          </label>
          <progress
            className="p-progress p-progress-touch"
            value={on ? 75 : 25}
            max="100"
            aria-label="Progresso de exemplo"
          />
        </section>
        <section className="surface">
          <h2>Formulários</h2>
          <Field label="Nome" name="example-name" placeholder="Seu nome" />
          <Select label="Plano">
            <option>Essencial</option>
            <option>Principal</option>
          </Select>
          <label className="p-checkbox">
            <input type="checkbox" />
            <span /> Desejo receber uma proposta
          </label>
        </section>
        <section className="surface">
          <h2>Listas</h2>
          <ul className="p-list p-list-touch p-list-inset">
            <li className="p-list-row">
              <span className="p-list-label">
                <span className="p-list-title">Proteção veicular</span>
                <span className="p-list-subtitle">
                  Um caminho mais tranquilo
                </span>
              </span>
              <Check />
            </li>
            <li className="p-list-row">
              <span className="p-list-label">
                <span className="p-list-title">Seu espaço</span>
                <span className="p-list-subtitle">Tudo em um só lugar</span>
              </span>
            </li>
          </ul>
        </section>
        <section className="surface">
          <h2>Barra de abas</h2>
          <nav className="p-tab-bar" aria-label="Exemplo de abas">
            {[House, FileText, Gear].map((Icon, i) => (
              <button
                key={i}
                className="p-tab-bar__tab"
                aria-current={tab === i ? "page" : undefined}
                onClick={() => setTab(i)}
              >
                <Icon />
                <span>{["Início", "Cotações", "Ajustes"][i]}</span>
              </button>
            ))}
          </nav>
          <p>Aba selecionada: {["Início", "Cotações", "Ajustes"][tab]}</p>
        </section>
        <section className="surface p-glass">
          <h2>Materiais</h2>
          <p>
            Superfícies translúcidas respeitam a preferência do dispositivo por
            movimento e contraste.
          </p>
          <a
            className="text-link"
            href="https://puppertino.com/docs/"
            target="_blank"
            rel="noreferrer"
          >
            Documentação oficial →
          </a>
        </section>
      </div>
      <h2>Índice completo de classes</h2>
      <Field
        label="Buscar classe"
        name="class-search"
        placeholder="Ex.: p-button, p-tab, p-modal…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="class-index">
        {classes
          .filter((c) => c.includes(query))
          .map((c) => (
            <code key={c}>{c}</code>
          ))}
      </div>
      <p>
        <a href="/">← Voltar ao Vértice</a>
      </p>
    </main>
  );
}
