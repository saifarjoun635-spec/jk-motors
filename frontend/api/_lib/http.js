// Petits utilitaires HTTP communs aux fonctions /api.
const TZ = "America/Toronto";

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

function fail(res, err) {
  if (err && err.code === "22P02") err = httpError(400, "Identifiant invalide");
  const status = err && err.status ? err.status : 500;
  if (status >= 500) console.error(err);
  send(res, status, { error: status >= 500 && !err.status ? "Erreur serveur" : err.message });
}

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body || "{}");
    } catch {
      throw httpError(400, "JSON invalide");
    }
  }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw httpError(400, "JSON invalide");
  }
}

function query(req) {
  if (req.query) return req.query;
  const u = new URL(req.url, "http://localhost");
  return Object.fromEntries(u.searchParams.entries());
}

function clean(v, max = 500) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim().slice(0, max);
  return s.length ? s : null;
}

function clientIp(req) {
  const xf = req.headers["x-forwarded-for"];
  return (Array.isArray(xf) ? xf[0] : xf || "").split(",")[0].trim() || req.socket?.remoteAddress || "unknown";
}

// Date du jour (AAAA-MM-JJ) à Montréal.
function todayLocal(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

function nowLocalHour() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour").value) % 24;
  const m = Number(parts.find((p) => p.type === "minute").value);
  return h + m / 60;
}

function dayOfWeek(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

module.exports = { send, fail, httpError, readBody, query, clean, clientIp, todayLocal, nowLocalHour, dayOfWeek, addDays, DATE_RE, TZ };
