"use client";

import { useEffect, useState } from "react";
import { Cookie } from "@phosphor-icons/react";
import {
  cleanLegacyPreferences,
  getConsent,
  rejectOptional,
  saveConsent,
} from "../lib/privacy-storage";
import { primary, secondary } from "./ui";

export function StorageNotice() {
  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [appearance, setAppearance] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    cleanLegacyPreferences();
    setVisible(!getConsent());
    const open = () => {
      const consent = getConsent();
      setAppearance(consent?.appearance ?? false);
      setSidebar(consent?.sidebar ?? false);
      setCustomizing(true);
      setVisible(true);
    };
    const sync = () => setVisible(!getConsent());
    window.addEventListener("vertice-open-consent", open);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("vertice-open-consent", open);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function accept(options: { appearance: boolean; sidebar: boolean }) {
    if (!options.appearance && !options.sidebar) {
      reject();
      return;
    }
    const persisted = saveConsent(options);
    setVisible(persisted ? false : true);
    if (!persisted)
      setMessage(
        "O navegador bloqueou o armazenamento. Suas escolhas valerão apenas nesta página.",
      );
  }

  function reject() {
    rejectOptional();
    setVisible(false);
    setMessage("");
  }

  if (!visible) return null;
  return (
    <aside
      className="storage-notice"
      role="region"
      aria-label="Preferências de privacidade"
    >
      <header className="storage-notice-header">
        <span className="cookie-symbol" aria-hidden="true">
          <Cookie size={26} weight="duotone" />
        </span>
        <h2>Suas escolhas de privacidade</h2>
      </header>
      <p>
        Cookies mantêm seu acesso seguro. Tema e menu só são salvos com sua
        autorização. Rejeitar opcionais não impede o uso do Vértice.
      </p>
      {customizing && (
        <fieldset className="consent-options">
          <legend>Personalizar preferências</legend>
          <label>
            <input
              type="checkbox"
              checked={appearance}
              onChange={(e) => setAppearance(e.target.checked)}
            />{" "}
            Salvar aparência
          </label>
          <label>
            <input
              type="checkbox"
              checked={sidebar}
              onChange={(e) => setSidebar(e.target.checked)}
            />{" "}
            Salvar estado do menu
          </label>
          <small>
            Não utilizamos cookies de publicidade ou telemetria opcional.
          </small>
        </fieldset>
      )}
      {message && <p role="status">{message}</p>}
      {message && (
        <button
          type="button"
          className={secondary}
          onClick={() => setVisible(false)}
        >
          Continuar sem salvar
        </button>
      )}
      <div className="consent-actions">
        <button
          type="button"
          className={primary}
          onClick={() => accept({ appearance: true, sidebar: true })}
        >
          Aceitar todos
        </button>
        <button type="button" className={primary} onClick={reject}>
          Rejeitar opcionais
        </button>
        {customizing ? (
          <button
            type="button"
            className={secondary}
            onClick={() => accept({ appearance, sidebar })}
          >
            Salvar preferências
          </button>
        ) : (
          <button
            type="button"
            className={secondary}
            onClick={() => setCustomizing(true)}
          >
            Personalizar preferências
          </button>
        )}
      </div>
      <nav className="consent-links" aria-label="Documentos de privacidade">
        <a href="/privacidade">Política de Privacidade</a>
        <a href="/cookies">Política de Cookies</a>
      </nav>
    </aside>
  );
}
