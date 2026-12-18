// /api/admin/auth
// GET  → état de la session ({ authenticated, needsSetup, email })
// POST { action: "setup" | "login" | "logout" | "password", ... }
const bcrypt = require("bcryptjs");
const { db } = require("../_lib/db");
const { send, fail, httpError, readBody, clean, clientIp } = require("../_lib/http");
const { signToken, verifyToken, readCookie, setSessionCookie, clearSessionCookie, requireAdmin } = require("../_lib/auth");

const MAX_FAILS = 8; // par IP, sur 15 minutes
const SETUP_EMAIL = "jongonga57@gmail.com"; // propriétaire de JK Motors

async function tooManyAttempts(p, ip) {
  await p.query(`DELETE FROM login_attempts WHERE at < now() - interval '15 minutes'`);
  const { rows } = await p.query(`SELECT count(*)::int AS n FROM login_attempts WHERE ip = $1`, [ip]);
  return rows[0].n >= MAX_FAILS;
}

function validPassword(pw) {
  return typeof pw === "string" && pw.length >= 8 && pw.length <= 200;
}

module.exports = async (req, res) => {
  try {
    const p = await db();
    const { rows: countRows } = await p.query(`SELECT count(*)::int AS n FROM admins`);
    const needsSetup = countRows[0].n === 0;

    if (req.method === "GET") {
      const session = await verifyToken(p, readCookie(req));
      let email = null;
      if (session) {
        const { rows } = await p.query(`SELECT email FROM admins WHERE id = $1`, [session.sub]);
        email = rows[0]?.email || null;
      }
      return send(res, 200, { authenticated: Boolean(email), needsSetup, email });
    }

    if (req.method !== "POST") throw httpError(405, "Méthode non permise");
    const b = await readBody(req);
    const ip = clientIp(req);

    if (b.action === "logout") {
      clearSessionCookie(res);
      return send(res, 200, { ok: true });
    }

    if (b.action === "setup") {
      if (!needsSetup) throw httpError(403, "Un compte administrateur existe déjà.");
      const email = clean(b.email, 160)?.toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, "Courriel invalide");
      // Seul le courriel du propriétaire peut créer le premier compte.
      const allowed = (process.env.ADMIN_SETUP_EMAIL || SETUP_EMAIL).toLowerCase();
      if (email !== allowed) throw httpError(403, "Ce courriel n'est pas autorisé à créer le compte administrateur.");
      if (!validPassword(b.password)) throw httpError(400, "Le mot de passe doit contenir au moins 8 caractères.");
      const hash = await bcrypt.hash(b.password, 11);
      // ON CONFLICT + vérification du nombre : un seul premier compte possible.
      const { rows } = await p.query(
        `INSERT INTO admins (email, password_hash) SELECT $1, $2 WHERE NOT EXISTS (SELECT 1 FROM admins) RETURNING id, email`,
        [email, hash]
      );
      if (!rows.length) throw httpError(403, "Un compte administrateur existe déjà.");
      setSessionCookie(res, await signToken(p, { sub: rows[0].id }));
      return send(res, 201, { ok: true, email: rows[0].email });
    }

    if (b.action === "login") {
      if (await tooManyAttempts(p, ip)) throw httpError(429, "Trop de tentatives. Réessayez dans 15 minutes.");
      const email = clean(b.email, 160)?.toLowerCase();
      const { rows } = await p.query(`SELECT id, email, password_hash FROM admins WHERE email = $1`, [email]);
      const ok = rows.length && typeof b.password === "string" && (await bcrypt.compare(b.password, rows[0].password_hash));
      if (!ok) {
        await p.query(`INSERT INTO login_attempts (ip) VALUES ($1)`, [ip]);
        throw httpError(401, "Courriel ou mot de passe incorrect.");
      }
      await p.query(`DELETE FROM login_attempts WHERE ip = $1`, [ip]);
      setSessionCookie(res, await signToken(p, { sub: rows[0].id }));
      return send(res, 200, { ok: true, email: rows[0].email });
    }

    if (b.action === "password") {
      const admin = await requireAdmin(req, p);
      const { rows } = await p.query(`SELECT password_hash FROM admins WHERE id = $1`, [admin.id]);
      if (!(await bcrypt.compare(String(b.current || ""), rows[0].password_hash))) throw httpError(400, "Mot de passe actuel incorrect.");
      if (!validPassword(b.next)) throw httpError(400, "Le nouveau mot de passe doit contenir au moins 8 caractères.");
      await p.query(`UPDATE admins SET password_hash = $1 WHERE id = $2`, [await bcrypt.hash(b.next, 11), admin.id]);
      return send(res, 200, { ok: true });
    }

    if (b.action === "add_admin") {
      await requireAdmin(req, p);
      const email = clean(b.email, 160)?.toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, "Courriel invalide");
      if (!validPassword(b.password)) throw httpError(400, "Le mot de passe doit contenir au moins 8 caractères.");
      await p.query(`INSERT INTO admins (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING`, [email, await bcrypt.hash(b.password, 11)]);
      return send(res, 201, { ok: true });
    }

    throw httpError(400, "Action inconnue");
  } catch (e) {
    fail(res, e);
  }
};
