import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useLang } from "@/lib/i18n";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const { t } = useLang();

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("fi-theme") : null;
    const prefersDark = typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    const isDark = stored ? stored === "dark" : !!prefersDark;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("fi-theme", next ? "dark" : "light");
  };

  return (
    <button
      onClick={toggle}
      aria-label={t("Ubah tema", "Toggle theme")}
      title={dark ? t("Mode terang", "Light mode") : t("Mode gelap", "Dark mode")}
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-secondary"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div role="group" aria-label="Language" className="inline-flex shrink-0 rounded-md border border-border bg-secondary p-0.5">
      {(["id", "en"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          title={l === "id" ? "Bahasa Indonesia" : "English"}
          className={`rounded-[5px] px-2 py-1 text-[11px] font-bold tracking-wide transition-colors ${
            lang === l ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
