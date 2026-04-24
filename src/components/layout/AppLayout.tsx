"use client";

import React, { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import { categoriesStorage } from "@/libs/storage/categories.storage";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  React.useEffect(() => {
    categoriesStorage.ensureSeeded();
  }, []);

  return (
    <div className="min-h-screen bg-app text-app">
      <div className="flex">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
        <main className="min-h-screen flex-1">
          <div className="mx-auto max-w-[1400px] px-0">{children}</div>
        </main>
      </div>
    </div>
  );
}