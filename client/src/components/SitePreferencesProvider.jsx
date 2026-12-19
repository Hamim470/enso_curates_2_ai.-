"use client";

import { createContext, useContext, useEffect, useState } from "react";

const SitePreferencesContext = createContext({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
});

export function SitePreferencesProvider({ children }) {
  const [lang, setLang] = useState("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("enso-lang");
      if (saved === "bn" || saved === "en") {
        setLang(saved);
      }
    } catch {
      // Ignore storage access restrictions.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem("enso-lang", lang);
    } catch {
      // Ignore storage access restrictions.
    }
  }, [lang]);

  function toggleLang() {
    setLang((current) => (current === "en" ? "bn" : "en"));
  }

  return (
    <SitePreferencesContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </SitePreferencesContext.Provider>
  );
}

export function useSitePreferences() {
  return useContext(SitePreferencesContext);
}
