"use client";

import React from "react";
import Topbar from "@/components/layout/Topbar";
import { transactionsStorage } from "@/libs/storage/transactions.storage";
import { budgetsStorage } from "@/libs/storage/budgets.storage";
import { goalsStorage } from "@/libs/storage/goal.storage";
import { categoriesStorage } from "@/libs/storage/categories.storage";
import { currentMonth } from "@/libs/utils/dates";
import { formatARS } from "@/libs/utils/currency";
import {
  filterByMonth,
  sumIncome,
  sumExpense,
} from "@/libs/utils/calculations";

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-4">
      <div className="text-sm text-slate-400">{label}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-50">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  );
}

export default function DashboardContent() {
  const [month, setMonth] = React.useState(currentMonth());
  const [mounted, setMounted] = React.useState(false);

  // Always call hooks in the same order
  React.useEffect(() => {
    setMounted(true);
  }, []);

  // All useMemo calls - always called, even when not mounted
  const categories = React.useMemo(() => categoriesStorage.list(), [mounted]);
  const transactions = React.useMemo(() => transactionsStorage.list(), [mounted]);
  const monthTx = React.useMemo(() => filterByMonth(transactions, month), [transactions, month]);
  const income = React.useMemo(() => sumIncome(monthTx), [monthTx]);
  const expense = React.useMemo(() => sumExpense(monthTx), [monthTx]);
  const balance = income - expense;

  const budget = React.useMemo(() => budgetsStorage.get(month), [month, mounted]);
  const budgetTotal = budget?.totalAmount ?? 0;
  const budgetPct = budgetTotal > 0 ? Math.min(999, (expense / budgetTotal) * 100) : 0;

  const goals = React.useMemo(() => goalsStorage.list(), [mounted]);
  const activeGoals = goals.filter((g) => g.status !== "paused").slice(0, 3);

  // Loading state - render same structure to avoid hydration mismatch
  if (!mounted) {
    const loadingIncome = "—";
    const loadingExpense = "—";
    const loadingBalance = "—";
    const loadingBudget = "—";

    return (
      <>
        <Topbar title="Dashboard" month={month} onMonthChange={setMonth} subtitle="Track budgets, spending, and savings goals." />

        <div className="p-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Income (month)" value={loadingIncome} hint="..." />
            <StatCard label="Expenses (month)" value={loadingExpense} hint="..." />
            <StatCard label="Balance" value={loadingBalance} hint="..." />
            <StatCard label="Budget usage" value={loadingBudget} hint="Set a monthly budget" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Topbar title="Dashboard" month={month} onMonthChange={setMonth} subtitle="Track budgets, spending, and savings goals." />

      <div className="p-6 space-y-6">
        {/* KPI row */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Income (month)"
            value={formatARS(income)}
            hint={`${monthTx.filter((x) => x.type === "income").length} income transactions`}
          />
          <StatCard
            label="Expenses (month)"
            value={formatARS(expense)}
            hint={`${monthTx.filter((x) => x.type === "expense").length} expense transactions`}
          />
          <StatCard
            label="Balance"
            value={formatARS(balance)}
            hint="Income - expenses"
          />
          <StatCard
            label="Budget usage"
            value={budgetTotal > 0 ? `${Math.round(budgetPct)}%` : "—"}
            hint={
              budgetTotal > 0
                ? `${formatARS(expense)} / ${formatARS(budgetTotal)}`
                : "Set a monthly budget"
            }
          />
        </div>

        {/* Placeholder for charts */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/30 p-4">
          <h2 className="text-sm font-medium text-slate-100 mb-4">Spending over time</h2>
          <div className="h-64 flex items-center justify-center text-slate-500 border-2 border-dashed border-white/15 rounded-xl">
            Charts coming soon
          </div>
        </div>

        {/* Goals preview */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/30 p-4">
          <h2 className="text-sm font-medium text-slate-100 mb-4">Goals</h2>
          {activeGoals.length === 0 ? (
            <div className="text-sm text-slate-400">No goals yet.</div>
          ) : (
            <div className="space-y-3">
              {activeGoals.map((g) => {
                const pct = g.targetAmount > 0 ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0;
                return (
                  <div key={g.id} className="rounded-xl border border-white/10 bg-slate-950/30 p-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-200">{g.name}</span>
                      <span className="text-slate-400">{Math.round(pct)}%</span>
                    </div>
                    <div className="mt-2 text-xs text-slate-500">
                      {formatARS(g.currentAmount)} / {formatARS(g.targetAmount)}
                    </div>
                    <div className="mt-3 h-2 w-full rounded-full bg-white/10">
                      <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}