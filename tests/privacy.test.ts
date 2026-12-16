import { test } from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import {
  cleanLegacyPreferences,
  clearOptionalPreferences,
  consentKey,
  getConsent,
  initialAppearanceScript,
  optionalKeys,
  readOptional,
  rejectOptional,
  saveConsent,
  writeOptional,
} from "../src/lib/privacy-storage";
import { proposalExpired } from "../src/lib/proposal-expiry";
import { toPublicProposal } from "../src/lib/public-proposal";
import type { Snapshot } from "../src/components/proposal";

test("preferências opcionais só persistem com autorização vigente", () => {
  const values = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
  const previous = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage,
    dispatchEvent: () => {},
  };
  try {
    values.set("vertice.storage-notice", "1");
    values.set(optionalKeys.appearance, "dark");
    cleanLegacyPreferences();
    assert.equal(values.has("vertice.storage-notice"), false);
    assert.equal(values.has(optionalKeys.appearance), false);
    writeOptional("appearance", "dark");
    writeOptional("sidebar", "1");
    assert.equal(readOptional("appearance"), "dark");
    assert.equal(values.has(optionalKeys.appearance), false);
    assert.equal(values.has(optionalKeys.sidebar), false);
    assert.equal(saveConsent({ appearance: true, sidebar: true }), true);
    assert.equal(values.get(optionalKeys.appearance), "dark");
    assert.equal(values.get(optionalKeys.sidebar), "1");
    assert.equal(getConsent()?.appearance, true);
    rejectOptional();
    assert.equal(values.has(consentKey), false);
    assert.equal(values.has(optionalKeys.appearance), false);
    assert.equal(readOptional("appearance"), "dark");
    clearOptionalPreferences();
    assert.equal(readOptional("appearance"), null);
    values.set(
      consentKey,
      JSON.stringify({
        version: "old",
        appearance: true,
        sidebar: true,
        updated_at: "old",
      }),
    );
    values.set(optionalKeys.appearance, "light");
    cleanLegacyPreferences();
    assert.equal(values.has(optionalKeys.appearance), false);
    assert.equal(getConsent(), null);
  } finally {
    (globalThis as { window?: unknown }).window = previous;
  }
});

test("tema inicial ignora preferências sem consentimento vigente", () => {
  const values = new Map<string, string>([[optionalKeys.appearance, "dark"]]);
  function render() {
    const classes = new Set<string>();
    const body = {
      classList: {
        remove: (...names: string[]) =>
          names.forEach((name) => classes.delete(name)),
        add: (name: string) => classes.add(name),
      },
      dataset: {} as Record<string, string>,
    };
    runInNewContext(initialAppearanceScript, {
      localStorage: { getItem: (key: string) => values.get(key) ?? null },
      document: { body, documentElement: { dataset: {}, style: {} } },
      matchMedia: () => ({ matches: false }),
    });
    return body.dataset.appearance;
  }
  assert.equal(render(), "auto");
  values.set(
    consentKey,
    JSON.stringify({
      version: "2026-12-15",
      appearance: true,
      sidebar: false,
      updated_at: "now",
    }),
  );
  assert.equal(render(), "dark");
  values.set(
    consentKey,
    JSON.stringify({
      version: "old",
      appearance: true,
      sidebar: false,
      updated_at: "now",
    }),
  );
  assert.equal(render(), "auto");
});

test("a proposta deixa de ser pública após sete dias", () => {
  const snapshot = { input: { data: "2026-12-01" } } as Snapshot;
  assert.equal(proposalExpired(snapshot, "2026-12-08"), false);
  assert.equal(proposalExpired(snapshot, "2026-12-09"), true);
});

test("a proposta pública não serializa contato e placa completos do cliente", () => {
  const snapshot = {
    input: {
      marca: "Hyundai",
      modelo: "Creta",
      base: "interna",
      data: "2026-12-15",
    },
    customer: {
      nome: "Maria Silva",
      email: "maria@example.com",
      celular: "11987654321",
      placa: "ABC1234",
    },
    result: { status: "ok" },
    seller: { nome: "Consultor", celular: "11911112222" },
    created_at: "2026-12-15",
  } as Snapshot;
  const publicSnapshot = toPublicProposal(snapshot);
  assert.deepEqual(publicSnapshot.customer, { nome: "Maria", placa: "ABC" });
  const serialized = JSON.stringify(publicSnapshot);
  for (const value of [
    "Silva",
    "maria@example.com",
    "11987654321",
    "ABC1234",
    "interna",
    "2026-12-15",
  ])
    assert.equal(serialized.includes(value), false);
  assert.equal(serialized.includes("11911112222"), true);
});
