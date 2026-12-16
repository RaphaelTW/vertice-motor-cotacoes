export const policyVersion = "2026-12-15";
export const consentKey = "vertice.consent";
export const optionalKeys = {
  appearance: "vertice.appearance",
  sidebar: "vertice.sidebar-closed",
} as const;

export type OptionalCategory = keyof typeof optionalKeys;
export type Consent = {
  version: string;
  appearance: boolean;
  sidebar: boolean;
  updated_at: string;
};

const memory: Partial<Record<OptionalCategory, string>> = {};
let sessionConsent: Consent | null = null;

function storage() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function valid(value: unknown): value is Consent {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Consent>;
  return (
    item.version === policyVersion &&
    typeof item.appearance === "boolean" &&
    typeof item.sidebar === "boolean" &&
    (item.appearance || item.sidebar) &&
    typeof item.updated_at === "string"
  );
}

export function getConsent(): Consent | null {
  const store = storage();
  if (!store) return sessionConsent;
  try {
    const raw = store.getItem(consentKey);
    if (!raw) return sessionConsent;
    const parsed: unknown = JSON.parse(raw);
    return valid(parsed) ? parsed : sessionConsent;
  } catch {
    return sessionConsent;
  }
}

export function cleanLegacyPreferences() {
  const store = storage();
  if (!store) return;
  try {
    store.removeItem("vertice.storage-notice");
    if (!getConsent()) {
      store.removeItem(consentKey);
      Object.values(optionalKeys).forEach((key) => store.removeItem(key));
    }
  } catch {
    // Browsers can disable storage; the application still works in memory.
  }
}

export function readOptional(category: OptionalCategory): string | null {
  if (memory[category] !== undefined) return memory[category] ?? null;
  if (!getConsent()?.[category]) return null;
  try {
    return storage()?.getItem(optionalKeys[category]) ?? null;
  } catch {
    return null;
  }
}

export function writeOptional(category: OptionalCategory, value: string) {
  memory[category] = value;
  if (getConsent()?.[category]) {
    try {
      storage()?.setItem(optionalKeys[category], value);
    } catch {}
  }
  announce();
}

function announce() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event("vertice-privacy-change"));
}

export function saveConsent(options: Pick<Consent, "appearance" | "sidebar">) {
  if (!options.appearance && !options.sidebar) {
    rejectOptional();
    return false;
  }
  const consent: Consent = {
    version: policyVersion,
    ...options,
    updated_at: new Date().toISOString(),
  };
  sessionConsent = consent;
  let persisted = false;
  try {
    const store = storage();
    if (store) {
      store.setItem(consentKey, JSON.stringify(consent));
      for (const category of Object.keys(optionalKeys) as OptionalCategory[]) {
        if (options[category]) {
          const value = memory[category];
          if (value !== undefined) store.setItem(optionalKeys[category], value);
        } else store.removeItem(optionalKeys[category]);
      }
      persisted = true;
    }
  } catch {}
  announce();
  return persisted;
}

export function rejectOptional() {
  sessionConsent = null;
  try {
    const store = storage();
    store?.removeItem(consentKey);
    Object.values(optionalKeys).forEach((key) => store?.removeItem(key));
    store?.removeItem("vertice.storage-notice");
  } catch {}
  announce();
}

export function clearOptionalPreferences() {
  delete memory.appearance;
  delete memory.sidebar;
  try {
    const store = storage();
    Object.values(optionalKeys).forEach((key) => store?.removeItem(key));
    store?.removeItem("vertice.storage-notice");
  } catch {}
  announce();
}

export function openConsentManager() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event("vertice-open-consent"));
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (
      event.key === consentKey ||
      event.key === optionalKeys.appearance ||
      event.key === optionalKeys.sidebar
    ) {
      sessionConsent = null;
      delete memory.appearance;
      delete memory.sidebar;
      announce();
    }
  });
}

// The same keys and policy version are used before React hydrates.
export const initialAppearanceScript = `(()=>{let a='auto';try{const c=JSON.parse(localStorage.getItem('${consentKey}')||'null');if(c&&c.version==='${policyVersion}'&&c.appearance===true&&typeof c.sidebar==='boolean'&&typeof c.updated_at==='string'){const v=localStorage.getItem('${optionalKeys.appearance}');if(v==='light'||v==='dark')a=v}}catch{}const d=a==='dark'||(a==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.body.classList.remove('p-auto-dark-mode','p-dark-mode','p-light-mode');document.body.classList.add(a==='auto'?'p-auto-dark-mode':d?'p-dark-mode':'p-light-mode');document.body.dataset.appearance=a;document.documentElement.dataset.bsTheme=d?'dark':'light';document.documentElement.style.colorScheme=d?'dark':'light'})()`;
