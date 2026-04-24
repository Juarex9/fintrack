"use client";

import { useEffect, useState, type ReactNode } from "react";
import "@/i18n";
import { useTranslation } from "react-i18next";
import { settingsStorage } from "@/libs/storage/settings.storage";
import { categoriesStorage } from "@/libs/storage/categories.storage";

export function Providers({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Initialize on mount
    categoriesStorage.ensureSeeded();
    
    // Apply theme
    try {
      const settings = settingsStorage.get();
      if (settings.theme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } catch {
      // Default to dark theme
      document.documentElement.classList.add("dark");
    }

    // Apply language
    try {
      const storedLang = localStorage.getItem("fintrack.lang");
      if (storedLang && (storedLang === "en" || storedLang === "es")) {
        i18n.changeLanguage(storedLang);
      }
    } catch {
      // Default to Spanish
    }

    setReady(true);
  }, [i18n]);

  // Render children even while loading to avoid hydration mismatch
  // Data will be available once client-side effects run
  return <>{children}</>;
}