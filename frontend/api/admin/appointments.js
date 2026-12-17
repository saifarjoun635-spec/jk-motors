// /api/admin/appointments
// GET    ?from&to&status&q&location → liste
// PATCH  { id, status?, admin_notes?, date?, time? }
// DELETE ?id
const { db } = require("../_lib/db");
const { send, fail, httpError, readBody, query, clean, DATE_RE } = require("../_lib/http");
const { requireAdmin } = require("../_lib/auth");

const STATUSES = ["en_attente", "confirme", "termine", "annule", "absent"];

module.exports = async (req, res) => {
  try {
    const p = await db();
    await requireAdmin(req, p);

    if (req.method === "GET") {
      const q = query(req);
      const where = [];
      const args = [];
      if (q.from && DATE_RE.test(q.from)) { args.push(q.from); where.push(`date >= $${args.length}`); }
      if (q.to && DATE_RE.test(q.to)) { args.push(q.to); where.push(`date <= $${args.length}`); }
      if (q.status && STATUSES.includes(q.status)) { args.push(q.status); where.push(`status = $${args.length}`); }
      if (q.location === "garage" || q.location === "domicile") { args.push(q.location); where.push(`location = $${args.length}`); }
      if (q.q) {
        args.push(`%${String(q.q).slice(0, 80)}%`);
        where.push(`(name ILIKE $${args.length} OR phone ILIKE $${args.length} OR email ILIKE $${args.length} OR vehicle ILIKE $${args.length} OR reference ILIKE $${args.length})`);
      }
      const order = q.order === "desc" ? "DESC" : "ASC";
      const { rows } = await p.query(
        `SELECT id, reference, created_at, updated_at, service, location, address, to_char(date,'YYYY-MM-DD') AS date, time,
                name, phone, email, vehicle, message, lang, status, admin_notes
         FROM appointments ${where.length ? "WHERE " + where.join(" AND ") : ""}
         ORDER BY date ${order}, time ${order} LIMIT 1000`,
        args
      );
      return send(res, 200, { items: rows });
    }

    if (req.method === "PATCH") {
      const b = await readBody(req);
      if (!b.id) throw httpError(400, "id requis");
      const sets = [];
      const args = [];
      if (b.status !== undefined) {
        if (!STATUSES.includes(b.status)) throw httpError(400, "Statut invalide");
        args.push(b.status); sets.push(`status = $${args.length}`);
      }
      if (b.admin_notes !== undefined) { args.push(clean(b.admin_notes, 4000)); sets.push(`admin_notes = $${args.length}`); }
      if (b.date !== undefined) {
        if (!DATE_RE.test(b.date)) throw httpError(400, "Date invalide");
        args.push(b.date); sets.push(`date = $${args.length}`);
      }
      if (b.time !== undefined) {
        if (!/^\d{2}:\d{2}$/.test(b.time)) throw httpError(400, "Heure invalide");
        args.push(b.time); sets.push(`time = $${args.length}`);
      }
      if (!sets.length) throw httpError(400, "Rien à modifier");
      args.push(b.id);
      const { rows } = await p.query(
        `UPDATE appointments SET ${sets.join(", ")}, updated_at = now() WHERE id = $${args.length}
         RETURNING id, status, admin_notes, to_char(date,'YYYY-MM-DD') AS date, time`,
        args
      );
      if (!rows.length) throw httpError(404, "Rendez-vous introuvable");
      return send(res, 200, { item: rows[0] });
    }

    if (req.method === "DELETE") {
      const { id } = query(req);
      if (!id) throw httpError(400, "id requis");
      await p.query(`DELETE FROM appointments WHERE id = $1`, [id]);
      return send(res, 200, { ok: true });
    }

    throw httpError(405, "Méthode non permise");
  } catch (e) {
    fail(res, e);
  }
};
