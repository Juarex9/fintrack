import type { MonthlyBudget } from "@/types/finance";

const KEY = "fintrack.budgets.v1";

// Browser-only check
const isBrowser = typeof window !== "undefined";

type BudgetMap = Record<string, MonthlyBudget>;

function read(): BudgetMap {
  if (!isBrowser) return {};
  const raw = localStorage.getItem(KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as BudgetMap;
  } catch {
    return {};
  }
}

function write(map: BudgetMap) {
  if (!isBrowser) return;
  localStorage.setItem(KEY, JSON.stringify(map));
}

export const budgetsStorage = {
  get(month: string): MonthlyBudget | null {
    const map = read();
    return map[month] ?? null;
  },
  set(budget: MonthlyBudget): void {
    const map = read();
    map[budget.month] = budget;
    write(map);
  },
  list(): MonthlyBudget[] {
    const map = read();
    return Object.values(map);
  },
  replaceAll(items: MonthlyBudget[]): void {
    const map: BudgetMap = {};
    items.forEach((b) => {
      map[b.month] = b;
    });
    write(map);
  },
  reset(): void {
    write({});
  },
};