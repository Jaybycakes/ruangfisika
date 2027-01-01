import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowRight, BookOpen, CheckCircle2, ClipboardList, Languages, MonitorPlay, Play,
  Printer, RotateCcw, Sparkles, Trophy, Users, WifiOff,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { UNITS, phaseLabel, unitText, type Unit } from "@/lib/curriculum";
import { useLang } from "@/lib/i18n";
import { resetProgress, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ruang Fisika · Simulasi Fisika SMA — Kurikulum Merdeka" },
      { name: "description", content: "Simulasi fisika interaktif dwibahasa (Indonesia/English) untuk guru dan siswa SMA (Fase E dan F) sesuai Kurikulum Merdeka." },
      { property: "og:title", content: "Ruang Fisika · Simulasi Fisika SMA" },
      { property: "og:description", content: "Simulasi fisika interaktif untuk ruang kelas modern." },
    ],
  }),
  component: Dashboard,
});

const accentClass: Record<Unit["accent"], string> = {
  blue: "bg-accent/10 text-accent ring-1 ring-accent/20",
  teal: "bg-teal/15 text-teal ring-1 ring-teal/25",
  orange: "bg-orange/15 text-orange ring-1 ring-orange/25",
};

// 25 questions per unit, except Pemanasan Global (12). Update when a quiz bank changes.
const TOTAL_QUESTIONS = (UNITS.length - 1) * 25 + 12;

