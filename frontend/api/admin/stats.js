// GET /api/admin/stats → chiffres du tableau de bord
const { db } = require("../_lib/db");
const { send, fail, httpError, todayLocal, addDays, dayOfWeek } = require("../_lib/http");
const { requireAdmin } = require("../_lib/auth");

module.exports = async (req, res) => {
  try {
    if (req.method !== "GET") throw httpError(405, "Méthode non permise");
    const p = await db();
    await requireAdmin(req, p);

    const today = todayLocal();
    const dow = dayOfWeek(today);
    const weekStart = addDays(today, -((dow + 6) % 7)); // lundi
    const weekEnd = addDays(weekStart, 6);
    const monthStart = today.slice(0, 8) + "01";
    const d30 = addDays(today, -29);

    const one = async (sql, args = []) => (await p.query(sql, args)).rows[0];
    const all = async (sql, args = []) => (await p.query(sql, args)).rows;

    const [
      apptToday, apptWeek, pending, homeWeek, newLeads, leadsMonth, leadsClosed,
      byService, byDay, leadsBySource, upcoming, recentLeads, apptTrend, leadTrend, apptStatus,
    ] = await Promise.all([
      one(`SELECT count(*)::int AS n FROM appointments WHERE date = $1 AND status IN ('en_attente','confirme')`, [today]),
      one(`SELECT count(*)::int AS n FROM appointments WHERE date BETWEEN $1 AND $2 AND status <> 'annule'`, [weekStart, weekEnd]),
      one(`SELECT count(*)::int AS n FROM appointments WHERE status = 'en_attente' AND date >= $1`, [today]),
      one(`SELECT count(*)::int AS n FROM appointments WHERE date BETWEEN $1 AND $2 AND location = 'domicile' AND status <> 'annule'`, [weekStart, weekEnd]),
      one(`SELECT count(*)::int AS n FROM leads WHERE status = 'nouveau'`),
      one(`SELECT count(*)::int AS n FROM leads WHERE created_at >= $1::date`, [monthStart]),
      one(`SELECT count(*) FILTER (WHERE status = 'gagne')::int AS won, count(*) FILTER (WHERE status IN ('gagne','perdu'))::int AS closed FROM leads`),
      all(`SELECT service, count(*)::int AS n FROM appointments WHERE date >= $1 AND status <> 'annule' GROUP BY service ORDER BY n DESC`, [d30]),
      all(`SELECT to_char(date,'YYYY-MM-DD') AS date, count(*)::int AS n FROM appointments WHERE date BETWEEN $1 AND $2 AND status <> 'annule' GROUP BY date`, [today, addDays(today, 13)]),
      all(`SELECT source, count(*)::int AS n FROM leads WHERE created_at >= $1::date GROUP BY source ORDER BY n DESC`, [d30]),
      all(`SELECT id, reference, service, location, to_char(date,'YYYY-MM-DD') AS date, time, name, phone, status
           FROM appointments WHERE date >= $1 AND status IN ('en_attente','confirme') ORDER BY date, time LIMIT 8`, [today]),
      all(`SELECT id, created_at, source, name, vehicle, status FROM leads ORDER BY created_at DESC LIMIT 6`),
      all(`SELECT to_char(created_at AT TIME ZONE 'America/Toronto','YYYY-MM-DD') AS date, count(*)::int AS n FROM appointments
           WHERE created_at >= now() - interval '30 days' GROUP BY 1`),
      all(`SELECT to_char(created_at AT TIME ZONE 'America/Toronto','YYYY-MM-DD') AS date, count(*)::int AS n FROM leads
           WHERE created_at >= now() - interval '30 days' GROUP BY 1`),
      all(`SELECT status, count(*)::int AS n FROM appointments WHERE date >= $1 GROUP BY status`, [d30]),
    ]);

    const fill = (rows, start, n) => {
      const m = Object.fromEntries(rows.map((r) => [r.date, r.n]));
      return Array.from({ length: n }, (_, i) => {
        const d = addDays(start, i);
        return { date: d, n: m[d] || 0 };
      });
    };
    const apptMap = fill(apptTrend, d30, 30);
    const leadMap = fill(leadTrend, d30, 30);

    send(res, 200, {
      today,
      kpis: {
        appointments_today: apptToday.n,
        appointments_week: apptWeek.n,
        pending_confirmation: pending.n,
        home_service_week: homeWeek.n,
        new_leads: newLeads.n,
        leads_month: leadsMonth.n,
        conversion_rate: leadsClosed.closed ? Math.round((leadsClosed.won / leadsClosed.closed) * 100) : null,
      },
      by_service: byService,
      next_14_days: fill(byDay, today, 14),
      leads_by_source: leadsBySource,
      appointment_status_30d: apptStatus,
      trend_30d: apptMap.map((a, i) => ({ date: a.date, rendezvous: a.n, demandes: leadMap[i].n })),
      upcoming,
      recent_leads: recentLeads,
    });
  } catch (e) {
    fail(res, e);
  }
};
