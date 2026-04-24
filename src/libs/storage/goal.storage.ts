import type { Goal } from "@/types/finance";

const KEY = "fintrack.goals.v1";

// Browser-only check
const isBrowser = typeof window !== "undefined";

function read(): Goal[] {
  if (!isBrowser) return [];
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Goal[];
  } catch {
    return [];
  }
}

function write(items: Goal[]) {
  if (!isBrowser) return;
  localStorage.setItem(KEY, JSON.stringify(items));
}

export const goalsStorage = {
  list(): Goal[] {
    return read().sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  },
  create(goal: Goal): void {
    const items = read();
    items.push(goal);
    write(items);
  },
  update(goal: Goal): void {
    const items = read().map((g) => (g.id === goal.id ? goal : g));
    write(items);
  },
  remove(id: string): void {
    write(read().filter((g) => g.id !== id));
  },
  replaceAll(items: Goal[]): void {
    write(items);
  },
  reset(): void {
    write([]);
  },
};