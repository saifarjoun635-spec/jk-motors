// POST /api/appointments → prise de rendez-vous publique
const crypto = require("crypto");
const { db, getSettings } = require("./_lib/db");
const { send, fail, httpError, readBody, clean, DATE_RE } = require("./_lib/http");
const { SERVICES, slotsForDate } = require("./_lib/slots");

function reference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (const b of crypto.randomBytes(6)) s += alphabet[b % alphabet.length];
  return `JK-${s}`;
}

module.exports = async (req, res) => {
  try {
    if (req.method !== "POST") throw httpError(405, "Méthode non permise");
    const b = await readBody(req);
    if (b.website) return send(res, 200, { ok: true, reference: "JK-OK" }); // piège à robots

    const service = clean(b.service, 40);
    const location = b.location === "domicile" ? "domicile" : "garage";
    const date = clean(b.date, 10);
    const time = clean(b.time, 5);
    const name = clean(b.name, 120);
    const phone = clean(b.phone, 40);
    const email = clean(b.email, 160);
    const address = clean(b.address, 300);

    if (!SERVICES.includes(service)) throw httpError(400, "Service invalide");
    if (!date || !DATE_RE.test(date)) throw httpError(400, "Date invalide");
    if (!time || !/^\d{2}:00$/.test(time)) throw httpError(400, "Heure invalide");
    if (!name) throw httpError(400, "Nom requis");
    if (!phone || phone.replace(/\D/g, "").length < 7) throw httpError(400, "Téléphone requis");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, "Courriel invalide");

    const p = await db();
    const settings = await getSettings(p);
    if (location === "domicile") {
      if (!settings.home_service_enabled) throw httpError(400, "Le service à domicile est temporairement indisponible");
      if (!address) throw httpError(400, "Adresse requise pour un rendez-vous à domicile");
    }

    const client = await p.connect();
    try {
      await client.query("BEGIN");
      // Verrou par créneau pour éviter les doubles réservations.
      await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [`${date} ${time}`]);
      const day = await slotsForDate(client, date, settings);
      const slot = day.slots.find((s) => s.time === time);
      if (!day.open || !slot || !slot.available) {
        await client.query("ROLLBACK");
        throw httpError(409, "Ce créneau n'est plus disponible, choisissez-en un autre.");
      }
      const ref = reference();
      await client.query(
        `INSERT INTO appointments (reference, service, location, address, date, time, name, phone, email, vehicle, message, lang)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
        [ref, service, location, location === "domicile" ? address : null, date, time, name, phone, email,
          clean(b.vehicle, 160), clean(b.message, 2000), b.lang === "en" ? "en" : "fr"]
      );
      await client.query("COMMIT");
      send(res, 201, { ok: true, reference: ref });
    } catch (e) {
      await client.query("ROLLBACK").catch(() => {});
      throw e;
    } finally {
      client.release();
    }
  } catch (e) {
    fail(res, e);
  }
};

