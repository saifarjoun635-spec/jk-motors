// Session admin : jeton signé (HMAC-SHA256) dans un cookie HttpOnly.
const crypto = require("crypto");
const { httpError } = require("./http");

const COOKIE = "jk_admin";
const MAX_AGE = 7 * 24 * 3600; // 7 jours

let cachedSecret;
async function secret(p) {
  if (cachedSecret) return cachedSecret;
  const { rows } = await p.query(`SELECT value FROM settings WHERE key = 'session_secret'`);
  cachedSecret = rows[0].value;
  return cachedSecret;
}

const b64 = (buf) => Buffer.from(buf).toString("base64url");

async function signToken(p, payload) {
  const body = b64(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + MAX_AGE }));
  const sig = crypto.createHmac("sha256", await secret(p)).update(body).digest("base64url");
  return `${body}.${sig}`;
}

async function verifyToken(p, token) {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", await secret(p)).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!data.exp || data.exp < Date.now() / 1000) return null;
    return data;
  } catch {
    return null;
  }
}

function readCookie(req, name = COOKIE) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

function setSessionCookie(res, token) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`
  );
}

function clearSessionCookie(res) {
  res.setHeader("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`);
}

async function requireAdmin(req, p) {
  const session = await verifyToken(p, readCookie(req));
  if (!session) throw httpError(401, "Non connecté");
  const { rows } = await p.query(`SELECT id, email FROM admins WHERE id = $1`, [session.sub]);
  if (!rows.length) throw httpError(401, "Session invalide");
  return rows[0];
}

module.exports = { signToken, verifyToken, readCookie, setSessionCookie, clearSessionCookie, requireAdmin };
