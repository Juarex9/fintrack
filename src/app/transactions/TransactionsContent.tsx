"use client";

import React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Topbar from "@/components/layout/Topbar";
import { transactionsStorage } from "@/libs/storage/transactions.storage";
import { categoriesStorage } from "@/libs/storage/categories.storage";
import { currentMonth, currentISODate } from "@/libs/utils/dates";
import { formatARS } from "@/libs/utils/currency";
import { uid } from "@/libs/utils/id";
import type { Transaction, TxType } from "@/types/finance";

type SortKey = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function includesQ(text: string | undefined, q: string) {
  if (!q) return true;
  return (text ?? "").toLowerCase().includes(q.toLowerCase());
}

function cmp(sort: SortKey) {
  switch (sort) {
    case "date_asc":
      return (a: Transaction, b: Transaction) => a.date.localeCompare(b.date);
    case "amount_desc":
      return (a: Transaction, b: Transaction) => b.amount - a.amount;
    case "amount_asc":
      return (a: Transaction, b: Transaction) => a.amount - b.amount;
    case "date_desc":
    default:
      return (a: Transaction, b: Transaction) => b.date.localeCompare(a.date);
  }
}

export default function TransactionsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    categoriesStorage.ensureSeeded();
  }, []);

  const initialMonth = searchParams.get("month") ?? currentMonth();
  const initialType = (searchParams.get("type") as TxType | null) ?? null;
  const initialCategory = searchParams.get("category") ?? null;
  const initialQ = searchParams.get("q") ?? "";
  const initialSort = (searchParams.get("sort") as SortKey | null) ?? "date_desc";
  const initialFrom = searchParams.get("from") ?? "";
  const initialTo = searchParams.get("to") ?? "";

  const [month, setMonth] = React.useState(initialMonth);
  const [typeFilter, setTypeFilter] = React.useState<TxType | "all">(initialType ?? "all");
  const [categoryFilter, setCategoryFilter] = React.useState<string>(initialCategory ?? "all");
  const [q, setQ] = React.useState(initialQ);
  const [sort, setSort] = React.useState<SortKey>(initialSort);
  const [from, setFrom] = React.useState(initialFrom);
  const [to, setTo] = React.useState(initialTo);

  const [items, setItems] = React.useState<Transaction[]>([]);

  // Form state
  const [formType, setFormType] = React.useState<"income" | "expense">("expense");
  const [formAmount, setFormAmount] = React.useState("1");
  const [formDate, setFormDate] = React.useState(currentISODate());
  const [formCategoryId, setFormCategoryId] = React.useState("");
  const [formNote, setFormNote] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setItems(transactionsStorage.list());
  }, [mounted]);

  // Sync to URL
  React.useEffect(() => {
    if (!mounted) return;
    const params = new URLSearchParams();
    params.set("month", month);
    if (typeFilter !== "all") params.set("type", typeFilter);
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (q) params.set("q", q);
    if (sort && sort !== "date_desc") params.set("sort", sort);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    router.replace(`?${params.toString()}`);
  }, [month, typeFilter, categoryFilter, q, sort, from, to, mounted, router]);

  const categoriesForForm = React.useMemo(() => {
    const all = categoriesStorage.list();
    return all.filter((c) => c.kind === formType);
  }, [formType, mounted]);

  function refresh() {
    setItems(transactionsStorage.list());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    const amountNum = Number(formAmount);
    if (!amountNum || amountNum <= 0) {
      setFormError("Amount must be greater than 0");
      return;
    }
    if (!formCategoryId) {
      setFormError("Category is required");
      return;
    }

    const tx: Transaction = {
      id: uid(),
      type: formType,
      amount: amountNum,
      date: formDate,
      categoryId: formCategoryId,
      note: formNote?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    transactionsStorage.create(tx);
    refresh();

    setFormAmount("1");
    setFormDate(currentISODate());
    setFormCategoryId("");
    setFormNote("");
    setFormError(null);
  }

  const categoryOptions = React.useMemo(() => {
    return categoriesStorage
      .list()
      .filter((c) => (typeFilter === "all" ? true : c.kind === typeFilter));
  }, [typeFilter, mounted]);

  const filtered = React.useMemo(() => {
    const arr = items
      .filter((t) => t.date.startsWith(month))
      .filter((t) => (typeFilter === "all" ? true : t.type === typeFilter))
      .filter((t) => (categoryFilter === "all" ? true : t.categoryId === categoryFilter))
      .filter((t) => includesQ(t.note, q));

    const arr2 = arr
      .filter((t) => (!from ? true : t.date >= from))
      .filter((t) => (!to ? true : t.date <= to));

    return [...arr2].sort(cmp(sort));
  }, [items, month, typeFilter, categoryFilter, q, sort, from, to]);

  function clearFilters() {
    setTypeFilter("all");
    setCategoryFilter("all");
    setQ("");
    setSort("date_desc");
    setFrom("");
    setTo("");
  }

  if (!mounted) {
    return <Topbar title="Transactions" month={month} onMonthChange={setMonth} />;
  }

  return (
    <>
      <Topbar title="Transactions" month={month} onMonthChange={setMonth} />

      <div className="p-6 space-y-6">
        {/* FORM */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/30 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-100">Add transaction</h2>
            <div className="text-xs text-slate-400">LocalStorage</div>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 grid gap-3 md:grid-cols-12">
            <div className="md:col-span-2">
              <label className="text-xs text-slate-400">Type</label>
              <select
                value={formType}
                onChange={(e) => {
                  setFormType(e.target.value as "income" | "expense");
                  setFormCategoryId("");
                }}
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="text-xs text-slate-400">Amount</label>
              <input
                type="number"
                step="1"
                value={formAmount}
                onChange={(e) => setFormAmount(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
              {formError && <p className="mt-1 text-xs text-rose-400">{formError}</p>}
            </div>

            <div className="md:col-span-3">
              <label className="text-xs text-slate-400">Date</label>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <div className="md:col-span-4">
              <label className="text-xs text-slate-400">Category</label>
              <select
                value={formCategoryId}
                onChange={(e) => setFormCategoryId(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                <option value="">Select...</option>
                {categoriesForForm.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-10">
              <label className="text-xs text-slate-400">Note (optional)</label>
              <input
                value={formNote}
                onChange={(e) => setFormNote(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40"
                placeholder="e.g. groceries, uber..."
              />
            </div>

            <div className="md:col-span-2 flex items-end">
              <button
                type="submit"
                className="h-10 w-full rounded-xl bg-indigo-500 text-sm font-medium text-white hover:bg-indigo-400"
              >
                Save
              </button>
            </div>
          </form>
        </div>

        {/* LIST + FILTERS */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/30">
          <div className="px-5 py-3 border-b border-white/10 flex flex-col gap-3">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div className="text-sm font-medium text-slate-100">
                Transactions ({filtered.length})
              </div>
              <div className="flex gap-2">
                <button onClick={refresh} className="h-9 rounded-xl bg-white/5 px-3 text-sm text-slate-100">Refresh</button>
                <button onClick={clearFilters} className="h-9 rounded-xl bg-white/5 px-3 text-sm text-slate-100">Clear</button>
              </div>
            </div>
          </div>

          <div className="p-2">
            {filtered.length === 0 ? (
              <div className="p-6 text-sm text-slate-400">No transactions found.</div>
            ) : (
              <ul className="divide-y divide-white/5">
                {filtered.map((tx) => (
                  <li key={tx.id} className="flex items-center gap-3 px-3 py-3">
                    <div className={cx("h-9 w-9 rounded-xl flex items-center justify-center text-xs font-semibold", tx.type === "income" ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300")}>
                      {tx.type === "income" ? "+" : "-"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <div className="truncate text-sm text-slate-100">{tx.note || "Transaction"}</div>
                        <div className="text-sm font-medium text-slate-50">{formatARS(tx.amount)}</div>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                        <span>{tx.date}</span>
                        <span>{categoriesStorage.list().find((c) => c.id === tx.categoryId)?.name ?? "—"}</span>
                      </div>
                    </div>
                    <button onClick={() => { transactionsStorage.remove(tx.id); refresh(); }} className="rounded-lg px-3 py-2 text-xs text-slate-400 hover:bg-white/5">Delete</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}