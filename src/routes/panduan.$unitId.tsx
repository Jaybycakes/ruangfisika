import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft, BookOpen, Target, MessageCircleQuestion, Lightbulb, ClipboardCheck,
  AlertTriangle, Clock, Sparkles, GraduationCap, Play, MousePointerClick, Printer, ClipboardList,
} from "lucide-react";
import { LangToggle, ThemeToggle } from "@/components/ThemeToggle";
import { getUnit, phaseLabel, unitText, UNITS } from "@/lib/curriculum";
import { GUIDES } from "@/lib/guides";
import { pick, useLang } from "@/lib/i18n";

export const Route = createFileRoute("/panduan/$unitId")({
  head: ({ params }) => {
    const unit = getUnit(params.unitId);
    const title = unit ? `Panduan Guru · ${unit.title}` : "Panduan Guru";
    return {
      meta: [
        { title: `${title} — Ruang Fisika` },
        {
          name: "description",
          content: unit
            ? `Panduan mengajar unit ${unit.title}: tujuan pembelajaran, alur sesi, aktivitas simulasi, pertanyaan diskusi, miskonsepsi, dan asesmen.`
            : "Panduan mengajar untuk simulasi fisika SMA.",
        },
      ],
    };
  },
  loader: ({ params }) => {
    const unit = getUnit(params.unitId);
    if (!unit) throw notFound();
    return { unitId: unit.id };
  },
  component: PanduanPage,
  notFoundComponent: NotFound,
  errorComponent: ({ error }) => (
    <div className="grid min-h-screen place-items-center bg-background p-6 text-center text-sm text-muted-foreground">
      {error.message}
    </div>
  ),
});

function NotFound() {
  const { t } = useLang();
  return (
    <div className="grid min-h-screen place-items-center bg-background p-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">{t("Panduan tidak ditemukan", "Guide not found")}</h1>
        <Link to="/" className="mt-4 inline-block text-accent hover:underline">{t("Kembali ke Beranda", "Back to Home")}</Link>
      </div>
    </div>
  );
}

