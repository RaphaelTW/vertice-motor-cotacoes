"use client";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Check,
  LockKey,
  Sun,
  ShieldCheck,
  Car,
  Lightning,
} from "@phosphor-icons/react";
import { configured } from "../lib/supabase";
import { version } from "../../package.json";
import { Brand, Field, Notice, primary } from "./ui";
export function Login() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(f.get("email")),
          password: String(f.get("password")),
        }),
      });
      if (!response.ok) throw new Error("Login recusado");
      window.location.reload();
    } catch {
      setError(
        "Não foi possível entrar. Confira o e-mail, a senha e a conexão.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-shell p-light-mode">
      <header className="landing-top">
        <Brand />
        <a href="/manual" className="text-link">
          Como funciona <ArrowRight />
        </a>
      </header>
      <main className="login-main">
        <section className="login-story">
          <span className="eyebrow">
            <span className="status-dot" /> SUA PRÓXIMA CONQUISTA COMEÇA AQUI
          </span>
          <h1>
            Mais proteção.
            <br />
            Menos <span>complicação.</span>
          </h1>
          <p>
            Da primeira conversa à proposta ideal.
            <br />
            Seu comercial em movimento, em um só lugar.
          </p>
          <div className="protection-art" aria-hidden="true">
            <div className="orb orb-one" />
            <div className="orb orb-two" />
            <div className="protection-card p-glass">
              <span className="art-icon">
                <ShieldCheck weight="fill" size={40} />
              </span>
              <span className="eyebrow">TRANQUILIDADE EM CADA CAMINHO</span>
              <strong>
                Pronto para
                <br />o que vem pela frente.
              </strong>
              <div className="art-bottom">
                <span>
                  <Car size={19} /> Proteção veicular
                </span>
                <span className="art-check">
                  <Check weight="bold" />
                </span>
              </div>
            </div>
            <div className="floating-pill p-glass">
              <Lightning weight="fill" /> Do cadastro à proposta
            </div>
          </div>
          <div className="story-features">
            <span>
              <Check /> Cálculo com tabelas reais
            </span>
            <span>
              <Check /> Proposta pelo link
            </span>
            <span>
              <Check /> Feito para o celular
            </span>
          </div>
        </section>
        <section className="login-panel">
          <span className="tiny-icon">
            <LockKey size={23} />
          </span>
          <h2>Bom ter você aqui.</h2>
          <p className="muted">Entre para cuidar das suas negociações.</p>
          {configured() ? (
            <form onSubmit={login} className="login-form">
              <Field
                label="E-mail"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="voce@empresa.com.br"
                required
              />
              <Field
                label="Senha"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Sua senha"
                required
              />
              {error && <Notice>{error}</Notice>}
              <button className={primary} disabled={busy}>
                {busy ? "Entrando…" : "Entrar na Vértice"}
                <ArrowRight />
              </button>
              <small className="muted">
                Seu acesso é criado pelo administrador da equipe.
              </small>
            </form>
          ) : (
            <>
              <Notice>
                O ambiente ainda precisa ser conectado ao Supabase para
                habilitar o acesso da equipe.
              </Notice>
              <a href="/manual#instalacao" className={primary}>
                Configurar ambiente <ArrowRight />
              </a>
            </>
          )}
          <div className="login-divider">
            <span>CONHEÇA O MOTOR</span>
          </div>
          <a className="lab-link" href="/laboratorio">
            <span className="tiny-icon">
              <Lightning size={21} />
            </span>
            <span>
              <strong>Explore o laboratório</strong>
              <small>
                Teste os cálculos com as tabelas oficiais.
                <br />
                Sem login, sem gravar dados.
              </small>
            </span>
            <ArrowRight />
          </a>
          <p className="privacy-note">
            <LockKey size={13} /> Acesso protegido · Seus dados ficam na sua
            equipe
          </p>
        </section>
      </main>
      <footer className="landing-footer">
        <span>
          Copyright © {new Date().getFullYear()} Vértice Proteção Veicular
        </span>
        <span>Versão {version}</span>
      </footer>
    </div>
  );
}