function Dashboard() {
  const { lang, t } = useLang();
  const [semester, setSemester] = useState<0 | 1 | 2>(0);
  const filtered = useMemo(() => UNITS.filter((u) => semester === 0 || u.semester === semester), [semester]);
  const progress = useProgress();

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-primary via-primary to-[color-mix(in_oklab,var(--color-primary)_70%,var(--color-accent))] text-primary-foreground">
        <div className="absolute inset-0 grid-bg opacity-[0.12]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            {t("Untuk Guru & Siswa · Kurikulum Merdeka", "For Teachers & Students · Merdeka Curriculum")}
          </div>
          <h1 className="mt-5 max-w-3xl text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            {t("Simulasi Fisika SMA", "High School Physics Simulations")}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-white/80 sm:text-lg">
            {t(
              `${UNITS.length} unit simulasi interaktif siap-proyektor untuk Fase E (kelas 10) dan Fase F (kelas 11–12), lengkap dengan kuis latihan dan panduan mengajar — dalam Bahasa Indonesia dan English.`,
              `${UNITS.length} interactive, projector-ready simulation units for Phase E (Grade 10) and Phase F (Grades 11–12), with practice quizzes and teaching guides — in Bahasa Indonesia and English.`,
            )}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href="#kurikulum" className="inline-flex items-center gap-2 rounded-md bg-orange px-5 py-2.5 text-sm font-semibold text-orange-foreground shadow-soft transition-transform hover:scale-[1.02]">
              <Play className="h-4 w-4 fill-current" />
              {t("Mulai Belajar", "Start Exploring")}
            </a>
            <a href="/kuis-kustom.html" className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15">
              <ClipboardList className="h-4 w-4" />
              {t("Buat Kuis Kustom", "Build a Custom Quiz")}
            </a>
            <Link to="/panduan" className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
              {t("Panduan Guru", "Teacher Guides")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <dl className="mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <Stat label={t("Unit simulasi", "Simulation units")} value={String(UNITS.length)} />
            <Stat label={t("Soal latihan", "Practice questions")} value={String(TOTAL_QUESTIONS)} />
            <Stat label={t("Bahasa", "Languages")} value="ID · EN" />
            <Stat label={t("Panduan guru", "Teacher guides")} value={String(UNITS.length)} />
          </dl>
        </div>
      </section>

      {/* Progress */}
      <ProgressStrip progress={progress} />

      {/* Curriculum */}
      <section id="kurikulum" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{t("Kurikulum Fisika", "Physics Curriculum")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("Pilih unit untuk membuka simulasi, kuis, atau panduan guru.", "Choose a unit to open its simulation, quiz or teacher guide.")}</p>
          </div>
          <SemesterToggle value={semester} onChange={setSemester} />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((u) => {
            const Icon = u.icon;
            const tx = unitText(u, lang);
            const best = progress.best[u.id];
            const visited = progress.visited.has(u.id);
            return (
              <article key={u.id} className="group flex flex-col rounded-xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-card">
                <div className="flex items-start justify-between gap-2">
                  <div className={`grid h-11 w-11 place-items-center rounded-lg ${accentClass[u.accent]}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {best && (
                      <span title={t("Skor kuis terbaik", "Best quiz score")} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${best.pct >= 75 ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/12 text-amber-700 dark:text-amber-400"}`}>
                        <Trophy className="h-3 w-3" /> {best.pct}%
                      </span>
                    )}
                    {visited && !best && (
                      <span title={t("Sudah dibuka", "Visited")} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
                        <CheckCircle2 className="h-3 w-3" /> {t("Dibuka", "Visited")}
                      </span>
                    )}
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground">{tx.topic}</span>
                  </div>
                </div>
                <div className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Unit {u.n} · {phaseLabel(u, lang)}</div>
                <h3 className="mt-1 text-base font-semibold text-card-foreground">{tx.title}</h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-muted-foreground">{tx.description}</p>
                <div className="mt-5 flex items-center gap-2 border-t border-border pt-4">
                  <a href={u.file} className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                    {t("Buka Simulasi", "Open Simulation")}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </a>
                  <a href={`${u.file}#kuis`} title={t("Kuis unit ini", "Quiz for this unit")} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-2 text-xs font-medium text-foreground hover:bg-secondary">
                    <ClipboardList className="h-3.5 w-3.5" /> {t("Kuis", "Quiz")}
                  </a>
                  <Link to="/panduan/$unitId" params={{ unitId: u.id }} title={t("Panduan guru", "Teacher guide")} aria-label={t("Panduan guru", "Teacher guide")} className="inline-flex items-center rounded-md border border-border px-2.5 py-2 text-xs font-medium text-foreground hover:bg-secondary">
                    <BookOpen className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Teachers & students */}
      <section id="fitur" className="border-t border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">{t("Dirancang untuk kelas", "Built for the classroom")}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Feature icon={<WifiOff className="h-5 w-5" />} title={t("Bisa Tanpa Internet", "Works Offline")}
              text={t("Buka situs sekali saat online; setelah itu semua simulasi dan kuis tetap jalan walau sinyal hilang. Bisa juga dipasang di HP atau laptop.", "Open the site once while online; after that every simulation and quiz keeps working without a signal. It can also be installed on a phone or laptop.")} />
            <Feature icon={<Users className="h-5 w-5" />} title={t("Kode Kelas untuk Guru", "Class Codes for Teachers")}
              text={t("Buat kode kelas, bagikan ke siswa, dan lihat nilai kuis seluruh kelas di satu halaman. Tanpa akun.", "Create a class code, share it with students, and see the whole class's quiz scores on one page. No accounts.")} href="/kelas.html" />
            <Feature icon={<MonitorPlay className="h-5 w-5" />} title={t("Mode Proyektor", "Projector Mode")}
              text={t("Satu klik untuk teks besar dan layar penuh — terbaca jelas dari belakang kelas.", "One click for large text and fullscreen — readable from the back of the room.")} />
            <Feature icon={<Printer className="h-5 w-5" />} title={t("Lembar Soal Siap Cetak", "Printable Worksheets")}
              text={t("Gabungkan soal dari beberapa unit dan cetak lengkap dengan kunci jawaban.", "Mix questions from several units and print them with an answer key.")} href="/kuis-kustom.html" />
            <Feature icon={<Trophy className="h-5 w-5" />} title={t("Kuis dengan Umpan Balik", "Quizzes with Feedback")}
              text={t("Umpan balik langsung, tinjauan jawaban, dan skor terbaik tersimpan di perangkat.", "Instant feedback, answer review and best scores saved on the device.")} />
            <Feature icon={<Languages className="h-5 w-5" />} title={t("Dwibahasa", "Bilingual")}
              text={t("Semua simulasi, kuis, dan panduan tersedia dalam Bahasa Indonesia dan English.", "Every simulation, quiz and guide is available in Bahasa Indonesia and English.")} />
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-xs text-muted-foreground sm:px-6">
          © {new Date().getFullYear()} {t("Ruang Fisika · Dibuat oleh Sean Gozali untuk guru dan siswa Indonesia.", "Ruang Fisika · Made by Sean Gozali for Indonesian teachers and students.")}{" "}
          <a href="/tentang.html" className="underline underline-offset-2 hover:text-foreground">{t("Tentang", "About")}</a>{" · "}
          <a href="https://github.com/Jaybycakes/ruangfisika" className="underline underline-offset-2 hover:text-foreground">GitHub</a>
        </div>
      </footer>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/15 bg-white/5 px-4 py-3 backdrop-blur">
      <dt className="text-xs text-white/70">{label}</dt>
      <dd className="mt-1 text-xl font-bold sm:text-2xl">{value}</dd>
    </div>
  );
}

