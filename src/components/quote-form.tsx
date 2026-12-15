"use client";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  User,
  Car,
  ShieldCheck,
  Link as LinkIcon,
  Copy,
  ArrowSquareOut,
  Lightning,
} from "@phosphor-icons/react";
import {
  calculate,
  money,
  type Catalog,
  type QuoteInput,
  type QuoteResult,
} from "../lib/engine";
import { FipeLookup } from "./fipe-lookup";
import { Proposal, type Snapshot } from "./proposal";
import { Field, Select, Notice, primary, secondary } from "./ui";
type Case = { id: string; titulo: string; entrada: QuoteInput };
const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
export function QuoteForm({
  catalog,
  lab,
  cases = [],
  onSaved,
}: {
  catalog: Catalog;
  lab: boolean;
  cases?: Case[];
  onSaved: () => void;
}) {
  const [step, setStep] = useState(0),
    [input, setInput] = useState<QuoteInput>({
      data: today(),
      base: catalog.bases[0].id,
      uf: "SP",
      tipo: "carro",
      marca: "",
      modelo: "",
      valor_fipe_centavos: 0,
    }),
    [customer, setCustomer] = useState({
      nome: "",
      email: "",
      celular: "",
      placa: "",
    }),
    [result, setResult] = useState<QuoteResult | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [preview, setPreview] = useState(false),
    [saved, setSaved] = useState<{
      number: number;
      public_token: string;
    } | null>(null),
    [requestId, setRequestId] = useState("");
  const update = (patch: Partial<QuoteInput>) => {
    setInput({ ...input, ...patch });
    setSaved(null);
  };
  function loadCase(id: string) {
    setRequestId("");
    const c = cases.find((c) => c.id === id);
    if (!c) return;
    setInput({ ...c.entrada });
    setCustomer({
      nome: "Cliente de exemplo",
      email: "cliente@example.com",
      celular: "11999999999",
      placa: "ABC1D23",
    });
    setResult(null);
    setStep(0);
    setError("");
    setSaved(null);
  }
  async function run(save = false, nextInput = input) {
    setBusy(true);
    setError("");
    try {
      let r: QuoteResult;
      if (lab) r = calculate(nextInput, catalog);
      else {
        const response = await fetch("/api/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: nextInput,
            customer,
            save,
            request_id: requestId || undefined,
          }),
        });
        const body = await response.json();
        if (!response.ok) throw new Error(body.error);
        r = body.result;
        if (body.quote) {
          setSaved(body.quote);
          onSaved();
        }
      }
      setResult(r);
      if (r.status === "erro") {
        setError(r.mensagem);
        return;
      }
      setStep(2);
      if (!requestId) setRequestId(crypto.randomUUID());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível calcular.");
    } finally {
      setBusy(false);
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === 0) setStep(1);
    else void run();
  }
  function adjust(patch: Partial<QuoteInput>) {
    const next = { ...input, ...patch };
    update(patch);
    void run(false, next);
  }
  const snapshot: Snapshot | null = result
    ? {
        input,
        customer,
        result,
        seller: { nome: "Consultor Vértice", celular: "" },
        created_at: new Date().toISOString(),
      }
    : null;
  if (preview && snapshot)
    return (
      <>
        <button
          className={secondary + " mb-3"}
          onClick={() => setPreview(false)}
        >
          <ArrowLeft /> Voltar para a cotação
        </button>
        <Proposal snapshot={snapshot} preview />
      </>
    );
  return (
    <div className="quote-layout">
      <div>
        <div className="stepper" aria-label="Etapas da negociação">
          {[
            { label: "Cliente", Icon: User },
            { label: "Veículo", Icon: Car },
            { label: "Proteção", Icon: ShieldCheck },
          ].map(({ label, Icon }, n) => (
            <div
              key={label}
              className={step === n ? "active" : step > n ? "complete" : ""}
              aria-current={step === n ? "step" : undefined}
            >
              <span>{step > n ? <Check /> : <Icon />}</span>
              <strong>{label}</strong>
              <small>0{n + 1}</small>
            </div>
          ))}
        </div>
        {lab && (
          <div className="case-picker">
            <Lightning />
            <Select
              label="Carregar caso oficial"
              value=""
              onChange={(e) => loadCase(e.target.value)}
            >
              <option value="">Escolha entre P01 e P10</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} · {c.titulo}
                </option>
              ))}
            </Select>
          </div>
        )}
        {error && <Notice>{error}</Notice>}
        {step < 2 ? (
          <form onSubmit={submit} className="surface form-surface">
            <span className="eyebrow">ETAPA 0{step + 1} DE 03</span>
            <h2>
              {step === 0
                ? "Vamos conhecer o cliente."
                : "Agora, o que vamos proteger?"}
            </h2>
            <p className="muted">
              {step === 0
                ? "Uma boa proteção começa com uma boa conversa."
                : "Informe o veículo como aparece na tabela FIPE."}
            </p>
            {step === 1 && (
              <FipeLookup
                key={input.tipo}
                type={input.tipo}
                onSelect={update}
              />
            )}
            {step === 0 ? (
              <div className="form-grid">
                <Field
                  label="Nome completo"
                  name="nome"
                  value={customer.nome}
                  autoComplete="name"
                  required
                  minLength={2}
                  onChange={(e) =>
                    setCustomer({ ...customer, nome: e.target.value })
                  }
                  placeholder="Como seu cliente se chama?"
                />
                <Field
                  label="Celular com DDD"
                  name="celular"
                  type="tel"
                  value={customer.celular}
                  autoComplete="tel"
                  required
                  pattern="[+() 0-9\-]{8,25}"
                  onChange={(e) =>
                    setCustomer({ ...customer, celular: e.target.value })
                  }
                  placeholder="(11) 99999-9999"
                />
                <Field
                  label="E-mail"
                  name="email"
                  type="email"
                  value={customer.email}
                  autoComplete="email"
                  required
                  onChange={(e) =>
                    setCustomer({ ...customer, email: e.target.value })
                  }
                  placeholder="cliente@email.com"
                />
                <Select
                  label="Base comercial"
                  value={input.base}
                  onChange={(e) => update({ base: e.target.value })}
                >
                  {catalog.bases.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nome}
                    </option>
                  ))}
                </Select>
              </div>
            ) : (
              <div className="form-grid">
                <Select
                  label="Tipo do veículo"
                  value={input.tipo}
                  onChange={(e) =>
                    update({ tipo: e.target.value as QuoteInput["tipo"] })
                  }
                >
                  <option value="carro">Carro / utilitário</option>
                  <option value="moto">Motocicleta</option>
                  <option value="caminhao">Caminhão</option>
                </Select>
                <Field
                  label="Placa"
                  name="placa"
                  value={customer.placa}
                  maxLength={7}
                  pattern="[A-Za-z]{3}[0-9][A-Za-z0-9][0-9]{2}"
                  required
                  placeholder="ABC1D23"
                  onChange={(e) =>
                    setCustomer({
                      ...customer,
                      placa: e.target.value.toUpperCase(),
                    })
                  }
                />
                <Field
                  label="Marca FIPE"
                  name="marca"
                  value={input.marca}
                  required
                  placeholder="Ex.: Hyundai"
                  onChange={(e) => update({ marca: e.target.value })}
                />
                <Field
                  label="Modelo / versão FIPE"
                  name="modelo"
                  value={input.modelo}
                  required
                  placeholder="Ex.: Creta Attitude 1.6 16V Flex Aut."
                  onChange={(e) => update({ modelo: e.target.value })}
                />
                <Field
                  label="Ano do modelo"
                  name="ano"
                  type="number"
                  min={1900}
                  max={new Date().getFullYear() + 1}
                  value={input.ano_modelo ?? ""}
                  required
                  onChange={(e) =>
                    update({ ano_modelo: Number(e.target.value) })
                  }
                />
                <Field
                  label="Valor FIPE (R$)"
                  name="fipe"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={
                    input.valor_fipe_centavos
                      ? input.valor_fipe_centavos / 100
                      : ""
                  }
                  required
                  placeholder="0,00"
                  onChange={(e) =>
                    update({
                      valor_fipe_centavos: Math.round(
                        Number(e.target.value) * 100,
                      ),
                    })
                  }
                />
                <Select
                  label="Estado de circulação"
                  value={input.uf}
                  onChange={(e) => update({ uf: e.target.value })}
                >
                  {catalog.regionais
                    .flatMap((r) => r.ufs)
                    .sort()
                    .map((uf) => (
                      <option key={uf}>{uf}</option>
                    ))}
                </Select>
                <Field
                  label="Data da cotação"
                  name="data"
                  type="date"
                  value={input.data}
                  required
                  onChange={(e) => update({ data: e.target.value })}
                />
              </div>
            )}
            <div className="form-actions">
              {step > 0 && (
                <button
                  type="button"
                  className={secondary}
                  onClick={() => setStep(step - 1)}
                >
                  <ArrowLeft /> Voltar
                </button>
              )}
              <button className={primary} disabled={busy}>
                {busy
                  ? "Calculando…"
                  : step === 0
                    ? "Continuar para o veículo"
                    : "Encontrar proteção"}
                <ArrowRight />
              </button>
            </div>
          </form>
        ) : (
          <>
            {result && result.status !== "erro" && (
              <>
                <div className="section-heading">
                  <div>
                    <h2>
                      {result.status === "ok"
                        ? "Uma proteção para cada caminho."
                        : "Veículo fora da tabela"}
                    </h2>
                    <p className="muted">
                      {result.status === "ok"
                        ? "Compare, personalize e escolha o plano ideal."
                        : result.mensagem}
                    </p>
                  </div>
                  <button
                    className={secondary}
                    onClick={() => {
                      setStep(1);
                      setSaved(null);
                      setRequestId("");
                    }}
                  >
                    <ArrowLeft /> Editar dados
                  </button>
                </div>
                {result.status === "ok" ? (
                  <>
                    <section className="surface quote-options">
                      <Select
                        label="Cupom de desconto"
                        value={input.cupom_pct ?? 0}
                        onChange={(e) =>
                          adjust({ cupom_pct: Number(e.target.value) })
                        }
                        disabled={busy || !!saved}
                      >
                        {[0, 5, 10, 15].map((n) => (
                          <option key={n} value={n}>
                            {n ? n + "% de desconto" : "Sem cupom"}
                          </option>
                        ))}
                      </Select>
                      <div>
                        <small>PARTICIPAÇÃO EM EVENTO</small>
                        <strong>
                          {money(result.participacao.valor_centavos)}
                        </strong>
                        <span className="muted">
                          {result.participacao.bps
                            ? `${result.participacao.bps / 100}% da FIPE`
                            : "Valor fixo"}
                          {result.cobra_rastreador ? " · Exige rastreador" : ""}
                        </span>
                      </div>
                    </section>
                    <div className="plans-grid">
                      {result.planos.map((p) => (
                        <section
                          className={
                            "plan-card " + (p.selecionado ? "chosen" : "")
                          }
                          key={p.plano}
                        >
                          <div className="plan-heading">
                            <h3>{p.nome}</h3>
                            {p.selecionado && (
                              <span className="pill">
                                <Check /> Escolhido
                              </span>
                            )}
                          </div>
                          <p className="muted">{p.descricao}</p>
                          <div className="plan-price">
                            {money(p.mensalidade_final_centavos)}
                            <small>/mês</small>
                          </div>
                          <small className="muted">
                            Tabela {money(p.mensalidade_original_centavos)} ·
                            adicionais {money(p.adicionais_centavos)}
                          </small>
                          <button
                            disabled={busy || !!saved}
                            className={p.selecionado ? secondary : primary}
                            onClick={() => adjust({ plano: p.plano })}
                          >
                            {p.selecionado ? (
                              <>
                                <Check /> Plano escolhido
                              </>
                            ) : (
                              "Escolher este plano"
                            )}
                          </button>
                          <details>
                            <summary>
                              {p.qtd_servicos} serviços incluídos
                            </summary>
                            <ul className="service-list">
                              {p.servicos.map((s, n) => (
                                <li key={n}>
                                  <Check />
                                  {s}
                                </li>
                              ))}
                            </ul>
                          </details>
                          <div className="extras">
                            <span className="eyebrow">DEIXE DO SEU JEITO</span>
                            {p.adicionais.map((a) => (
                              <label className="extra-row" key={a.adicional}>
                                <span>
                                  <strong>{a.nome}</strong>
                                  <small>+ {money(a.preco_centavos)}/mês</small>
                                </span>
                                <span className="p-switch p-switch-touch">
                                  <input
                                    type="checkbox"
                                    aria-label={a.nome + " " + p.nome}
                                    checked={a.marcado}
                                    disabled={busy || !!saved}
                                    onChange={(e) =>
                                      adjust({
                                        adicionais: {
                                          ...input.adicionais,
                                          [p.plano]: e.target.checked
                                            ? [
                                                ...(input.adicionais?.[
                                                  p.plano
                                                ] ?? []),
                                                a.adicional,
                                              ]
                                            : (
                                                input.adicionais?.[p.plano] ??
                                                []
                                              ).filter(
                                                (x) => x !== a.adicional,
                                              ),
                                        },
                                      })
                                    }
                                  />
                                  <span className="p-switch-slider" />
                                </span>
                              </label>
                            ))}
                          </div>
                          <Field
                            label="Adesão combinada (R$)"
                            name={"adesao-" + p.plano}
                            type="number"
                            step="0.01"
                            min={0}
                            defaultValue={p.adesao_final_centavos / 100}
                            disabled={busy || !!saved}
                            onBlur={(e) => {
                              const v = Math.round(
                                Number(e.target.value) * 100,
                              );
                              if (
                                Number.isSafeInteger(v) &&
                                v >= 0 &&
                                v !== p.adesao_final_centavos
                              )
                                adjust({
                                  adesoes: { ...input.adesoes, [p.plano]: v },
                                });
                            }}
                          />
                        </section>
                      ))}
                    </div>
                  </>
                ) : (
                  <Notice>
                    {result.mensagem}
                    {result.teto_centavos
                      ? ` · Teto ${money(result.teto_centavos)}`
                      : ""}
                    {result.cobre_desde
                      ? ` · Coberto desde ${result.cobre_desde}`
                      : ""}
                    .{" "}
                    {lab
                      ? "O laboratório não grava dados."
                      : "Grave a cotação para manter o motivo no funil."}
                  </Notice>
                )}
                {saved ? (
                  <section className="surface saved-result">
                    <Notice success>
                      Proposta nº {String(saved.number).padStart(6, "0")}{" "}
                      emitida. Os valores foram preservados no histórico.
                    </Notice>
                    <div className="actions">
                      <a
                        className={primary}
                        href={"/p/" + saved.public_token}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ArrowSquareOut /> Abrir proposta
                      </a>
                      <button
                        className={secondary}
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              location.origin + "/p/" + saved.public_token,
                            );
                            setError("Link copiado.");
                          } catch {
                            setError(
                              "Use Abrir proposta para copiar o endereço.",
                            );
                          }
                        }}
                      >
                        <Copy /> Copiar link
                      </button>
                    </div>
                  </section>
                ) : (
                  <div className="form-actions">
                    <button
                      className={secondary}
                      onClick={() => setPreview(true)}
                    >
                      Visualizar proposta <ArrowSquareOut />
                    </button>
                    {!lab && (
                      <button
                        className={primary}
                        disabled={
                          busy || (result.status === "ok" && !input.plano)
                        }
                        onClick={() => void run(true)}
                      >
                        <LinkIcon />
                        {busy ? "Salvando…" : "Emitir e gerar link"}
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
      <aside className="quote-aside">
        <span className="tiny-icon">
          <ShieldCheck size={25} />
        </span>
        <h3>Clareza em cada etapa.</h3>
        <p>
          Você cuida da conversa.
          <br />A gente cuida das contas.
        </p>
        <ul>
          <li>
            <Check />
            <span>
              <strong>Mensalidade</strong>O valor pago todo mês.
            </span>
          </li>
          <li>
            <Check />
            <span>
              <strong>Adesão</strong>Um pagamento na entrada.
            </span>
          </li>
          <li>
            <Check />
            <span>
              <strong>Participação</strong>O valor pago em um evento.
            </span>
          </li>
        </ul>
        <div className="aside-bottom">
          <span className="status-dot" /> Tabelas oficiais carregadas
        </div>
        {customer.nome && (
          <div className="aside-client">
            <small>PREPARANDO PARA</small>
            <strong>{customer.nome}</strong>
            {input.marca && (
              <span>
                {input.marca} {input.modelo}
              </span>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
