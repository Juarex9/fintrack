import type { Transaction } from "@/types/finance";

const KEY = "fintrack.transactions.v1";

// Browser-only check
const isBrowser = typeof window !== "undefined";

function read(): Transaction[] {
  if (!isBrowser) return [];
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Transaction[];
  } catch {
    return [];
  }
}

function write(items: Transaction[]) {
  if (!isBrowser) return;
  localStorage.setItem(KEY, JSON.stringify(items));
}

export const transactionsStorage = {
  list(): Transaction[] {
    return read().sort((a, b) => b.date.localeCompare(a.date));
  },
  create(tx: Transaction): void {
    const items = read();
    items.push(tx);
    write(items);
  },
  remove(id: string): void {
    write(read().filter((t) => t.id !== id));
  },
  replaceAll(items: Transaction[]): void {
    write(items);
  },
  reset(): void {
    write([]);
  },
};