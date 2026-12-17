// POST /api/leads → demande de devis / contact / véhicule
const { db } = require("./_lib/db");
const { send, fail, httpError, readBody, clean } = require("./_lib/http");

const SOURCES = ["contact", "vehicule", "transport", "autre"];

module.exports = async (req, res) => {
  try {
    if (req.method !== "POST") throw httpError(405, "Méthode non permise");
    const b = await readBody(req);
    if (b.website) return send(res, 200, { ok: true }); // piège à robots

    const name = clean(b.name, 120);
    const email = clean(b.email, 160);
    const phone = clean(b.phone, 40);
    if (!name) throw httpError(400, "Nom requis");
    if (!email && !phone) throw httpError(400, "Courriel ou téléphone requis");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, "Courriel invalide");

    const source = SOURCES.includes(b.source) ? b.source : "contact";
    const p = await db();
    const { rows } = await p.query(
      `INSERT INTO leads (source, name, email, phone, vehicle, budget, message, lang)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
      [source, name, email, phone, clean(b.vehicle, 200), clean(b.budget, 80), clean(b.message, 4000), b.lang === "en" ? "en" : "fr"]
    );
    send(res, 201, { ok: true, id: rows[0].id });
  } catch (e) {
    fail(res, e);
  }
};
