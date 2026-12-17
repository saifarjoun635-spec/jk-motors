// Calcul des créneaux disponibles pour la prise de rendez-vous.
const { todayLocal, nowLocalHour, dayOfWeek, addDays } = require("./http");

const SERVICES = [
  "vidange",
  "pneus",
  "freins",
  "diagnostic",
  "moteur",
  "batterie",
  "clim",
  "suspension",
  "refroidissement",
  "general",
  "depannage",
  "autre",
];

const ACTIVE = ["en_attente", "confirme"];

function hoursFor(settings) {
  const out = [];
  for (let h = Number(settings.open_hour); h < Number(settings.close_hour); h++) {
    out.push(`${String(h).padStart(2, "0")}:00`);
  }
  return out;
}

// Raison pour laquelle une journée est fermée, ou null si elle est ouverte.
function closedReason(date, settings) {
  const today = todayLocal();
  if (date < today) return "passe";
  if (date > addDays(today, Number(settings.booking_window_days) || 45)) return "trop_loin";
  if (!settings.open_days.includes(dayOfWeek(date))) return "ferme";
  if ((settings.blocked_dates || []).includes(date)) return "bloque";
  return null;
}

async function slotsForDate(p, date, settings) {
  const reason = closedReason(date, settings);
  if (reason) return { open: false, reason, slots: [] };
  const { rows } = await p.query(
    `SELECT time, count(*)::int AS n FROM appointments WHERE date = $1 AND status = ANY($2) GROUP BY time`,
    [date, ACTIVE]
  );
  const taken = Object.fromEntries(rows.map((r) => [r.time, r.n]));
  const isToday = date === todayLocal();
  const nowH = nowLocalHour();
  const cap = Number(settings.slot_capacity) || 1;
  const slots = hoursFor(settings).map((time) => {
    const h = Number(time.slice(0, 2));
    const past = isToday && h <= nowH + 1; // au moins 1 h de délai
    const left = Math.max(0, cap - (taken[time] || 0));
    return { time, available: !past && left > 0, left: past ? 0 : left };
  });
  return { open: true, reason: null, slots };
}

module.exports = { SERVICES, ACTIVE, slotsForDate, closedReason, hoursFor };
