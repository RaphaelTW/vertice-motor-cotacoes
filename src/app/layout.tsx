import { StorageNotice } from "../components/storage-notice";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "bootstrap/dist/css/bootstrap-grid.min.css";
import "bootstrap/dist/css/bootstrap-utilities.min.css";
import "@codedgar/puppertino";
import "./globals.css";
import "./vertice.css";

export const metadata: Metadata = {
  title: "Vértice | Proteção veicular",
  description:
    "Vértice: do primeiro contato à proteção ideal. Cotações de proteção veicular com clareza.",
};

// Antes da primeira pintura, aplica a preferência que já foi escolhida pelo usuário.
const initializeTheme = `(()=>{let a='auto';try{const v=localStorage.getItem('vertice.appearance');if(v==='light'||v==='dark')a=v}catch{}const d=a==='dark'||(a==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.body.classList.remove('p-auto-dark-mode','p-dark-mode','p-light-mode');document.body.classList.add(a==='auto'?'p-auto-dark-mode':d?'p-dark-mode':'p-light-mode');document.body.dataset.appearance=a;document.documentElement.dataset.bsTheme=d?'dark':'light';document.documentElement.style.colorScheme=d?'dark':'light'})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="p-type p-auto-dark-mode" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: initializeTheme }} />
        {children}
        <StorageNotice />
      </body>
    </html>
  );
}
