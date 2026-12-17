// /api/admin/leads
// GET    ?status&source&q → liste
// PATCH  { id, status?, admin_notes? }
// DELETE ?id
const { db } = require("../_lib/db");
const { send, fail, httpError, readBody, query, clean } = require("../_lib/http");
const { requireAdmin } = require("../_lib/auth");

const STATUSES = ["nouveau", "en_cours", "gagne", "perdu"];

module.exports = async (req, res) => {
  try {
    const p = await db();
    await requireAdmin(req, p);

    if (req.method === "GET") {
      const q = query(req);
      const where = [];
      const args = [];
      if (q.status && STATUSES.includes(q.status)) { args.push(q.status); where.push(`status = $${args.length}`); }
      if (q.source) { args.push(String(q.source).slice(0, 20)); where.push(`source = $${args.length}`); }
      if (q.q) {
        args.push(`%${String(q.q).slice(0, 80)}%`);
        where.push(`(name ILIKE $${args.length} OR email ILIKE $${args.length} OR phone ILIKE $${args.length} OR vehicle ILIKE $${args.length} OR message ILIKE $${args.length})`);
      }
      const { rows } = await p.query(
        `SELECT * FROM leads ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 1000`,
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
      if (!sets.length) throw httpError(400, "Rien à modifier");
      args.push(b.id);
      const { rows } = await p.query(
        `UPDATE leads SET ${sets.join(", ")}, updated_at = now() WHERE id = $${args.length} RETURNING *`,
        args
      );
      if (!rows.length) throw httpError(404, "Demande introuvable");
      return send(res, 200, { item: rows[0] });
    }

    if (req.method === "DELETE") {
      const { id } = query(req);
      if (!id) throw httpError(400, "id requis");
      await p.query(`DELETE FROM leads WHERE id = $1`, [id]);
      return send(res, 200, { ok: true });
    }

    throw httpError(405, "Méthode non permise");
  } catch (e) {
    fail(res, e);
  }
};
