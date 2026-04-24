"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Target,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type SidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
};

function cx(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/budgets", label: "Budgets", icon: Wallet },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppLayoutClient({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-app text-app">
      <div className="flex">
        {/* SIDEBAR */}
        <aside
          className={cx(
            "h-screen sticky top-0 flex flex-col border-r border-app bg-app text-app",
            collapsed ? "w-20" : "w-72"
          )}
        >
          {/* Brand */}
          <div className="flex items-center gap-3 px-4 py-4">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500/90 to-cyan-400/80" />
            {!collapsed && (
              <div className="leading-tight">
                <div className="font-semibold tracking-tight">FinTrack</div>
                <div className="text-xs text-muted">Personal Finance</div>
              </div>
            )}

            <button
              onClick={() => setCollapsed((v) => !v)}
              className={cx(
                "ml-auto inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/5",
                collapsed && "ml-0"
              )}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          </div>

          {/* Nav */}
          <nav className="px-3 py-2 flex-1">
            <div className={cx("text-xs text-muted px-3 pb-2", collapsed && "sr-only")}>
              Overview
            </div>

            <ul className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.href === "/" 
                  ? pathname === "/" 
                  : pathname.startsWith(item.href);
                
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cx(
                        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                        "hover:bg-white/5",
                        isActive && "bg-white/5 ring-1 ring-white/10",
                        collapsed && "justify-center"
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon
                        size={18}
                        className={cx(
                          "shrink-0 transition-colors",
                          isActive ? "text-indigo-400" : "text-muted group-hover:text-app"
                        )}
                      />
                      {!collapsed && <span className="text-slate-200">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Profile */}
          <div className="mt-auto p-3">
            <div className={cx("mt-3 flex items-center gap-3 rounded-xl px-3 py-3", "bg-white/5")}>
              <div className="h-9 w-9 rounded-full bg-slate-700" />
              {!collapsed && (
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">User</div>
                  <div className="truncate text-xs text-slate-400">Plan</div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-h-screen flex-1 overflow-auto">
          <div className="mx-auto max-w-[1400px] px-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}