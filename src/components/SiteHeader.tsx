import { Link } from "@tanstack/react-router";
import { Atom, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LangToggle, ThemeToggle } from "./ThemeToggle";
import { UNITS, unitText } from "@/lib/curriculum";
import { useLang } from "@/lib/i18n";

export function SiteHeader() {
  const { lang, t } = useLang();
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
            <Atom className="h-5 w-5" />
          </div>
          <div className="hidden min-w-0 leading-tight sm:block">
            <div className="truncate text-sm font-semibold text-foreground">Ruang Fisika</div>
            <div className="truncate text-[11px] text-muted-foreground">{t("Fisika SMA · Kurikulum Merdeka", "High School Physics · Merdeka Curriculum")}</div>
          </div>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          <Link to="/" className="rounded-md px-3 py-1.5 text-sm text-foreground/80 hover:bg-secondary hover:text-foreground">{t("Beranda", "Home")}</Link>
          <a href="/#kurikulum" className="rounded-md px-3 py-1.5 text-sm text-foreground/80 hover:bg-secondary hover:text-foreground">{t("Simulasi", "Simulations")}</a>
          <a href="/kuis-kustom.html" className="rounded-md px-3 py-1.5 text-sm text-foreground/80 hover:bg-secondary hover:text-foreground">{t("Kuis Kustom", "Custom Quiz")}</a>
          <Link to="/panduan" className="rounded-md px-3 py-1.5 text-sm text-foreground/80 hover:bg-secondary hover:text-foreground">{t("Panduan Guru", "Teacher Guides")}</Link>
          <a href="/kelas.html" className="rounded-md px-3 py-1.5 text-sm text-foreground/80 hover:bg-secondary hover:text-foreground">{t("Kelas", "Classes")}</a>
          <a href="/tentang.html" className="rounded-md px-3 py-1.5 text-sm text-foreground/80 hover:bg-secondary hover:text-foreground">{t("Tentang", "About")}</a>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <UnitSearch />
          <LangToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

function UnitSearch() {
  const { lang, t } = useLang();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return UNITS.filter((u) =>
      [u.title, u.topic, u.description, u.en.title, u.en.topic, u.en.description, String(u.n)].join(" ").toLowerCase().includes(s),
    ).slice(0, 7);
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (i: number) => { const u = results[i]; if (u) window.location.href = u.file; };

  return (
    <div ref={box} className="relative hidden sm:block">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          else if (e.key === "Enter") go(active);
          else if (e.key === "Escape") setOpen(false);
        }}
        placeholder={t("Cari simulasi…", "Search simulations…")}
        aria-label={t("Cari simulasi", "Search simulations")}
        className="h-9 w-48 rounded-md border border-border bg-card pl-8 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 md:w-56"
      />
      {open && q.trim() && (
        <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-lg border border-border bg-popover shadow-card">
          {results.length === 0 ? (
            <div className="px-4 py-3 text-sm text-muted-foreground">{t("Tidak ada unit yang cocok.", "No matching units.")}</div>
          ) : (
            results.map((u, i) => {
              const Icon = u.icon;
              const tx = unitText(u, lang);
              return (
                <a
                  key={u.id}
                  href={u.file}
                  onMouseEnter={() => setActive(i)}
                  className={`flex items-start gap-3 px-3 py-2.5 ${i === active ? "bg-secondary" : ""}`}
                >
                  <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md bg-accent/12 text-accent"><Icon className="h-4 w-4" /></div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-foreground">{u.n}. {tx.title}</div>
                    <div className="truncate text-xs text-muted-foreground">{tx.description}</div>
                  </div>
                </a>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
