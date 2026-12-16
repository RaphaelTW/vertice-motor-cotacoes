"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ShieldCheck } from "@phosphor-icons/react";
import {
  clearOptionalPreferences,
  getConsent,
  openConsentManager,
  rejectOptional,
  type Consent,
} from "../lib/privacy-storage";
import { applyAppearance } from "../lib/theme";
import { Notice, Select, primary, secondary } from "./ui";

type PrivacyRequest = {
  id: string;
  requester_id: string;
  kind: string;
  description: string;
  status: string;
  admin_note: string | null;
  created_at: string;
};
const kinds: Record<string, string> = {
  access: "Acesso aos dados",
  correction: "Correção de dados",
  erasure: "Exclusão de dados",
  anonymization: "Anonimização de dados",
};
const statuses: Record<string, string> = {
  open: "Recebida",
  in_review: "Em análise",
  resolved: "Concluída",
  rejected: "Não atendida",
};

export function PrivacyCenter({
  lab,
  admin,
}: {
  lab: boolean;
  admin: boolean;
}) {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [requests, setRequests] = useState<PrivacyRequest[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sync = () => setConsent(getConsent());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("vertice-privacy-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("vertice-privacy-change", sync);
    };
  }, []);

  useEffect(() => {
    if (!lab) void load();
  }, [lab]);

  async function load() {
    if (lab) return;
    const response = await fetch("/api/privacy-requests");
    const body = await response.json();
    if (response.ok) setRequests(body.requests);
    else setMessage(body.error);
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/privacy-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      form.reset();
      setMessage("Solicitação registrada. Acompanhe o andamento abaixo.");
      await load();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Falha ao registrar solicitação.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function review(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    setBusy(true);
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/privacy-requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...Object.fromEntries(new FormData(form)) }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      setMessage("Tratamento atualizado.");
      await load();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Falha ao atualizar solicitação.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="surface privacy-center">
      <span className="tiny-icon">
        <ShieldCheck size={25} />
      </span>
      <h2>Privacidade e proteção de dados</h2>
      <p className="muted">
        Controle o armazenamento opcional e acompanhe solicitações relativas aos
        seus dados.
      </p>
      <p>
        Preferências autorizadas:{" "}
        {consent
          ? [consent.appearance && "aparência", consent.sidebar && "menu"]
              .filter(Boolean)
              .join(", ")
          : "nenhuma"}
        .
      </p>
      <div className="actions privacy-actions">
        <button
          type="button"
          className={secondary}
          onClick={openConsentManager}
        >
          Consultar ou alterar preferências
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            rejectOptional();
            setMessage(
              "Autorização revogada. Preferências atuais permanecem apenas nesta página.",
            );
          }}
        >
          Revogar consentimento
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            clearOptionalPreferences();
            document.body.dataset.appearance = "auto";
            applyAppearance("auto");
            setMessage("Preferências armazenadas removidas.");
          }}
        >
          Limpar preferências armazenadas
        </button>
      </div>
      <nav className="legal-nav" aria-label="Políticas e termos">
        <a href="/privacidade">Política de Privacidade</a>
        <a href="/cookies">Política de Cookies</a>
        <a href="/termos">Termos de Uso</a>
      </nav>
      {lab ? (
        <p className="muted">
          Solicitações de dados ficam disponíveis após entrar com uma conta da
          equipe.
        </p>
      ) : (
        <>
          <h3>Solicitar exercício de direitos</h3>
          <p className="muted">
            Informe o pedido sem incluir senhas ou dados de terceiros. Pedidos
            de exclusão e anonimização passam por análise de retenção e
            integridade comercial; não apagam registros automaticamente.
          </p>
          <form className="privacy-request-form" onSubmit={create}>
            <Select label="Tipo de solicitação" name="kind">
              {Object.entries(kinds).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </Select>
            <label className="form-field">
              <span>Descreva sua solicitação</span>
              <textarea
                className="p-field p-field-touch"
                name="description"
                minLength={10}
                maxLength={2000}
                required
                rows={3}
              />
            </label>
            <button className={primary} disabled={busy}>
              {busy ? "Enviando…" : "Enviar solicitação"}
            </button>
          </form>
          <div className="privacy-history-heading">
            <h3>Solicitações</h3>
            <button
              type="button"
              className={secondary}
              onClick={() => void load()}
            >
              Atualizar lista
            </button>
          </div>
          {requests.length === 0 && (
            <p className="muted">
              Use Atualizar lista para consultar pedidos registrados.
            </p>
          )}
          {requests.map((item) => (
            <article className="privacy-request" key={item.id}>
              <strong>
                {kinds[item.kind]} · {statuses[item.status]}
              </strong>
              <small>{new Date(item.created_at).toLocaleString("pt-BR")}</small>
              {admin && <small>Conta solicitante: {item.requester_id}</small>}
              <p>{item.description}</p>
              {item.admin_note && (
                <p>
                  <strong>Resposta:</strong> {item.admin_note}
                </p>
              )}
              {admin && (
                <form onSubmit={(event) => void review(event, item.id)}>
                  <Select
                    label="Andamento"
                    name="status"
                    defaultValue={
                      item.status === "open" ? "in_review" : item.status
                    }
                  >
                    <option value="in_review">Em análise</option>
                    <option value="resolved">Concluída</option>
                    <option value="rejected">Não atendida</option>
                  </Select>
                  <label className="form-field">
                    <span>Resposta administrativa</span>
                    <textarea
                      className="p-field p-field-touch"
                      name="admin_note"
                      minLength={10}
                      maxLength={1000}
                      required
                      rows={3}
                      defaultValue={item.admin_note ?? ""}
                    />
                  </label>
                  <button className={secondary} disabled={busy}>
                    Salvar tratamento
                  </button>
                </form>
              )}
            </article>
          ))}
        </>
      )}
      {message && <Notice>{message}</Notice>}
    </section>
  );
}