function ProgressStrip({ progress }: { progress: ReturnType<typeof useProgress> }) {
  const { t } = useLang();
  const bests = UNITS.map((u) => progress.best[u.id]).filter(Boolean) as { pct: number }[];
  const avg = bests.length ? Math.round(bests.reduce((s, b) => s + b.pct, 0) / bests.length) : null;
  const visited = UNITS.filter((u) => progress.visited.has(u.id)).length;
  if (!visited && !bests.length) return null;
  return (
    <section className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">{t("Kemajuan belajarmu", "Your progress")}</p>
          <p className="text-xs text-muted-foreground">{t("Tersimpan di perangkat ini.", "Saved on this device.")}</p>
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          <ProgressItem label={t("Unit dibuka", "Units explored")} value={`${visited}/${UNITS.length}`} pct={visited / UNITS.length} />
          <ProgressItem label={t("Kuis selesai", "Quizzes done")} value={`${bests.length}/${UNITS.length}`} pct={bests.length / UNITS.length} />
          <div>
            <div className="text-xs text-muted-foreground">{t("Rata-rata skor terbaik", "Average best score")}</div>
            <div className="text-lg font-bold tabular-nums text-foreground">{avg === null ? "—" : `${avg}%`}</div>
          </div>
        </div>
        <button
          onClick={() => { if (confirm(t("Hapus semua kemajuan di perangkat ini?", "Clear all progress on this device?"))) resetProgress(); }}
          className="inline-flex items-center gap-1.5 self-start rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground sm:self-center"
        >
          <RotateCcw className="h-3.5 w-3.5" /> {t("Atur ulang", "Reset")}
        </button>
      </div>
    </section>
  );
}

function ProgressItem({ label, value, pct }: { label: string; value: string; pct: number }) {
  return (
    <div className="min-w-[140px]">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-sm font-bold tabular-nums text-foreground">{value}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-accent" style={{ width: `${Math.round(pct * 100)}%` }} />
      </div>
    </div>
  );
}

function Feature({ icon, title, text, href }: { icon: React.ReactNode; title: string; text: string; href?: string }) {
  const body = (
    <>
      <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent/12 text-accent">{icon}</div>
      <h3 className="mt-3 text-sm font-semibold text-card-foreground">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
    </>
  );
  const cls = "block rounded-lg border border-border bg-card p-5 shadow-soft";
  return href ? <a href={href} className={`${cls} transition-colors hover:border-accent/40`}>{body}</a> : <div className={cls}>{body}</div>;
}

function SemesterToggle({ value, onChange }: { value: 0 | 1 | 2; onChange: (v: 0 | 1 | 2) => void }) {
  const { t } = useLang();
  return (
    <div className="inline-flex shrink-0 self-start rounded-md border border-border bg-card p-1 shadow-soft sm:self-auto">
      {([0, 1, 2] as const).map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          className={`rounded-[5px] px-3.5 py-1.5 text-sm font-medium transition-colors ${
            value === s ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {s === 0 ? t("Semua", "All") : `Semester ${s}`}
        </button>
      ))}
    </div>
  );
}
