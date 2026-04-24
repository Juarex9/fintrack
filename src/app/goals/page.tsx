"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import Topbar from "@/components/layout/Topbar";
import { currentMonth } from "@/libs/utils/dates";
import { formatARS } from "@/libs/utils/currency";
import { uid } from "@/libs/utils/id";
import { goalsStorage } from "@/libs/storage/goal.storage";
import type { Goal, GoalPriority } from "@/types/finance";

function progressPct(goal: Goal): number {
  if (goal.targetAmount <= 0) return 0;
  return Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
}

export default function GoalsPage() {
  const { t } = useTranslation();
  const [month, setMonth] = React.useState(currentMonth());
  const [mounted, setMounted] = React.useState(false);
  const [goals, setGoals] = React.useState<Goal[]>([]);

  React.useEffect(() => {
    setMounted(true);
    setGoals(goalsStorage.list());
  }, []);

  // Form state
  const [formName, setFormName] = React.useState("");
  const [formTarget, setFormTarget] = React.useState("");
  const [formCurrent, setFormCurrent] = React.useState("");
  const [formDeadline, setFormDeadline] = React.useState("");
  const [formPriority, setFormPriority] = React.useState<GoalPriority>("medium");
  const [formError, setFormError] = React.useState<string | null>(null);

  function refresh() {
    setGoals(goalsStorage.list());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    if (!formName.trim() || formName.trim().length < 2) {
      setFormError(t("goals.form.errors.nameTooShort"));
      return;
    }
    
    const targetNum = Number(formTarget);
    if (!targetNum || targetNum <= 0) {
      setFormError(t("goals.form.errors.targetPositive"));
      return;
    }

    const goal: Goal = {
      id: uid(),
      name: formName.trim(),
      targetAmount: targetNum,
      currentAmount: Math.max(0, Number(formCurrent || 0)),
      deadline: formDeadline?.trim() || undefined,
      priority: formPriority,
      status: "active",
      createdAt: new Date().toISOString(),
    };

    goalsStorage.create(goal);
    refresh();

    // Reset form
    setFormName("");
    setFormTarget("");
    setFormCurrent("");
    setFormDeadline("");
    setFormPriority("medium");
    setFormError(null);
  }

  function updateGoal(goal: Goal) {
    goalsStorage.update(goal);
    refresh();
  }

  if (!mounted) {
    return <Topbar title="Goals" month={month} onMonthChange={setMonth} subtitle="Track your savings goals" />;
  }

  return (
    <>
      <Topbar title="Goals" month={month} onMonthChange={setMonth} subtitle="Track your savings goals" />

      <div className="p-6 space-y-6">
        {/* Create goal */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/30 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-100">
              {t("goals.form.title")}
            </h2>
            <div className="text-xs text-slate-400">{t("goals.form.storageHint")}</div>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 grid gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="text-xs text-slate-400">{t("goals.form.name")}</label>
              <input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40"
                placeholder={t("goals.form.namePlaceholder")}
              />
            </div>

            <div className="md:col-span-3">
              <label className="text-xs text-slate-400">{t("goals.form.target")}</label>
              <input
                type="number"
                value={formTarget}
                onChange={(e) => setFormTarget(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-slate-400">{t("goals.form.current")}</label>
              <input
                type="number"
                value={formCurrent}
                onChange={(e) => setFormCurrent(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-slate-400">{t("goals.form.priority")}</label>
              <select
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value as GoalPriority)}
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                <option value="low">{t("goals.priority.low")}</option>
                <option value="medium">{t("goals.priority.medium")}</option>
                <option value="high">{t("goals.priority.high")}</option>
              </select>
            </div>

            <div className="md:col-span-10">
              <label className="text-xs text-slate-400">{t("goals.form.deadlineOptional")}</label>
              <input
                type="date"
                value={formDeadline}
                onChange={(e) => setFormDeadline(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/40 px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <div className="md:col-span-2 flex items-end">
              {formError && (
                <p className="text-xs text-rose-400 mb-1">{formError}</p>
              )}
              <button
                type="submit"
                className="h-10 w-full rounded-xl bg-indigo-500 text-sm font-medium text-white hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                {t("goals.form.add")}
              </button>
            </div>
          </form>
        </div>

        {/* Goals list */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/30">
          <div className="border-b border-white/10 px-5 py-3">
            <h2 className="text-sm font-medium text-slate-100">
              {t("goals.list.title", { count: goals.length })}
            </h2>
          </div>

          <div className="p-4 space-y-3">
            {goals.length === 0 ? (
              <div className="text-sm text-slate-400">{t("goals.empty")}</div>
            ) : (
              goals.map((g) => {
                const pct = progressPct(g);
                const done = g.status === "done";
                return (
                  <div
                    key={g.id}
                    className="rounded-2xl border border-white/10 bg-slate-950/30 p-4"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-medium text-slate-100 truncate">
                            {g.name}
                          </div>

                          <span className="text-xs rounded-lg px-2 py-1 bg-white/5 text-slate-300">
                            {t(`goals.priority.${g.priority}`)}
                          </span>

                          {done && (
                            <span className="text-xs rounded-lg px-2 py-1 bg-emerald-500/15 text-emerald-300">
                              {t("goals.badges.done")}
                            </span>
                          )}
                        </div>

                        <div className="mt-1 text-xs text-slate-500">
                          {formatARS(g.currentAmount)} / {formatARS(g.targetAmount)}
                          {g.deadline ? ` • ${t("goals.labels.deadline")} ${g.deadline}` : ""}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={g.currentAmount}
                          onChange={(e) =>
                            updateGoal({
                              ...g,
                              currentAmount: Math.max(0, Number(e.target.value)),
                            })
                          }
                          className="h-9 w-32 rounded-xl border border-white/10 bg-slate-950/40 px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/40"
                        />

                        <button
                          onClick={() =>
                            updateGoal({ ...g, status: g.status === "done" ? "active" : "done" })
                          }
                          className="h-9 rounded-xl bg-white/5 px-3 text-sm text-slate-100 hover:bg-white/10"
                        >
                          {g.status === "done" ? t("goals.actions.reopen") : t("goals.actions.markDone")}
                        </button>

                        <button
                          onClick={() => {
                            goalsStorage.remove(g.id);
                            refresh();
                          }}
                          className="h-9 rounded-xl px-3 text-sm text-slate-400 hover:bg-white/5 hover:text-slate-100"
                        >
                          {t("actions.delete")}
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 h-2 w-full rounded-full bg-white/10">
                      <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-2 text-xs text-slate-500">
                      {t("goals.labels.complete", { pct: Math.round(pct) })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}