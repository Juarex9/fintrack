import type { AppSettings } from "@/types/finance";

const DEFAULTS: AppSettings = {
  language: "es",
  currency: "ARS",
  weekStartsOn: "monday",
  budgetAlertsEnabled: true,
  budgetWarningThreshold: 0.8,
  theme: "dark",
};

const KEY = "fintrack.settings.v1";

// Browser-only check
const isBrowser = typeof window !== "undefined";

function read(): AppSettings {
  if (!isBrowser) return DEFAULTS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULTS,
      ...parsed,
      budgetWarningThreshold:
        typeof parsed.budgetWarningThreshold === "number"
          ? Math.min(0.95, Math.max(0.1, parsed.budgetWarningThreshold))
          : DEFAULTS.budgetWarningThreshold,
    };
  } catch {
    return DEFAULTS;
  }
}

function write(next: AppSettings) {
  if (!isBrowser) return;
  localStorage.setItem(KEY, JSON.stringify(next));
}

export const settingsStorage = {
  get(): AppSettings {
    return read();
  },
  set(next: AppSettings) {
    write(next);
  },
  reset() {
    write(DEFAULTS);
  },
};