import { useCallback, useEffect, useState } from "react";
import { Routes, Route, NavLink, Navigate, Link } from "react-router-dom";
import { LayoutDashboard, CalendarDays, Inbox, Settings, LogOut, ExternalLink, Loader2, Lock } from "lucide-react";
import { api } from "@/lib/api";
import { inputCls } from "./shared";
import Dashboard from "./Dashboard";
import Appointments from "./Appointments";
import Leads from "./Leads";
import SettingsPage from "./SettingsPage";

function Login({ needsSetup, onDone }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (needsSetup && password !== confirm) return setError("Les mots de passe ne correspondent pas.");
    setBusy(true);
    try {
      await api("admin/auth", { method: "POST", body: { action: needsSetup ? "setup" : "login", email, password } });
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-900 text-white flex items-center justify-center px-6">
      <form onSubmit={submit} className="w-full max-w-sm" data-testid="admin-login">
        <img src="/jk-motors-logo.png" alt="JK Motors" className="h-20 mx-auto mb-8" />
        <p className="overline text-center mb-2">Espace administrateur</p>
        <h1 className="font-serif text-4xl text-center tracking-tight mb-2">{needsSetup ? "Créer le compte admin" : "Connexion"}</h1>
        {needsSetup && (
          <p className="text-sm text-neutral-400 text-center mb-6">Première visite : choisissez le courriel et le mot de passe de l'administrateur.</p>
        )}
        <div className="space-y-4 mt-8">
          <input type="email" required autoComplete="username" placeholder="Courriel" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} data-testid="admin-email" />
          <input type="password" required minLength={needsSetup ? 8 : undefined} autoComplete={needsSetup ? "new-password" : "current-password"} placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} data-testid="admin-password" />
          {needsSetup && (
            <input type="password" required minLength={8} autoComplete="new-password" placeholder="Confirmer le mot de passe" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls} data-testid="admin-password-confirm" />
          )}
        </div>
        {error && <p className="text-sm text-red-400 mt-4" data-testid="admin-login-error">{error}</p>}
        <button disabled={busy} className="mt-6 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-brand-gold text-black font-semibold hover:bg-brand-gold-light transition-colors disabled:opacity-60" data-testid="admin-login-submit">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
          {needsSetup ? "Créer le compte" : "Se connecter"}
        </button>
        <Link to="/" className="block text-center text-xs text-neutral-500 hover:text-brand-gold mt-8">← Retour au site</Link>
      </form>
    </div>
  );
}

const NAV = [
  { to: "/admin", end: true, label: "Tableau de bord", Icon: LayoutDashboard },
  { to: "/admin/rendez-vous", label: "Rendez-vous", Icon: CalendarDays },
  { to: "/admin/demandes", label: "Demandes", Icon: Inbox },
  { to: "/admin/reglages", label: "Réglages", Icon: Settings },
];

function Shell({ email, onLogout, children }) {
  const linkCls = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 text-sm transition-colors ${isActive ? "bg-brand-gold/10 text-brand-gold border-l-2 border-brand-gold" : "text-neutral-400 hover:text-white border-l-2 border-transparent"}`;
  return (
    <div className="min-h-screen bg-surface-900 text-white lg:flex" data-testid="admin-shell">
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-white/5 bg-black/40 sticky top-0 h-screen">
        <div className="p-6 border-b border-white/5">
          <img src="/jk-motors-logo.png" alt="JK Motors" className="h-14" />
          <p className="text-[10px] tracking-[0.3em] uppercase text-neutral-500 mt-3">Admin</p>
        </div>
        <nav className="flex-1 py-4">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}>
              <n.Icon className="w-4 h-4" />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/5 text-xs space-y-3">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-neutral-400 hover:text-brand-gold">
            <ExternalLink className="w-3.5 h-3.5" /> Voir le site
          </a>
          <p className="text-neutral-500 truncate">{email}</p>
          <button onClick={onLogout} className="flex items-center gap-2 text-neutral-400 hover:text-red-300" data-testid="admin-logout">
            <LogOut className="w-3.5 h-3.5" /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Mobile */}
      <div className="lg:hidden sticky top-0 z-40 bg-black/90 backdrop-blur border-b border-white/5">
        <div className="flex items-center justify-between px-4 py-3">
          <img src="/jk-motors-logo.png" alt="JK Motors" className="h-9" />
          <button onClick={onLogout} className="text-neutral-400 p-2" aria-label="Déconnexion"><LogOut className="w-4 h-4" /></button>
        </div>
        <nav className="flex overflow-x-auto">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `shrink-0 flex items-center gap-2 px-4 py-2.5 text-xs border-b-2 ${isActive ? "border-brand-gold text-brand-gold" : "border-transparent text-neutral-400"}`}>
              <n.Icon className="w-3.5 h-3.5" />
              {n.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-8 lg:py-10">{children}</main>
    </div>
  );
}

export default function AdminApp() {
  const [auth, setAuth] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("admin/auth")
      .then(setAuth)
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    document.title = "Admin · JK Motors";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    load();
    return () => meta.remove();
  }, [load]);

  const logout = async () => {
    await api("admin/auth", { method: "POST", body: { action: "logout" } }).catch(() => {});
    load();
  };

  if (error)
    return (
      <div className="min-h-screen bg-surface-900 text-white flex items-center justify-center p-6 text-center">
        <div>
          <p className="font-serif text-3xl mb-3">Back-end indisponible</p>
          <p className="text-neutral-400 text-sm max-w-md">{error}</p>
        </div>
      </div>
    );
  if (!auth)
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-brand-gold animate-spin" />
      </div>
    );
  if (!auth.authenticated) return <Login needsSetup={auth.needsSetup} onDone={load} />;

  const onUnauthorized = () => load();

  return (
    <Shell email={auth.email} onLogout={logout}>
      <Routes>
        <Route index element={<Dashboard onUnauthorized={onUnauthorized} />} />
        <Route path="rendez-vous" element={<Appointments onUnauthorized={onUnauthorized} />} />
        <Route path="demandes" element={<Leads onUnauthorized={onUnauthorized} />} />
        <Route path="reglages" element={<SettingsPage onUnauthorized={onUnauthorized} />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </Shell>
  );
}
