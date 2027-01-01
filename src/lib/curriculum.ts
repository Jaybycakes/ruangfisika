import {
  Ruler, Compass, MoveRight, Rocket, Apple, RotateCw, Zap,
  Target, Activity, Waves, Telescope, Lightbulb, Sun, Thermometer,
  type LucideIcon,
} from "lucide-react";
import type { Lang } from "./i18n";

export type Unit = {
  id: string;
  /** Position in the curriculum (1–14), shown as "Unit N" everywhere. */
  n: number;
  /** Standalone simulation page in /public. */
  file: string;
  title: string;
  topic: string;
  semester: 1 | 2;
  /** Kurikulum Merdeka phase: E = kelas 10 (IPA terpadu), F = kelas 11–12 (Fisika pilihan). */
  phase: "E" | "F";
  description: string;
  en: { title: string; topic: string; description: string };
  icon: LucideIcon;
  accent: "blue" | "teal" | "orange";
};

const RAW: Omit<Unit, "n">[] = [
  { id: "pengukuran", file: "/unit1-pengukuran.html", title: "Pengukuran & Besaran", topic: "Dasar", semester: 1, phase: "E", description: "Eksplorasi alat ukur, ketelitian, konversi satuan, dan angka penting.", en: { title: "Measurement & Quantities", topic: "Foundations", description: "Explore measuring instruments, precision and significant figures." }, icon: Ruler, accent: "blue" },
  { id: "vektor", file: "/unit2-vektor.html", title: "Vektor", topic: "Dasar", semester: 1, phase: "F", description: "Penjumlahan, penguraian, dan operasi vektor secara visual.", en: { title: "Vectors", topic: "Foundations", description: "Add, resolve and multiply vectors visually." }, icon: Compass, accent: "teal" },
  { id: "gerak-lurus", file: "/unit3-gerak-lurus.html", title: "Gerak Lurus", topic: "Mekanika", semester: 1, phase: "F", description: "GLB dan GLBB dengan grafik posisi, kecepatan, percepatan.", en: { title: "Linear Motion", topic: "Mechanics", description: "Uniform and accelerated motion with position, velocity and acceleration graphs." }, icon: MoveRight, accent: "blue" },
  { id: "gerak-parabola", file: "/unit6-gerak-parabola.html", title: "Gerak Parabola", topic: "Mekanika", semester: 1, phase: "F", description: "Lintasan proyektil, sudut elevasi, dan jangkauan maksimum.", en: { title: "Projectile Motion", topic: "Mechanics", description: "Projectile paths, launch angle and maximum range." }, icon: Rocket, accent: "orange" },
  { id: "hukum-newton", file: "/unit7-hukum-newton.html", title: "Hukum Newton", topic: "Mekanika", semester: 1, phase: "F", description: "Gaya, massa, dan percepatan dalam sistem dinamis.", en: { title: "Newton's Laws", topic: "Mechanics", description: "Force, mass and acceleration in dynamic systems." }, icon: Apple, accent: "blue" },
  { id: "dinamika-rotasi", file: "/unit8-dinamika-rotasi.html", title: "Dinamika Rotasi", topic: "Mekanika", semester: 1, phase: "F", description: "Torsi, momen inersia, dan kesetimbangan benda tegar.", en: { title: "Rotational Dynamics", topic: "Mechanics", description: "Torque, moment of inertia and rigid-body equilibrium." }, icon: RotateCw, accent: "teal" },
  { id: "usaha-energi", file: "/unit9-usaha-energi.html", title: "Usaha & Energi", topic: "Energi", semester: 1, phase: "F", description: "Kekekalan energi mekanik pada berbagai sistem.", en: { title: "Work & Energy", topic: "Energy", description: "Conservation of mechanical energy in different systems." }, icon: Zap, accent: "orange" },

  { id: "momentum-impuls", file: "/unit10-momentum-impuls.html", title: "Momentum & Impuls", topic: "Mekanika", semester: 2, phase: "F", description: "Tumbukan lenting sempurna, lenting sebagian, dan tidak lenting secara interaktif.", en: { title: "Momentum & Impulse", topic: "Mechanics", description: "Interactive elastic and inelastic collisions." }, icon: Target, accent: "blue" },
  { id: "getaran-harmonis", file: "/unit4-getaran-harmonis.html", title: "Getaran Harmonis", topic: "Gelombang", semester: 2, phase: "F", description: "Pegas dan bandul dengan parameter yang dapat diubah.", en: { title: "Simple Harmonic Motion", topic: "Waves", description: "Springs and pendulums with adjustable parameters." }, icon: Activity, accent: "teal" },
  { id: "gelombang", file: "/unit11-gelombang.html", title: "Gelombang Mekanik", topic: "Gelombang", semester: 2, phase: "F", description: "Superposisi, interferensi, dan gelombang berjalan.", en: { title: "Mechanical Waves", topic: "Waves", description: "Travelling waves, superposition, interference and sound." }, icon: Waves, accent: "teal" },
  { id: "optik", file: "/unit12-cahaya-optik.html", title: "Cahaya & Optik", topic: "Optik", semester: 2, phase: "F", description: "Pembiasan, cermin, lensa, dan alat optik.", en: { title: "Light & Optics", topic: "Optics", description: "Refraction, mirrors, lenses and optical instruments." }, icon: Telescope, accent: "blue" },
  { id: "listrik-statis", file: "/unit5-listrik-statis.html", title: "Listrik Statis", topic: "Listrik", semester: 2, phase: "F", description: "Medan listrik, hukum Coulomb, dan potensial listrik.", en: { title: "Electrostatics", topic: "Electricity", description: "Electric fields, Coulomb's law and electric potential." }, icon: Lightbulb, accent: "orange" },
  { id: "energi-terbarukan", file: "/unit13-energi-terbarukan.html", title: "Energi Terbarukan", topic: "Energi", semester: 2, phase: "E", description: "Surya, angin, dan konversi energi berkelanjutan.", en: { title: "Renewable Energy", topic: "Energy", description: "Solar, wind, hydro and sustainable energy conversion." }, icon: Sun, accent: "orange" },
  { id: "pemanasan-global", file: "/unit14-pemanasan-global.html", title: "Pemanasan Global", topic: "Energi", semester: 2, phase: "E", description: "Efek rumah kaca, neraca energi Bumi, dan dampak CO₂ terhadap suhu.", en: { title: "Global Warming", topic: "Energy", description: "The greenhouse effect, Earth's energy balance and how CO₂ changes temperature." }, icon: Thermometer, accent: "teal" },
];

export const UNITS: Unit[] = RAW.map((u, i) => ({ ...u, n: i + 1 }));

export const getUnit = (id: string) => UNITS.find((u) => u.id === id);

/** Grade label for a unit's Kurikulum Merdeka phase. */
export const phaseLabel = (u: Pick<Unit, "phase">, lang: Lang) =>
  u.phase === "E"
    ? (lang === "en" ? "Phase E · Grade 10" : "Fase E · Kelas 10")
    : (lang === "en" ? "Phase F · Grades 11–12" : "Fase F · Kelas 11–12");

export const unitText = (u: Unit, lang: Lang) =>
  lang === "en" ? u.en : { title: u.title, topic: u.topic, description: u.description };
