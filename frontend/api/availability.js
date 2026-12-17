// GET /api/availability?date=AAAA-MM-JJ → créneaux du jour
// GET /api/availability?from=AAAA-MM-JJ&days=14 → jours ouverts/fermés (pour le calendrier)
const { db, getSettings } = require("./_lib/db");
const { send, fail, httpError, query, DATE_RE, todayLocal, addDays } = require("./_lib/http");
const { slotsForDate, closedReason } = require("./_lib/slots");

module.exports = async (req, res) => {
  try {
    if (req.method !== "GET") throw httpError(405, "Méthode non permise");
    const p = await db();
    const settings = await getSettings(p);
    const q = query(req);

    if (q.date) {
      if (!DATE_RE.test(q.date)) throw httpError(400, "Date invalide");
      const day = await slotsForDate(p, q.date, settings);
      return send(res, 200, { date: q.date, ...day, home_service_enabled: settings.home_service_enabled });
    }

    const from = q.from && DATE_RE.test(q.from) ? q.from : todayLocal();
    const n = Math.min(Math.max(Number(q.days) || 21, 1), 62);
    const days = [];
    for (let i = 0; i < n; i++) {
      const d = addDays(from, i);
      const reason = closedReason(d, settings);
      days.push({ date: d, open: !reason, reason });
    }
    send(res, 200, { days, home_service_enabled: settings.home_service_enabled });
  } catch (e) {
    fail(res, e);
  }
};
