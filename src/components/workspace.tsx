"use client";
import { useState, useEffect } from "react";
import { ThemeToggle } from "./theme-toggle";
import { version } from "../../package.json";
import {
  House,
  SquaresFour,
  Plus,
  FileText,
  Gear,
  ArrowUpRight,
  ArrowRight,
  SignOut,
  Sun,
  ShieldCheck,
  MagnifyingGlass,
  Flask,
  BookOpen,
  Users,
  List,
} from "@phosphor-icons/react";
import { browserDb, configured } from "../lib/supabase";
import { money, type Catalog, type QuoteInput } from "../lib/engine";
import { Brand, Empty, Notice, Select, primary, secondary } from "./ui";
import { Login } from "./login";
import { QuoteForm } from "./quote-form";
import { AppearancePicker } from "./appearance";
import { UserManager } from "./user-manager";
import { CatalogEditor } from "./catalog-editor";
import type { Snapshot } from "./proposal";
type Screen = "home" | "funnel" | "new" | "history" | "settings";
type Quote = {
  id: string;
  number: number;
  public_token: string;
  snapshot: Snapshot;
  created_at: string;
};
type Deal = {
  id: string;
  stage: string;
  quote_id: string;
  loss_reason?: string;
};
const menus = [
  { id: "home", label: "Visão geral", Icon: House },
  { id: "funnel", label: "Negociações", Icon: SquaresFour },
  { id: "history", label: "Cotações", Icon: FileText },
  { id: "settings", label: "Ajustes", Icon: Gear },
] as const;
const stages = ["Novo lead", "Cotação", "Em negociação", "Venda", "Perdida"];
export function Workspace({
  labCatalog,
  cases = [],
}: {
  labCatalog?: Catalog;
  cases?: { id: string; titulo: string; entrada: QuoteInput }[];
}) {
  const lab = !!labCatalog;
  const [sidebarClosed, setSidebarClosed] = useState(false);
  useEffect(() => {
    try {
      setSidebarClosed(localStorage.getItem("vertice.sidebar-closed") === "1");
    } catch {}
  }, []);
  function toggleSidebar() {
    const next = !sidebarClosed;
    setSidebarClosed(next);
    try {
      localStorage.setItem("vertice.sidebar-closed", next ? "1" : "0");
    } catch {}
  }

  const [screen, setScreen] = useState<Screen>("home"),
    [ready, setReady] = useState(lab || !configured()),
    [user, setUser] = useState<{ id: string; email?: string } | null>(null),
    [profile, setProfile] = useState<{
      name: string;
      role: string;
      phone: string;
    } | null>(null),
    [catalog, setCatalog] = useState<Catalog | null>(labCatalog ?? null),
    [quotes, setQuotes] = useState<Quote[]>([]),
    [deals, setDeals] = useState<Deal[]>([]),
    [error, setError] = useState(""),
    [search, setSearch] = useState("");
  async function refresh() {
    try {
      const db = browserDb();
      const results = await Promise.all([
        db
          .from("quotes")
          .select("*")
          .order("number", { ascending: false })
          .limit(300),
        db
          .from("deals")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(300),
      ]);
      for (const r of results) if (r.error) throw r.error;
      setQuotes(results[0].data ?? []);
      setDeals(results[1].data ?? []);
    } catch {
      setError(
        "Não foi possível carregar as negociações. Tente recarregar a página.",
      );
    }
  }
  useEffect(() => {
    if (lab || !configured()) return;
    let active = true;
    (async () => {
      try {
        const db = browserDb();
        const {
          data: { user },
          error,
        } = await db.auth.getUser();
        if (error || !user) return;
        if (!active) return;
        setUser(user);
        const [{ data: p }, { data: c, error: ce }] = await Promise.all([
          db.from("profiles").select("*").eq("id", user.id).single(),
          db.from("catalog").select("data").eq("id", 1).maybeSingle(),
        ]);
        if (!active) return;
        setProfile(p);
        setCatalog(c?.data ?? null);
        if (ce)
          setError(
            "Não foi possível carregar as tabelas. Confira a configuração do banco.",
          );
        await refresh();
      } catch {
        if (active) setError("Falha ao conectar ao ambiente.");
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [lab]);
  async function move(deal: Deal, stage: string) {
    let reason: string | null = null;
    if (stage === "Perdida") {
      reason = window.prompt("Qual o motivo da perda?");
      if (!reason?.trim()) return;
    }
    const { error } = await browserDb()
      .from("deals")
      .update({ stage, loss_reason: reason })
      .eq("id", deal.id);
    if (error) setError("Não foi possível atualizar a etapa.");
    else await refresh();
  }
  if (!ready)
    return (
      <main className="loading-screen">
        <Brand />
        <progress
          className="p-progress p-progress-touch"
          aria-label="Carregando ambiente"
        />
      </main>
    );
  if (!lab && !user) return <Login />;
  const title =
    screen === "new"
      ? "Nova negociação"
      : menus.find((m) => m.id === screen)?.label;
  const filtered = quotes.filter((q) =>
    `${q.snapshot.customer.nome} ${q.snapshot.input.modelo} ${q.number}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const won = deals.filter((d) => d.stage === "Venda").length;
  return (
    <div className={"app-shell" + (sidebarClosed ? " sidebar-closed" : "")}>
      <aside
        id="workspace-sidebar"
        className="app-sidebar p-sidebar p-sidebar-touch p-sidebar-touch-compact"
      >
        <Brand />
        <div className="workspace-label">
          <span className="status-dot" />
          {lab ? "Laboratório de cotações" : "Seu espaço comercial"}
        </div>
        <button
          className={primary + " new-button"}
          onClick={() => setScreen("new")}
        >
          <Plus weight="bold" /> Nova negociação
        </button>
        <div className="nav-caption">ESPAÇO DE TRABALHO</div>
        <nav aria-label="Menu principal">
          {menus.map(({ id, label, Icon }) => (
            <button
              key={id}
              className={
                "p-sidebar-row nav-action " +
                (id === screen ? "p-selected" : "")
              }
              aria-current={id === screen ? "page" : undefined}
              onClick={() => setScreen(id)}
            >
              <Icon size={21} weight={id === screen ? "fill" : "regular"} />
              <span>{label}</span>
              {id === screen && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-help">
          <span className="tiny-icon">
            <BookOpen size={21} />
          </span>
          <strong>Um bom começo.</strong>
          <p>Veja como transformar uma conversa em proteção.</p>
          <a className="text-link" href="/manual">
            Conhecer o fluxo <ArrowUpRight />
          </a>
        </div>
        <div className="sidebar-account">
          <span className="avatar">
            {lab ? "L" : (profile?.name || user?.email || "V")[0].toUpperCase()}
          </span>
          <span>
            <strong>
              {lab ? "Modo laboratório" : profile?.name || "Consultor"}
            </strong>
            <small>
              {lab
                ? "Somente simulação"
                : profile?.role === "admin"
                  ? "Administrador"
                  : "Equipe comercial"}
            </small>
          </span>
          {!lab && (
            <button
              className="icon-button"
              aria-label="Sair da conta"
              onClick={async () => {
                await browserDb().auth.signOut();
                location.href = "/";
              }}
            >
              <SignOut />
            </button>
          )}
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button sidebar-toggle"
              aria-label={
                sidebarClosed
                  ? "Expandir menu lateral"
                  : "Recolher menu lateral"
              }
              aria-expanded={!sidebarClosed}
              aria-controls="workspace-sidebar"
              onClick={toggleSidebar}
            >
              <List size={22} />
            </button>
            <ShieldCheck size={19} />
            <span>Seu espaço</span>
            <span>/</span>
            <strong>{title}</strong>
          </div>
          <div className="topbar-actions">
            {lab && (
              <span className="pill lab-badge">
                <Flask /> Laboratório
              </span>
            )}
            <ThemeToggle />
            <span className="avatar">
              {lab ? "L" : (profile?.name || "V")[0]}
            </span>
          </div>
        </header>
        <main className="content">
          <div className="page-heading">
            <div>
              <span className="eyebrow">
                {lab
                  ? "EXPLORE COM AS TABELAS REAIS"
                  : "CADA CONVERSA, UMA NOVA POSSIBILIDADE"}
              </span>
              <h1>
                {screen === "home"
                  ? `Tudo pronto para seguir${profile?.name ? ", " + profile.name.split(" ")[0] : ""}.`
                  : title}
                <span className="heading-dot">
                  {screen === "home" ? "" : "."}
                </span>
              </h1>
              <p className="muted">
                {screen === "home"
                  ? "Uma visão do seu comercial. Mais clareza para o próximo passo."
                  : screen === "new"
                    ? "Do primeiro contato à proteção ideal, sem complicação."
                    : screen === "settings"
                      ? "Seu espaço, do seu jeito."
                      : screen === "funnel"
                        ? "Acompanhe cada conversa até a próxima conquista."
                        : "Cada proposta, com os valores preservados no tempo."}
              </p>
            </div>
            {screen === "home" && (
              <button className={primary} onClick={() => setScreen("new")}>
                <Plus /> Nova negociação
              </button>
            )}
          </div>
          {lab && (
            <Notice>
              Laboratório público: calcula com as tabelas oficiais, sem gravar
              clientes, emitir links ou acessar dados da equipe.
            </Notice>
          )}
          {error && <Notice>{error}</Notice>}
          {!catalog ? (
            <section className="surface">
              <Empty
                title="Vamos preparar as tabelas?"
                description="O administrador precisa importar os dados oficiais antes da primeira cotação."
              />
              {profile?.role === "admin" && (
                <button
                  className={primary}
                  onClick={async () => {
                    const r = await fetch("/api/catalog", { method: "POST" });
                    const b = await r.json();
                    if (!r.ok) setError(b.error);
                    else location.reload();
                  }}
                >
                  Importar tabelas oficiais
                </button>
              )}
            </section>
          ) : (
            <>
              {screen === "home" && (
                <>
                  <div className="metrics-grid">
                    {[
                      {
                        label: "Negociações abertas",
                        value: lab
                          ? "—"
                          : deals.filter(
                              (d) => !["Venda", "Perdida"].includes(d.stage),
                            ).length,
                        Icon: Users,
                        color: "blue",
                        note: "Conversas em movimento",
                      },
                      {
                        label: "Propostas emitidas",
                        value: lab ? "—" : quotes.length,
                        Icon: FileText,
                        color: "purple",
                        note: "Proteção ao alcance de um link",
                      },
                      {
                        label: "Vendas concluídas",
                        value: lab ? "—" : won,
                        Icon: ShieldCheck,
                        color: "green",
                        note: "Novos caminhos protegidos",
                      },
                      {
                        label: "Conversão",
                        value:
                          lab || !deals.length
                            ? "—"
                            : Math.round((won / deals.length) * 100) + "%",
                        Icon: ArrowUpRight,
                        color: "orange",
                        note: "Vendas / negociações",
                      },
                    ].map(({ label, value, Icon, color, note }) => (
                      <section className="surface metric" key={label}>
                        <div>
                          <span className={"metric-icon " + color}>
                            <Icon size={21} />
                          </span>
                          <span className="muted">{label}</span>
                        </div>
                        <strong>{value}</strong>
                        <small className="muted">{note}</small>
                      </section>
                    ))}
                  </div>
                  <div className="dashboard-grid">
                    <section className="surface dashboard-main">
                      <div className="section-heading">
                        <div>
                          <span className="eyebrow">
                            SEU COMERCIAL EM MOVIMENTO
                          </span>
                          <h2>Próximos passos</h2>
                        </div>
                        <button
                          className="text-button"
                          onClick={() => setScreen("funnel")}
                        >
                          Ver negociações <ArrowRight />
                        </button>
                      </div>
                      {!quotes.length ? (
                        <Empty
                          title={
                            lab
                              ? "Da conversa à proposta."
                              : "Sua próxima negociação começa aqui."
                          }
                          description={
                            lab
                              ? "Carregue um dos dez casos oficiais ou informe um veículo para explorar o motor."
                              : "Cadastre o cliente, encontre o plano e compartilhe uma proposta em poucos passos."
                          }
                          action={() => setScreen("new")}
                        />
                      ) : (
                        <div className="recent-list">
                          {quotes.slice(0, 5).map((q) => (
                            <a
                              key={q.id}
                              href={"/p/" + q.public_token}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <span className="avatar">
                                {q.snapshot.customer.nome[0]}
                              </span>
                              <span>
                                <strong>{q.snapshot.customer.nome}</strong>
                                <small>
                                  {q.snapshot.input.marca}{" "}
                                  {q.snapshot.input.modelo}
                                </small>
                              </span>
                              <span className="pill">
                                #{String(q.number).padStart(6, "0")}
                              </span>
                              <ArrowUpRight />
                            </a>
                          ))}
                        </div>
                      )}
                    </section>
                    <section className="welcome-card">
                      <span className="welcome-symbol">
                        <ShieldCheck size={37} weight="fill" />
                      </span>
                      <span className="eyebrow">UM CAMINHO MAIS TRANQUILO</span>
                      <h2>
                        Proteção que
                        <br />
                        faz sentido.
                      </h2>
                      <p>
                        Os planos certos, os valores claros e uma proposta com a
                        sua marca.
                      </p>
                      <button
                        className="p-button p-button-touch p-button-glass"
                        onClick={() => setScreen("new")}
                      >
                        Começar uma cotação <ArrowRight />
                      </button>
                      <div className="welcome-decoration" />
                    </section>
                  </div>
                  <section className="surface flow-strip">
                    <div>
                      <span className="tiny-icon">
                        <ShieldCheck size={22} />
                      </span>
                      <strong>Simples do início ao fim.</strong>
                    </div>
                    <span>
                      <b>01</b> Cliente e veículo
                    </span>
                    <ArrowRight />
                    <span>
                      <b>02</b> Escolha a proteção
                    </span>
                    <ArrowRight />
                    <span>
                      <b>03</b> Compartilhe a proposta
                    </span>
                  </section>
                </>
              )}
              {screen === "new" && (
                <QuoteForm
                  catalog={catalog}
                  lab={lab}
                  cases={cases}
                  onSaved={() => void refresh()}
                />
              )}
              {screen === "funnel" && (
                <div className="kanban">
                  {stages.map((s, index) => (
                    <section className="kanban-column" key={s}>
                      <h2>
                        <span className={"stage-dot stage-" + index} />
                        {s}
                        <small>
                          {deals.filter((d) => d.stage === s).length}
                        </small>
                      </h2>
                      {deals
                        .filter((d) => d.stage === s)
                        .map((d) => {
                          const q = quotes.find((q) => q.id === d.quote_id);
                          return (
                            q && (
                              <article className="surface deal-card" key={d.id}>
                                <small className="muted">
                                  #{String(q.number).padStart(6, "0")}
                                </small>
                                <h3>{q.snapshot.customer.nome}</h3>
                                <p>
                                  {q.snapshot.input.marca}{" "}
                                  {q.snapshot.input.modelo}
                                </p>
                                <a
                                  className="text-link"
                                  href={"/p/" + q.public_token}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  Ver proposta <ArrowUpRight />
                                </a>
                                <Select
                                  label="Etapa da negociação"
                                  value={d.stage}
                                  onChange={(e) => void move(d, e.target.value)}
                                >
                                  {stages.map((s) => (
                                    <option key={s}>{s}</option>
                                  ))}
                                </Select>
                                {d.loss_reason && (
                                  <small className="muted">
                                    Motivo: {d.loss_reason}
                                  </small>
                                )}
                              </article>
                            )
                          );
                        })}
                      {!deals.some((d) => d.stage === s) && (
                        <div className="column-empty">
                          Nenhuma negociação nesta etapa.
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              )}
              {screen === "history" && (
                <section className="surface">
                  <label className="search-field">
                    <MagnifyingGlass />
                    <input
                      className="p-field p-field-touch"
                      aria-label="Buscar cotação"
                      placeholder="Busque por cliente, veículo ou número…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </label>
                  {!filtered.length ? (
                    <Empty
                      title="Nenhuma cotação encontrada"
                      description="As propostas emitidas aparecem aqui, com seus valores originais."
                      action={() => setScreen("new")}
                    />
                  ) : (
                    <div className="table-scroll">
                      <table className="p-table">
                        <thead>
                          <tr>
                            <th>Número</th>
                            <th>Cliente / veículo</th>
                            <th>Data</th>
                            <th>Situação</th>
                            <th>Proposta</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filtered.map((q) => (
                            <tr key={q.id}>
                              <td>#{String(q.number).padStart(6, "0")}</td>
                              <td>
                                <strong>{q.snapshot.customer.nome}</strong>
                                <small>
                                  {q.snapshot.input.marca}{" "}
                                  {q.snapshot.input.modelo}
                                </small>
                              </td>
                              <td>
                                {new Date(q.created_at).toLocaleDateString(
                                  "pt-BR",
                                )}
                              </td>
                              <td>
                                <span className="pill">
                                  {q.snapshot.result.status === "ok"
                                    ? "Emitida"
                                    : "Fora da tabela"}
                                </span>
                              </td>
                              <td>
                                <a
                                  className="text-link"
                                  href={"/p/" + q.public_token}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  Abrir <ArrowUpRight />
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}
              {screen === "settings" && (
                <>
                  <section className="surface settings-appearance">
                    <span className="tiny-icon">
                      <Sun size={25} />
                    </span>
                    <div>
                      <h2>Aparência</h2>
                      <p className="muted">
                        Escolha a luz que combina com o seu momento.
                      </p>
                      <AppearancePicker />
                      <small className="muted">
                        Automático acompanha a aparência do dispositivo.
                      </small>
                    </div>
                  </section>
                  <section className="surface settings-about">
                    <h2>Pensado para acompanhar você.</h2>
                    <ul className="p-list p-list-touch p-list-inset">
                      <li className="p-list-row">
                        <span className="p-list-label">
                          <span className="p-list-title">
                            Versão do Vértice
                          </span>
                          <span className="p-list-subtitle">
                            Versão instalada neste ambiente
                          </span>
                        </span>
                        <span className="p-list-detail">{version}</span>
                      </li>
                      <li className="p-list-row">
                        <span className="p-list-label">
                          <span className="p-list-title">Puppertino 2.0</span>
                          <span className="p-list-subtitle">
                            Componentes nativos para uma experiência familiar.
                          </span>
                        </span>
                        <a href="/design-system" className="text-link">
                          Explorar <ArrowUpRight />
                        </a>
                      </li>
                      <li className="p-list-row">
                        <span className="p-list-label">
                          <span className="p-list-title">Guia Vértice</span>
                          <span className="p-list-subtitle">
                            Do primeiro cadastro à proposta.
                          </span>
                        </span>
                        <a href="/manual" className="text-link">
                          Ler manual <ArrowUpRight />
                        </a>
                      </li>
                    </ul>
                  </section>
                  {!lab && profile?.role === "admin" && (
                    <>
                      <CatalogEditor catalog={catalog} onChange={setCatalog} />
                      <UserManager />
                    </>
                  )}
                </>
              )}
            </>
          )}
        </main>
        <footer className="app-footer">
          <span>
            vértice. <span className="muted">Um caminho mais tranquilo.</span>
          </span>
          <a href="/manual" className="text-link">
            Manual de uso <ArrowUpRight />
          </a>
        </footer>
        <nav className="mobile-nav p-tab-bar" aria-label="Navegação móvel">
          {menus.map(({ id, label, Icon }) => (
            <button
              className="p-tab-bar__tab"
              key={id}
              aria-current={screen === id ? "page" : undefined}
              onClick={() => setScreen(id)}
            >
              <Icon size={22} weight={screen === id ? "fill" : "regular"} />
              <span>
                {id === "home" ? "Início" : id === "funnel" ? "Funil" : label}
              </span>
            </button>
          ))}
          <button
            className="p-tab-bar__tab"
            aria-current={screen === "new" ? "page" : undefined}
            onClick={() => setScreen("new")}
          >
            <Plus size={23} />
            <span>Nova</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
