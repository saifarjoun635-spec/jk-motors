// Connexion Postgres (Neon) partagée par toutes les fonctions /api.
// Les tables sont créées automatiquement au premier appel.
const { Pool } = require("pg");
const crypto = require("crypto");

let pool;
let ready;

function connectionString() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    ""
  );
}

function getPool() {
  if (!pool) {
    const cs = connectionString();
    if (!cs) {
      const err = new Error("Base de données non configurée (DATABASE_URL manquant).");
      err.status = 503;
      throw err;
    }
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(cs);
    pool = new Pool({
      connectionString: cs,
      ssl: local ? false : { rejectUnauthorized: false },
      max: 3,
      idleTimeoutMillis: 10000,
    });
  }
  return pool;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  service TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT 'garage',
  address TEXT,
  date DATE NOT NULL,
  time TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  vehicle TEXT,
  message TEXT,
  lang TEXT DEFAULT 'fr',
  status TEXT NOT NULL DEFAULT 'en_attente',
  admin_notes TEXT
);
CREATE INDEX IF NOT EXISTS appointments_date_idx ON appointments (date, time);

CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  source TEXT NOT NULL DEFAULT 'contact',
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  vehicle TEXT,
  budget TEXT,
  message TEXT,
  lang TEXT DEFAULT 'fr',
  status TEXT NOT NULL DEFAULT 'nouveau',
  admin_notes TEXT
);
CREATE INDEX IF NOT EXISTS leads_created_idx ON leads (created_at DESC);

CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS login_attempts (
  ip TEXT NOT NULL,
  at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

async function migrate(p) {
  await p.query(SCHEMA);
  // Secret de session généré côté serveur, une seule fois.
  await p.query(
    `INSERT INTO settings (key, value) VALUES ('session_secret', $1) ON CONFLICT (key) DO NOTHING`,
    [JSON.stringify(crypto.randomBytes(48).toString("hex"))]
  );
}

async function db() {
  const p = getPool();
  if (!ready) {
    ready = migrate(p).catch((e) => {
      ready = null;
      throw e;
    });
  }
  await ready;
  return p;
}

const DEFAULT_SETTINGS = {
  slot_capacity: 2,
  open_days: [1, 2, 3, 4, 5, 6], // 0 = dimanche
  open_hour: 9,
  close_hour: 19,
  blocked_dates: [],
  home_service_enabled: true,
  booking_window_days: 45,
};

async function getSettings(p) {
  const { rows } = await p.query(`SELECT key, value FROM settings WHERE key <> 'session_secret'`);
  const out = { ...DEFAULT_SETTINGS };
  for (const r of rows) if (r.key in DEFAULT_SETTINGS) out[r.key] = r.value;
  return out;
}

async function saveSettings(p, patch) {
  for (const [k, v] of Object.entries(patch)) {
    if (!(k in DEFAULT_SETTINGS)) continue;
    await p.query(
      `INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [k, JSON.stringify(v)]
    );
  }
  return getSettings(p);
}

module.exports = { db, getSettings, saveSettings, DEFAULT_SETTINGS };
