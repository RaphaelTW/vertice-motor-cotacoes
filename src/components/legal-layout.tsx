import type { ReactNode } from "react";
import { Brand } from "./ui";
import { policyVersion } from "../lib/privacy-storage";

export function LegalLayout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="manual-page legal-page">
      <Brand />
      <nav aria-label="Documentos legais" className="legal-nav">
        <a href="/privacidade">Privacidade</a>
        <a href="/cookies">Cookies</a>
        <a href="/termos">Termos de uso</a>
        <a href="/">Voltar ao Vértice</a>
      </nav>
      <h1>{title}</h1>
      <p className="muted">Versão {policyVersion} · Atualizada em 15/12/2026</p>
      {children}
    </main>
  );
}
