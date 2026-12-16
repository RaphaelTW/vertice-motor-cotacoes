"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Driver } from "driver.js";
import "driver.js/dist/driver.css";
import "./tutorial.css";
import { TutorialAvatar } from "./tutorial-avatar";
import { manualSteps } from "./tutorial-steps";
import { primary, secondary } from "../ui";

type Phase = "idle" | "welcome" | "guiding" | "completed";
export function TutorialGuide() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const instance = useRef<Driver | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const launching = useRef(false);
  const completed = useRef(false);
  const [error, setError] = useState("");
  useEffect(() => {
    alive.current = true;
    setMounted(true);
    return () => {
      alive.current = false;
      instance.current?.destroy();
    };
  }, []);
  useEffect(() => {
    if (phase !== "welcome" && phase !== "completed") return;
    const previous = document.activeElement as HTMLElement | null;
    dialog.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const keyboard = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setPhase("idle");
        launcher.current?.focus();
      }
      if (e.key === "Tab") {
        const buttons =
          dialog.current?.querySelectorAll<HTMLElement>("button,a[href]");
        if (!buttons?.length) return;
        const first = buttons[0],
          last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", keyboard);
    return () => {
      document.removeEventListener("keydown", keyboard);
      previous?.focus();
    };
  }, [phase]);
  function close() {
    setPhase("idle");
    requestAnimationFrame(() => launcher.current?.focus());
  }
  async function begin() {
    if (launching.current || instance.current) return;
    launching.current = true;
    completed.current = false;
    setError("");
    try {
      const { driver } = await import("driver.js");
      if (!alive.current) return;
      const steps = manualSteps();
      if (!steps.length) {
        close();
        return;
      }
      setPhase("guiding");
      const guide = driver({
        steps,
        animate: !matchMedia("(prefers-reduced-motion: reduce)").matches,
        showProgress: true,
        progressText: "Etapa {{current}} de {{total}}",
        nextBtnText: "Próximo",
        prevBtnText: "Voltar",
        doneBtnText: "Finalizar",
        popoverClass: "vertice-tour",
        overlayOpacity: 0.45,
        stageRadius: 16,
        allowClose: true,
        allowKeyboardControl: true,
        disableActiveInteraction: true,
        onPopoverRender: (popover) => {
          const slot = document.createElement("div");
          slot.className = "rapha-tour-portrait";
          popover.wrapper.prepend(slot);
          setHost(slot);
          popover.closeButton.setAttribute("aria-label", "Encerrar tutorial");
        },
        onNextClick: () => {
          if (guide.isLastStep()) {
            completed.current = true;
            guide.destroy();
          } else guide.moveNext();
        },
        onDestroyed: () => {
          instance.current = null;
          if (alive.current) {
            setHost(null);
            setPhase(completed.current ? "completed" : "idle");
            if (!completed.current)
              requestAnimationFrame(() => launcher.current?.focus());
          }
        },
      });
      instance.current = guide;
      guide.drive();
    } catch {
      instance.current?.destroy();
      close();
      setError("Não foi possível iniciar. Tente novamente.");
    } finally {
      launching.current = false;
    }
  }
  return (
    <>
      <aside
        className="rapha-launcher"
        aria-label="Assistente Virtual do Vértice"
        hidden={phase !== "idle"}
      >
        <div className="rapha-bubble">
          <strong>Precisa de ajuda?</strong>
          {error && <span role="alert">{error}</span>}
          <button
            ref={launcher}
            className={primary}
            onClick={() => setPhase("welcome")}
          >
            Iniciar tutorial
          </button>
        </div>
        <TutorialAvatar pose="pensando" />
      </aside>
      {host &&
        phase === "guiding" &&
        createPortal(<TutorialAvatar pose="apontando" />, host)}
      {mounted &&
        (phase === "welcome" || phase === "completed") &&
        createPortal(
          <div className="rapha-dialog-backdrop">
            <div
              ref={dialog}
              className="rapha-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="rapha-heading"
            >
              <TutorialAvatar
                pose={phase === "completed" ? "joinha" : "pensando"}
              />
              <div>
                <span className="rapha-identification">
                  Rapha · Assistente Virtual do Vértice
                </span>
                <h2 id="rapha-heading">
                  {phase === "welcome"
                    ? "Olá, eu sou o Rapha!"
                    : "Parabéns! Você concluiu o tutorial."}
                </h2>
                <p>
                  {phase === "welcome"
                    ? "Sou o assistente virtual do Vértice. Vou acompanhar você e mostrar como transformar uma negociação em uma proposta de proteção veicular. Vamos começar?"
                    : "Agora você já conhece o fluxo de uma negociação no Vértice, desde o primeiro atendimento até o compartilhamento da proposta. Sempre que precisar, estarei aqui para ajudar!"}
                </p>
                <div className="rapha-dialog-actions">
                  {phase === "welcome" ? (
                    <>
                      <button className={primary} onClick={() => void begin()}>
                        Vamos começar
                      </button>
                      <button className={secondary} onClick={close}>
                        Agora não
                      </button>
                    </>
                  ) : (
                    <>
                      <button className={primary} onClick={close}>
                        Concluir tutorial
                      </button>
                      <button
                        className={secondary}
                        onClick={() => void begin()}
                      >
                        Reiniciar tutorial
                      </button>
                      <a className={secondary} href="/">
                        Ir para o sistema
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
