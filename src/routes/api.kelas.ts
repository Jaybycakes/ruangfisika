import { createFileRoute } from "@tanstack/react-router";
import { del, get, list, put } from "@vercel/blob";

/**
 * Teacher class codes ("Kelas"). Data lives in a private Vercel Blob store:
 *   kelas/<CODE>/meta.json         class settings + a hash of the teacher key
 *   kelas/<CODE>/s/<ABSEN>.json     every finished quiz of one student (by roll number)
 *   kelas/<CODE>/r/<time>-<id>.json older results (one file each), still read and deletable
 *
 * GET  /api/kelas?kode=CODE                    -> public class info for students
 * GET  /api/kelas?kode=CODE  + x-kunci: KEY    -> class info + all results (teacher)
 * POST /api/kelas {aksi:"buat", ...}           -> create a class, returns code + teacher key
 * POST /api/kelas {aksi:"kirim", ...}          -> save one student's result
 * POST /api/kelas {aksi:"hapus", kunci, absen?} -> teacher deletes one student's results, or the whole class
 *
 * Students give only their roll number (nomor absen); no names are stored.
 * A class and its results are deleted automatically RETENTION_DAYS after it was created.
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid confusion
const MAX_RESULTS = 300;        // older per-result files read per class
const MAX_STUDENTS = 80;        // roll numbers per class
const MAX_ATTEMPTS = 20;        // saved attempts per student
const RETENTION_DAYS = 180;
const CODE_RE = /^[A-Z2-9]{6}$/;
const ABSEN_RE = /^[1-9][0-9]?$/; // roll number 1–99

/* Best-effort rate limits per IP (per server instance). A school shares one IP, so these are generous. */
const hits = new Map<string, number[]>();
function limited(bucket: string, ip: string, max: number, windowMs: number) {
  const k = bucket + ":" + ip, now = Date.now();
  const list = (hits.get(k) || []).filter((t) => now - t < windowMs);
  if (list.length >= max) { hits.set(k, list); return true; }
  list.push(now); hits.set(k, list);
  if (hits.size > 5000) hits.clear();
  return false;
}
const ipOf = (request: Request) => (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";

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

async function deleteClass(code: string) {
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: `kelas/${code}/`, limit: 1000, cursor });
    if (page.blobs.length) await del(page.blobs.map((b) => b.url));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
}
async function loadMeta(code: string) {
  if (!CODE_RE.test(code)) return null;
  const meta = await readJson<Meta>(`kelas/${code}/meta.json`).catch(() => null);
  if (meta && Date.now() - meta.createdAt > RETENTION_DAYS * 86400000) {
    await deleteClass(code).catch(() => {});
    return null;
  }
  return meta;
}
async function allResults(code: string) {
  const [older, students] = await Promise.all([
    list({ prefix: `kelas/${code}/r/`, limit: MAX_RESULTS }),
    list({ prefix: `kelas/${code}/s/`, limit: MAX_STUDENTS + 20 }),
  ]);
  const a = await Promise.all(older.blobs.map((b) => readJson<Result>(b.pathname).catch(() => null)));
  const b = await Promise.all(students.blobs.map((x) => readJson<Result[]>(x.pathname).catch(() => null)));
  return [...a.filter(Boolean), ...b.flatMap((r) => r || [])] as Result[];
}
const publicMeta = (m: Meta) => ({ code: m.code, title: m.title, units: m.units, n: m.n, createdAt: m.createdAt });

export const Route = createFileRoute("/api/kelas")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = clean(url.searchParams.get("kode"), 6).toUpperCase();
        // The teacher key comes in a header so it stays out of request logs (the query form still works).
        const key = clean(request.headers.get("x-kunci") || url.searchParams.get("kunci"), 64);
        const meta = await loadMeta(code);
        if (!meta) return json({ error: "not_found" }, 404);
        if (!key) return json({ kelas: publicMeta(meta) });
        if ((await sha256(key)) !== meta.keyHash) return json({ error: "forbidden" }, 403);
        return json({ kelas: publicMeta(meta), hasil: await allResults(code), simpanHari: RETENTION_DAYS });
      },
      POST: async ({ request }) => {
        let body: Record<string, unknown>;
        try { body = await request.json(); } catch { return json({ error: "bad_json" }, 400); }

        const ip = ipOf(request);
        if (body.aksi === "buat") {
          if (limited("buat", ip, 30, 3600000)) return json({ error: "too_many" }, 429);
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
          if (limited("kirim", ip, 400, 600000)) return json({ error: "too_many" }, 429);
          const absen = clean(body.absen ?? body.nama, 3).replace(/^0+/, "");
          const total = Math.round(Number(body.total));
          const score = Math.round(Number(body.skor));
          if (!ABSEN_RE.test(absen)) return json({ error: "bad_absen" }, 400);
          if (!(total > 0 && total <= meta.n) || !(score >= 0 && score <= total)) return json({ error: "bad_result" }, 400);
          const path = `kelas/${code}/s/${absen}.json`;
          const mine = (await readJson<Result[]>(path).catch(() => null)) || [];
          if (!mine.length) {
            const { blobs } = await list({ prefix: `kelas/${code}/s/`, limit: MAX_STUDENTS });
            if (blobs.length >= MAX_STUDENTS) return json({ error: "class_full" }, 409);
          }
          if (mine.length >= MAX_ATTEMPTS) return json({ error: "too_many_attempts" }, 409);
          // Offline submissions carry the time they were finished; accept it only within the last week.
          const when = Math.round(Number(body.waktu));
          const at = when > Date.now() - 7 * 86400000 && when <= Date.now() + 60000 ? when : Date.now();
          const result: Result = {
            name: absen, score, total, pct: Math.round((score / total) * 100),
            attempt: mine.length + 1, at,
          };
          await putJson(path, [...mine, result]);
          return json({ ok: true });
        }

        if (body.aksi === "hapus") {
          const code = clean(body.kode, 6).toUpperCase();
          const meta = await loadMeta(code);
          if (!meta) return json({ error: "not_found" }, 404);
          const key = clean(request.headers.get("x-kunci") || body.kunci, 64);
          if (!key || (await sha256(key)) !== meta.keyHash) return json({ error: "forbidden" }, 403);
          if (body.semua === true) { await deleteClass(code); return json({ ok: true }); }
          const who = clean(body.absen, 40);
          if (!who) return json({ error: "bad_absen" }, 400);
          // Delete this student's new-style file and any older per-result files with the same name.
          const gone: string[] = [];
          const s = await list({ prefix: `kelas/${code}/s/${who}.json`, limit: 1 });
          gone.push(...s.blobs.filter((b) => b.pathname === `kelas/${code}/s/${who}.json`).map((b) => b.url));
          const older = await list({ prefix: `kelas/${code}/r/`, limit: MAX_RESULTS });
          for (const b of older.blobs) {
            const r = await readJson<Result>(b.pathname).catch(() => null);
            if (r && r.name.toLowerCase() === who.toLowerCase()) gone.push(b.url);
          }
          if (gone.length) await del(gone);
          return json({ ok: true, dihapus: gone.length });
        }

        return json({ error: "unknown_action" }, 400);
      },
    },
  },
});
