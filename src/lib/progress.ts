import { useEffect, useState } from "react";
import { UNITS } from "./curriculum";

export type QuizBest = { pct: number; score: number; total: number; at: number };
export type Progress = { visited: Set<string>; best: Record<string, QuizBest | undefined> };

function load(): Progress {
  const best: Progress["best"] = {};
  let visited: string[] = [];
  try {
    visited = JSON.parse(localStorage.getItem("rf-visited") || "[]") || [];
    for (const u of UNITS) {
      const raw = localStorage.getItem("rf-quiz-best:" + u.id);
      if (raw) best[u.id] = JSON.parse(raw);
    }
  } catch { /* storage unavailable */ }
  return { visited: new Set(visited), best };
}

/** Student progress recorded by the simulation pages (visited units, best quiz scores). Client-only. */
export function useProgress() {
  const [p, setP] = useState<Progress>({ visited: new Set(), best: {} });
  useEffect(() => {
    setP(load());
    const refresh = () => setP(load());
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return p;
}

export function resetProgress() {
  try {
    localStorage.removeItem("rf-visited");
    localStorage.removeItem("rf-quiz-best:custom");
    for (const u of UNITS) localStorage.removeItem("rf-quiz-best:" + u.id);
  } catch { /* storage unavailable */ }
  window.dispatchEvent(new StorageEvent("storage"));
}
