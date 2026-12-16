"use client";
import {
  Check,
  Printer,
  WhatsappLogo,
  ShieldCheck,
} from "@phosphor-icons/react";
import { Brand, Notice, primary, secondary } from "./ui";
import { money, type QuoteInput, type QuoteResult } from "../lib/engine";
export type Snapshot = {
  input: QuoteInput;
  customer: { nome: string; email: string; celular: string; placa: string };
  result: QuoteResult;
  seller: { nome: string; celular: string };
  created_at: string;
};
export type ProposalSnapshot = Pick<Snapshot, "result" | "seller"> & {
  input: Pick<
    QuoteInput,
    "marca" | "modelo" | "ano_modelo" | "uf" | "valor_fipe_centavos"
  >;
  customer: Pick<Snapshot["customer"], "nome" | "placa">;
};
export function Proposal({
  snapshot,
  number,
  preview = false,
}: {
  snapshot: ProposalSnapshot;
  number?: number;
  preview?: boolean;
}) {
  const { input, customer, result, seller } = snapshot;
  const expired =
    result.status === "ok" &&
    result.valida_ate <
      new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const phone = seller.celular.replace(/\D/g, "");
  return (
    <article className="proposal-document">
      <header className="proposal-header">
        <Brand />
        <span className="document-label">
          {preview
            ? "PRÉVIA DA PROPOSTA"
            : `PROPOSTA Nº ${String(number).padStart(6, "0")}`}
        </span>
      </header>
      {preview && (
        <Notice>
          Prévia de laboratório. Esta proposta não foi emitida nem gravada.
        </Notice>
      )}
      {expired && (
        <Notice>
          Esta proposta está vencida. Solicite uma nova cotação ao vendedor.
        </Notice>
      )}
      <div className="proposal-intro">
        <span className="eyebrow">SEU PRÓXIMO CAMINHO, MAIS PROTEGIDO</span>
        <h1>
          Olá, {customer.nome.split(" ")[0]}.<br />
          Sua tranquilidade tem plano.
        </h1>
        <p className="muted">
          Conheça a proteção que acompanha você e seu veículo.
        </p>
      </div>
      <section className="vehicle-summary">
        <div>
          <small>PREPARADA PARA</small>
          <strong>{customer.nome.split(" ")[0]}</strong>
        </div>
        <div>
          <small>VEÍCULO</small>
          <strong>
            {input.marca} {input.modelo}
          </strong>
          <span>
            {input.ano_modelo} · {customer.placa.slice(0, 3)}•••• · {input.uf}
          </span>
        </div>
        <div>
          <small>VALOR FIPE</small>
          <strong>{money(input.valor_fipe_centavos)}</strong>
        </div>
      </section>
      {result.status === "ok" ? (
        <>
          <div className="plans-grid">
            {result.planos.map((p) => (
              <section
                key={p.plano}
                className={"plan-card " + (p.selecionado ? "chosen" : "")}
              >
                <div className="plan-heading">
                  <h2>{p.nome}</h2>
                  {p.selecionado && (
                    <span className="pill">
                      Plano escolhido <Check />
                    </span>
                  )}
                </div>
                <p className="muted">{p.descricao}</p>
                <div className="plan-price">
                  {money(p.mensalidade_final_centavos)}
                  <small>/mês</small>
                </div>
                {p.cupom_pct > 0 && (
                  <small className="muted">
                    Mensalidade original{" "}
                    {money(p.mensalidade_original_centavos)} · desconto de{" "}
                    {p.cupom_pct}%
                  </small>
                )}
                <ul className="service-list">
                  {p.servicos.map((s, k) => (
                    <li key={k}>
                      <Check />
                      {s}
                    </li>
                  ))}
                  {p.adicionais
                    .filter((a) => a.marcado)
                    .map((a) => (
                      <li key={a.adicional}>
                        <Check />
                        {a.nome} · {money(a.preco_centavos)}/mês
                      </li>
                    ))}
                </ul>
                <div className="plan-adhesion">
                  Adesão única <strong>{money(p.adesao_final_centavos)}</strong>
                </div>
              </section>
            ))}
          </div>
          <section className="proposal-terms">
            <div>
              <ShieldCheck size={24} />
              <span>
                <small>PARTICIPAÇÃO EM EVENTO</small>
                <strong>{money(result.participacao.valor_centavos)}</strong>
                <span>
                  {result.participacao.tipo === "percentual"
                    ? `${result.participacao.bps! / 100}% do valor FIPE`
                    : "Valor fixo"}
                  {result.cobra_rastreador ? " · Rastreador exigido" : ""}
                </span>
              </span>
            </div>
            <div>
              <small>VÁLIDA ATÉ</small>
              <strong>
                {result.valida_ate.split("-").reverse().join("/")}
              </strong>
              <span>7 dias após a cotação</span>
            </div>
          </section>
        </>
      ) : (
        <Notice>
          {result.mensagem}
          {result.status === "fora_da_tabela" && result.teto_centavos
            ? ` · Teto: ${money(result.teto_centavos)}`
            : ""}
        </Notice>
      )}
      <footer className="proposal-footer">
        <div>
          <small>SEU CONSULTOR</small>
          <strong>{seller.nome}</strong>
          {seller.celular && <span>{seller.celular}</span>}
        </div>
        <div className="actions no-print">
          <button className={secondary} onClick={() => window.print()}>
            <Printer /> Imprimir / PDF
          </button>
          {phone && (
            <a
              className={primary}
              href={`https://wa.me/${phone.startsWith("55") ? phone : "55" + phone}?text=${encodeURIComponent("Olá! Gostaria de conversar sobre minha proposta Vértice.")}`}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsappLogo /> Falar com consultor
            </a>
          )}
        </div>
      </footer>
      <p className="document-disclaimer">
        Proteção veicular associativa. Os serviços e valores desta proposta
        seguem as condições da tabela vigente na data da cotação. A adesão é
        paga uma única vez. A participação é cobrada em caso de evento.
      </p>
    </article>
  );
}
