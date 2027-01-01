import { createFileRoute } from "@tanstack/react-router";
import { get, list, put } from "@vercel/blob";

/**
 * Teacher class codes ("Kelas"). Data lives in a private Vercel Blob store:
 *   kelas/<CODE>/meta.json         class settings + a hash of the teacher key
 *   kelas/<CODE>/r/<time>-<id>.json one finished quiz from a student
 *
 * GET  /api/kelas?kode=CODE              -> public class info for students
 * GET  /api/kelas?kode=CODE&kunci=KEY    -> class info + all results (teacher)
 * POST /api/kelas {aksi:"buat", ...}     -> create a class, returns code + teacher key
 * POST /api/kelas {aksi:"kirim", ...}    -> save one student's result
 *
 * Students give only a first name or roll number; nothing else personal is stored.
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid confusion
const MAX_RESULTS = 300;
const CODE_RE = /^[A-Z2-9]{6}$/;

type Meta = { code: string; title: string; units: string[]; n: number; keyHash: string; createdAt: number };
type Result = { name: string; score: number; total: number; pct: number; attempt: number; at: number };

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

function randomCode(len = 6) {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}
async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}
function clean(s: unknown, max: number) {
  return String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max);
}
async function readJson<T>(pathname: string): Promise<T | null> {
  const r = await get(pathname, { access: "private", useCache: false });
  if (!r || r.statusCode !== 200 || !r.stream) return null;
  return (await new Response(r.stream).json()) as T;
}
const putJson = (pathname: string, data: unknown) =>
  put(pathname, JSON.stringify(data), { access: "private", contentType: "application/json", addRandomSuffix: false });

async function loadMeta(code: string) {
  if (!CODE_RE.test(code)) return null;
  return readJson<Meta>(`kelas/${code}/meta.json`);
}
const publicMeta = (m: Meta) => ({ code: m.code, title: m.title, units: m.units, n: m.n, createdAt: m.createdAt });

export const Route = createFileRoute("/api/kelas")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = clean(url.searchParams.get("kode"), 6).toUpperCase();
        const key = clean(url.searchParams.get("kunci"), 64);
        const meta = await loadMeta(code);
        if (!meta) return json({ error: "not_found" }, 404);
        if (!key) return json({ kelas: publicMeta(meta) });
        if ((await sha256(key)) !== meta.keyHash) return json({ error: "forbidden" }, 403);
        const { blobs } = await list({ prefix: `kelas/${code}/r/`, limit: MAX_RESULTS });
        const results = (await Promise.all(blobs.map((b) => readJson<Result>(b.pathname).catch(() => null)))).filter(Boolean);
        return json({ kelas: publicMeta(meta), hasil: results });
      },
      POST: async ({ request }) => {
        let body: Record<string, unknown>;
        try { body = await request.json(); } catch { return json({ error: "bad_json" }, 400); }

        if (body.aksi === "buat") {
          const title = clean(body.judul, 80) || "Kelas Fisika";
          const units = Array.isArray(body.unit) ? body.unit.map((u) => clean(u, 40)).filter((u) => /^[a-z-]+$/.test(u)).slice(0, 14) : [];
          const n = Math.max(5, Math.min(50, Math.round(Number(body.jumlah) || 10)));
          if (!units.length) return json({ error: "no_units" }, 400);
          let code = randomCode();
          for (let i = 0; i < 5 && (await loadMeta(code)); i++) code = randomCode();
          const key = randomCode(20);
          const meta: Meta = { code, title, units, n, keyHash: await sha256(key), createdAt: Date.now() };
          await putJson(`kelas/${code}/meta.json`, meta);
          return json({ kode: code, kunci: key, kelas: publicMeta(meta) });
        }

        if (body.aksi === "kirim") {
          const code = clean(body.kode, 6).toUpperCase();
          const meta = await loadMeta(code);
          if (!meta) return json({ error: "not_found" }, 404);
          const name = clean(body.nama, 40);
          const total = Math.round(Number(body.total));
          const score = Math.round(Number(body.skor));
          if (!name || !(total > 0 && total <= 50) || !(score >= 0 && score <= total)) return json({ error: "bad_result" }, 400);
          const { blobs } = await list({ prefix: `kelas/${code}/r/`, limit: MAX_RESULTS });
          if (blobs.length >= MAX_RESULTS) return json({ error: "class_full" }, 409);
          const result: Result = {
            name, score, total, pct: Math.round((score / total) * 100),
            attempt: Math.max(1, Math.min(99, Math.round(Number(body.percobaan) || 1))), at: Date.now(),
          };
          await putJson(`kelas/${code}/r/${result.at}-${randomCode(6)}.json`, result);
          return json({ ok: true });
        }

        return json({ error: "unknown_action" }, 400);
      },
    },
  },
});
