import { StorageNotice } from "../components/storage-notice";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import { initialAppearanceScript } from "../lib/privacy-storage";
import { ThemeSync } from "../components/theme-sync";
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

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="p-type p-auto-dark-mode" suppressHydrationWarning>
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: initialAppearanceScript }}
        />
        <ThemeSync />
        {children}
        <StorageNotice />
      </body>
    </html>
  );
}
