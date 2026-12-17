// /api/admin/settings  GET → réglages ; PUT { ...réglages } → mise à jour
const { db, getSettings, saveSettings } = require("../_lib/db");
const { send, fail, httpError, readBody, DATE_RE } = require("../_lib/http");
const { requireAdmin } = require("../_lib/auth");

module.exports = async (req, res) => {
  try {
    const p = await db();
    await requireAdmin(req, p);

    if (req.method === "GET") {
      const { rows } = await p.query(`SELECT email, created_at FROM admins ORDER BY created_at`);
      return send(res, 200, { settings: await getSettings(p), admins: rows });
    }

    if (req.method === "PUT") {
      const b = await readBody(req);
      const patch = {};
      if (b.slot_capacity !== undefined) {
        const n = Number(b.slot_capacity);
        if (!Number.isInteger(n) || n < 1 || n > 10) throw httpError(400, "Capacité entre 1 et 10");
        patch.slot_capacity = n;
      }
      if (b.open_hour !== undefined || b.close_hour !== undefined) {
        const cur = await getSettings(p);
        const o = Number(b.open_hour ?? cur.open_hour);
        const c = Number(b.close_hour ?? cur.close_hour);
        if (!Number.isInteger(o) || !Number.isInteger(c) || o < 5 || c > 23 || o >= c) throw httpError(400, "Heures invalides");
        patch.open_hour = o;
        patch.close_hour = c;
      }
      if (b.open_days !== undefined) {
        if (!Array.isArray(b.open_days) || b.open_days.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) throw httpError(400, "Jours invalides");
        patch.open_days = [...new Set(b.open_days)].sort();
      }
      if (b.blocked_dates !== undefined) {
        if (!Array.isArray(b.blocked_dates) || b.blocked_dates.some((d) => !DATE_RE.test(d))) throw httpError(400, "Dates invalides");
        patch.blocked_dates = [...new Set(b.blocked_dates)].sort().slice(0, 366);
      }
      if (b.home_service_enabled !== undefined) patch.home_service_enabled = Boolean(b.home_service_enabled);
      if (b.booking_window_days !== undefined) {
        const n = Number(b.booking_window_days);
        if (!Number.isInteger(n) || n < 1 || n > 180) throw httpError(400, "Fenêtre entre 1 et 180 jours");
        patch.booking_window_days = n;
      }
      return send(res, 200, { settings: await saveSettings(p, patch) });
    }

    throw httpError(405, "Méthode non permise");
  } catch (e) {
    fail(res, e);
  }
};
