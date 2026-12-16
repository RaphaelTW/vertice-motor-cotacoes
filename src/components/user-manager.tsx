"use client";
import { useState, type FormEvent } from "react";
import { Field, Select, Notice, primary, secondary } from "./ui";
export function UserManager() {
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [users, setUsers] = useState<
      { id: string; name: string; phone: string; role: string }[]
    >([]);
  async function load() {
    const r = await fetch("/api/users");
    const b = await r.json();
    if (r.ok) setUsers(b.users);
    else setMessage(b.error);
  }
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const form = e.currentTarget;
    try {
      const r = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const b = await r.json();
      if (!r.ok) throw new Error(b.error);
      form.reset();
      setMessage(
        "Acesso criado. Compartilhe as credenciais com o integrante da equipe de forma privada.",
      );
      await load();
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Não foi possível criar o acesso.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="surface user-manager">
      <span className="eyebrow">EXCLUSIVO DO ADMINISTRADOR</span>
      <h2>Usuários da equipe</h2>
      <p className="muted">
        Crie acessos de administrador ou vendedor. O cadastro público fica
        desabilitado.
      </p>
      <form onSubmit={create}>
        <div className="row g-3 user-fields">
          <div className="col-12 col-md-6">
            <Field label="Nome" name="name" required minLength={2} />
          </div>
          <div className="col-12 col-md-6">
            <Field
              label="E-mail"
              name="email"
              type="email"
              required
              autoComplete="off"
            />
          </div>
          <div className="col-12 col-md-4">
            <Field
              label="WhatsApp com DDD"
              name="phone"
              type="tel"
              required
              placeholder="5511999999999"
            />
          </div>
          <div className="col-12 col-md-4">
            <Field
              label="Senha inicial (mínimo 12 caracteres)"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </div>
          <div className="col-12 col-md-4">
            <Select label="Perfil" name="role">
              <option value="seller">Vendedor</option>
              <option value="admin">Administrador</option>
            </Select>
          </div>
        </div>
        <div className="form-actions">
          <button className={primary} disabled={busy}>
            {busy ? "Criando…" : "Criar acesso"}
          </button>
          <button
            type="button"
            className={secondary}
            onClick={() => void load()}
          >
            Listar equipe
          </button>
        </div>
      </form>
      {message && <Notice>{message}</Notice>}
      {users.length > 0 && (
        <ul className="p-list p-list-touch p-list-inset">
          {users.map((u) => (
            <li key={u.id} className="p-list-row">
              <span className="p-list-label">
                <span className="p-list-title">{u.name}</span>
                <span className="p-list-subtitle">{u.phone}</span>
              </span>
              <span className="p-list-detail">
                {u.role === "admin" ? "Administrador" : "Vendedor"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
