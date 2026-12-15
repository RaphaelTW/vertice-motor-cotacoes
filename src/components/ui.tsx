"use client";
import type { InputHTMLAttributes, ReactNode } from "react";
import {
  ShieldCheck,
  ArrowRight,
  CheckCircle,
  WarningCircle,
} from "@phosphor-icons/react";
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="Vértice início">
      <img
        className="brand-logo"
        src="/logo.png"
        alt=""
        width={48}
        height={48}
      />
      <span>
        <strong>
          vértice<span className="brand-dot">.</span>
        </strong>
        <small>PROTEÇÃO QUE SEGUE COM VOCÊ</small>
      </span>
    </a>
  );
}
export function Field({
  label,
  name,
  ...props
}: { label: string; name: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <input className="p-field p-field-touch" name={name} {...props} />
    </label>
  );
}
export function Select({
  label,
  children,
  ...props
}: {
  label: string;
  children: ReactNode;
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <span className="p-select p-select-touch">
        <select {...props}>{children}</select>
      </span>
    </label>
  );
}
export function Notice({
  children,
  success = false,
}: {
  children: ReactNode;
  success?: boolean;
}) {
  return (
    <div className={"notice " + (success ? "success" : "")} role="status">
      {success ? <CheckCircle size={20} /> : <WarningCircle size={20} />}
      <span>{children}</span>
    </div>
  );
}
export function Empty({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: () => void;
}) {
  return (
    <div className="p-empty-state empty">
      <div className="p-empty-state__glyph">
        <ShieldCheck weight="duotone" />
      </div>
      <h3 className="p-empty-state__title">{title}</h3>
      <p className="p-empty-state__message">{description}</p>
      {action && (
        <button
          className="p-button p-button-primary p-button-touch"
          onClick={action}
        >
          Criar negociação <ArrowRight />
        </button>
      )}
    </div>
  );
}
export const primary = "p-button p-button-primary p-button-touch";
export const secondary = "p-button p-button-tinted p-button-touch";
