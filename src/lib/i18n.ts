import { useCallback, useSyncExternalStore } from "react";

export type Lang = "id" | "en";

const KEY = "rf-lang";
const EVENT = "rf:lang";

function read(): Lang {
  try {
    return localStorage.getItem(KEY) === "en" ? "en" : "id";
  } catch {
    return "id";
  }
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) cb(); };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function setLang(lang: Lang) {
  try { localStorage.setItem(KEY, lang); } catch { /* storage unavailable */ }
  document.documentElement.lang = lang;
  window.dispatchEvent(new Event(EVENT));
}

/** Current language (shared with the simulation pages through localStorage) and a `t(id, en)` picker. */
export function useLang() {
  const lang = useSyncExternalStore<Lang>(subscribe, read, () => "id");
  const t = useCallback(<T,>(id: T, en: T): T => (lang === "en" ? en : id), [lang]);
  return { lang, t, setLang };
}

/** Pick the right field from a bilingual `{ id, en }` value. */
export const pick = <T,>(v: { id: T; en: T }, lang: Lang): T => (lang === "en" ? v.en : v.id);
