"use client";
import { useEffect, useState } from "react";
import { Cookie } from "@phosphor-icons/react";
export function StorageNotice() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    try {
      setVisible(localStorage.getItem("vertice.storage-notice") !== "1");
    } catch {
      setVisible(true);
    }
  }, []);
  function dismiss() {
    try {
      localStorage.setItem("vertice.storage-notice", "1");
    } catch {}
    setVisible(false);
  }
  if (!visible) return null;
  return (
    <aside
      className="storage-notice"
      aria-label="Cookies e armazenamento local"
    >
      <span className="cookie-symbol">
        <Cookie size={48} weight="duotone" />
      </span>
      <h2>Seu espaço, do seu jeito</h2>
      <p>
        Usamos cookies para manter seu acesso e armazenamento local para lembrar
        o tema e suas preferências. Não usamos cookies de publicidade ou análise
        de navegação.
      </p>
      <div>
        <a href="/privacidade">Privacidade e armazenamento</a>
        <button
          className="p-button p-button-primary p-button-touch"
          onClick={dismiss}
        >
          Entendi
        </button>
      </div>
    </aside>
  );
}