function PanduanPage() {
  const unit = getUnit(Route.useParams().unitId)!;
  const { lang, t } = useLang();
  const Icon = unit.icon;
  const tx = unitText(unit, lang);
  const g = GUIDES[unit.id];
  const name = tx.title.toLowerCase();
  const prev = UNITS[unit.n - 2];
  const next = UNITS[unit.n];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur print:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4 sm:px-6">
          <Link to="/panduan" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{t("Semua Panduan", "All Guides")}</span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => window.print()} title={t("Cetak panduan", "Print guide")} aria-label={t("Cetak panduan", "Print guide")}
              className="hidden h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-secondary sm:inline-flex">
              <Printer className="h-3.5 w-3.5" /> {t("Cetak", "Print")}
            </button>
            <a href={unit.file} className="inline-flex h-9 items-center gap-1.5 rounded-md bg-orange px-3 text-xs font-semibold text-orange-foreground hover:opacity-90">
              <Play className="h-3.5 w-3.5 fill-current" /> {t("Buka Simulasi", "Open Simulation")}
            </a>
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <section className="border-b border-border bg-gradient-to-b from-secondary/40 to-background">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-accent">
            <BookOpen className="h-3.5 w-3.5" /> {t("Panduan Guru", "Teacher Guide")} · Unit {unit.n} · Semester {unit.semester}
          </div>
          <div className="mt-3 flex items-start gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
              <Icon className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">{tx.title}</h1>
              <p className="mt-2 text-base text-muted-foreground">{tx.description}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <Badge>{tx.topic}</Badge>
                <Badge><Clock className="mr-1 h-3 w-3" /> {t("2 × 45 menit", "2 × 45 minutes")}</Badge>
                <Badge><GraduationCap className="mr-1 h-3 w-3" /> {phaseLabel(unit, lang)}</Badge>
                <Badge>{t("Kurikulum Merdeka", "Merdeka Curriculum")}</Badge>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section icon={<Target className="h-4 w-4" />} title={t("Tujuan Pembelajaran", "Learning Objectives")}>
            <p className="text-sm text-muted-foreground">{t("Pada akhir sesi, peserta didik mampu:", "By the end of the session, students can:")}</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-foreground/90">
              {g.objectives.map((o, i) => <li key={i}>{pick(o, lang)}</li>)}
            </ul>
          </Section>

          <Section icon={<MousePointerClick className="h-4 w-4" />} title={t("Aktivitas di Simulasi", "Simulation Activities")}>
            <ol className="space-y-3">
              {g.activities.map((a, i) => (
                <li key={i} className="flex gap-3 rounded-md border border-border bg-secondary/40 p-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-bold text-accent-foreground">{i + 1}</span>
                  <div className="min-w-0 text-sm">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-accent">{t("Tab", "Tab")}: {pick(a.tab, lang)}</div>
                    <p className="mt-0.5 text-foreground/90">{pick(a.task, lang)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <Section icon={<Clock className="h-4 w-4" />} title={t("Alur Pembelajaran (90 menit)", "Lesson Flow (90 minutes)")}>
            <ol className="space-y-4">
              <Step time={t("0 – 10 menit", "0 – 10 min")} title={t("Apersepsi & Pemantik", "Hook & Prior Knowledge")}>
                {t(`Tampilkan fenomena nyata terkait ${name} dan ajukan pertanyaan diskusi pertama di bawah.`, `Show a real-world example of ${name} and pose the first discussion question below.`)}
              </Step>
              <Step time={t("10 – 25 menit", "10 – 25 min")} title={t("Konsep Inti", "Core Concepts")}>
                {t("Bahas definisi dan rumus utama menggunakan tab Referensi di simulasi sebagai papan tulis digital.", "Introduce the key definitions and formulas using the simulation's Reference tab as a digital board.")}
              </Step>
              <Step time={t("25 – 55 menit", "25 – 55 min")} title={t("Eksplorasi Simulasi", "Simulation Exploration")}>
                {t("Jalankan aktivitas di atas. Minta siswa memprediksi hasil sebelum setiap perubahan parameter.", "Run the activities above. Ask students to predict before every parameter change.")}
              </Step>
              <Step time={t("55 – 75 menit", "55 – 75 min")} title={t("Diskusi & Miskonsepsi", "Discussion & Misconceptions")}>
                {t("Gunakan pertanyaan diskusi dan bahas miskonsepsi umum dengan bukti dari simulasi.", "Use the discussion questions and tackle the common misconceptions with evidence from the simulation.")}
              </Step>
              <Step time={t("75 – 90 menit", "75 – 90 min")} title={t("Kuis & Refleksi", "Quiz & Reflection")}>
                {t("Siswa mengerjakan tab Kuis (5–10 soal) lalu meninjau jawaban yang salah.", "Students take the Quiz tab (5–10 questions) and review the ones they missed.")}
              </Step>
            </ol>
          </Section>

          <Section icon={<MessageCircleQuestion className="h-4 w-4" />} title={t("Pertanyaan Diskusi", "Discussion Questions")}>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-foreground/90">
              {g.questions.map((q, i) => <li key={i}>{pick(q, lang)}</li>)}
            </ol>
          </Section>

          <Section icon={<AlertTriangle className="h-4 w-4" />} title={t("Miskonsepsi Umum", "Common Misconceptions")}>
            <ul className="space-y-3 text-sm">
              {g.misconceptions.map((m, i) => (
                <li key={i} className="rounded-md border border-border bg-secondary/40 p-3">
                  <p className="font-semibold text-foreground">{t("Miskonsepsi", "Misconception")}:</p>
                  <p className="text-muted-foreground">{pick(m.m, lang)}</p>
                  <p className="mt-1.5 font-semibold text-foreground">{t("Klarifikasi", "Clarification")}:</p>
                  <p className="text-muted-foreground">{pick(m.c, lang)}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section icon={<ClipboardCheck className="h-4 w-4" />} title={t("Asesmen", "Assessment")}>
            <div className="grid gap-3 sm:grid-cols-2">
              <AssessmentCard type={t("Formatif", "Formative")} title={t("Kuis Unit", "Unit Quiz")}>
                {t(`${unit.id === "pemanasan-global" ? 12 : 25} soal acak dengan umpan balik langsung dan tinjauan jawaban di tab Kuis.`, `${unit.id === "pemanasan-global" ? 12 : 25} randomised questions with instant feedback and answer review in the Quiz tab.`)}
              </AssessmentCard>
              <AssessmentCard type={t("Formatif", "Formative")} title={t("Lembar Prediksi", "Prediction Sheet")}>
                {t("Siswa menulis prediksi sebelum tiap aktivitas, lalu membandingkannya dengan hasil simulasi.", "Students write predictions before each activity and compare them with the results.")}
              </AssessmentCard>
              <AssessmentCard type={t("Sumatif", "Summative")} title={t("Lembar Soal Cetak", "Printed Test")}>
                {t("Buat lembar soal acak dengan kunci jawaban melalui Kuis Kustom.", "Generate a randomised test with an answer key from the Custom Quiz.")}
              </AssessmentCard>
              <AssessmentCard type={t("Proyek", "Project")} title={t("Laporan Eksperimen", "Experiment Report")}>
                {t("Siswa mendokumentasikan tiga percobaan dengan variasi parameter dan kesimpulannya.", "Students document three experiments with different parameters and their conclusions.")}
              </AssessmentCard>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 print:hidden">
              <a href={`${unit.file}#kuis`} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
                <ClipboardList className="h-3.5 w-3.5" /> {t("Buka Kuis Unit", "Open Unit Quiz")}
              </a>
              <a href={`/kuis-kustom.html#u=${unit.id}&n=10`} className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary">
                <Printer className="h-3.5 w-3.5" /> {t("Buat Lembar Soal", "Make a Worksheet")}
              </a>
              <a href={`/kelas.html?unit=${unit.id}`} className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary">
                <ClipboardList className="h-3.5 w-3.5" /> {t("Buat Kode Kelas", "Create a Class Code")}
              </a>
            </div>
          </Section>
        </div>

        <aside className="space-y-6">
          <Section icon={<Lightbulb className="h-4 w-4" />} title={t("Tips Mengajar", "Teaching Tips")}>
            <ul className="space-y-2.5 text-sm text-foreground/90">
              <li>{t("Tekan tombol Proyektor di simulasi untuk teks besar, dan ⛶ untuk layar penuh.", "Use the Projector button in the simulation for large text, and ⛶ for fullscreen.")}</li>
              <li>{t("Ubah satu parameter pada satu waktu agar pola mudah dikenali.", "Change one parameter at a time so patterns are easy to spot.")}</li>
              <li>{t("Minta prediksi sebelum menekan Mulai — ini meningkatkan keterlibatan.", "Ask for predictions before pressing Start — it boosts engagement.")}</li>
              <li>{t("Tombol ID/EN mengganti bahasa simulasi untuk kelas bilingual.", "The ID/EN switch changes the simulation language for bilingual classes.")}</li>
            </ul>
          </Section>

          <Section icon={<Sparkles className="h-4 w-4" />} title={t("Diferensiasi", "Differentiation")}>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-semibold text-foreground">{t("Untuk siswa cepat:", "For fast finishers:")}</p>
                <p className="text-muted-foreground">{t("Beri nilai ekstrem dan minta mereka menjelaskan hasil yang tidak terduga.", "Give extreme values and ask them to explain any surprising results.")}</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">{t("Untuk siswa yang butuh dukungan:", "For students who need support:")}</p>
                <p className="text-muted-foreground">{t("Mulai dari nilai bawaan dan dampingi pembacaan grafik langkah demi langkah.", "Start from the default values and read the graphs together step by step.")}</p>
              </div>
            </div>
          </Section>

          <Section icon={<BookOpen className="h-4 w-4" />} title={t("Materi Pendukung", "Supporting Materials")}>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li>• {unit.phase === "E" ? t("Buku Siswa IPA SMA Kelas X (Kemendikbudristek)", "Grade 10 Science Student Book (Kemendikbudristek)") : t("Buku Siswa Fisika SMA Kelas XI/XII (Kemendikbudristek)", "Grade 11/12 Physics Student Book (Kemendikbudristek)")}</li>
              <li>• {t(`Modul Ajar Kurikulum Merdeka — Fase ${unit.phase}`, `Merdeka Curriculum Teaching Module — Phase ${unit.phase}`)}</li>
              <li>• HyperPhysics, Khan Academy</li>
            </ul>
          </Section>

          <nav className="grid gap-2 print:hidden">
            {prev && (
              <Link to="/panduan/$unitId" params={{ unitId: prev.id }} className="rounded-lg border border-border bg-card p-3 text-sm hover:border-accent/40">
                <div className="text-[11px] uppercase tracking-wide text-muted-foreground">← {t("Sebelumnya", "Previous")}</div>
                <div className="font-medium text-foreground">{prev.n}. {unitText(prev, lang).title}</div>
              </Link>
            )}
            {next && (
              <Link to="/panduan/$unitId" params={{ unitId: next.id }} className="rounded-lg border border-border bg-card p-3 text-right text-sm hover:border-accent/40">
                <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{t("Berikutnya", "Next")} →</div>
                <div className="font-medium text-foreground">{next.n}. {unitText(next, lang).title}</div>
              </Link>
            )}
          </nav>
        </aside>
      </main>
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-card p-5 shadow-soft break-inside-avoid sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-accent/15 text-accent">{icon}</span>
        <h2 className="text-base font-semibold text-card-foreground">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Step({ time, title, children }: { time: string; title: string; children: React.ReactNode }) {
  return (
    <li className="relative border-l-2 border-accent/30 pl-4">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-accent">{time}</div>
      <div className="mt-0.5 text-sm font-semibold text-foreground">{title}</div>
      <p className="mt-1 text-sm text-muted-foreground">{children}</p>
    </li>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground">
      {children}
    </span>
  );
}

function AssessmentCard({ type, title, children }: { type: string; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-border bg-secondary/40 p-3">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-accent">{type}</div>
      <div className="mt-1 text-sm font-semibold text-foreground">{title}</div>
      <p className="mt-1 text-xs text-muted-foreground">{children}</p>
    </div>
  );
}
