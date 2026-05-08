import { useState, useEffect } from "react";
import { AuthProvider, useAuth, loadPage } from "./context/AuthContext";
import Navbar        from "./components/Navbar";
import Home          from "./pages/Home";
import DashboardPage from "./pages/DashboardPage";
import Maintenance   from "./pages/Maintenance";
import SlurryLog     from "./pages/SlurryLog";
import Documentation from "./pages/Documentation";
import AboutUs       from "./pages/AboutUs";
import C             from "./theme/palette";
import hirayabg      from "./assets/hirayabg.jpg";
import hiraya        from "./assets/hiraya .png";
import bioflameLogo  from "./assets/bioflame website logo pt.2.png";

/* ── Inline Login Modal ───────────────────────────────────────────────── */
function LoginModal({ onClose }) {
  const { login, error, setError } = useAuth();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = () => {
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    setTimeout(() => {
      const success = login(email, password);
      setLoading(false);
      if (success) onClose();
    }, 400);
  };

  const inputStyle = {
    width: "100%", padding: "11px 14px", borderRadius: 8, fontSize: 14,
    border: `1.5px solid ${C.creamD}`, background: "rgba(255,255,255,0.95)", color: C.text,
    boxSizing: "border-box", outline: "none", fontFamily: "inherit",
  };

  return (
    // Backdrop
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 999,
        background: "rgba(0,0,0,0.45)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "1rem",
      }}
    >
      {/* Modal card */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "rgba(255,255,255,0.97)", borderRadius: 20,
          padding: "clamp(1.5rem, 5vw, 2.5rem)",
          width: "100%", maxWidth: 420,
          boxShadow: "0 24px 80px rgba(0,0,0,0.35)",
          boxSizing: "border-box", position: "relative",
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute", top: 14, right: 14,
            background: "none", border: "none", fontSize: 20,
            cursor: "pointer", color: C.muted, lineHeight: 1,
          }}
        >✕</button>

        {/* Logos */}
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 10 }}>
            <img src={hiraya} alt="Hiraya" style={{ height: 64, objectFit: "contain" }} />
            <img src={bioflameLogo} alt="BioFlame" style={{ height: 64, objectFit: "contain" }} />
          </div>
          <h2 style={{ fontFamily: "'Georgia', serif", color: C.greenD, fontSize: 22, margin: "0 0 2px" }}>BioFlame</h2>
          <p style={{ color: C.muted, fontSize: 12, margin: 0 }}>Hiraya Childhood Play Farm · Biogas Monitoring System</p>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: "#fde8e6", border: `1px solid ${C.red}40`,
            borderRadius: 8, padding: "10px 14px", marginBottom: "1rem",
            fontSize: 13, color: C.red,
          }}>⚠ {error}</div>
        )}

        {/* Email */}
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 5 }}>Email Address</label>
          <input
            type="email" value={email}
            onChange={e => { setEmail(e.target.value); setError(""); }}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            placeholder="you@bioflame.ph" style={inputStyle}
          />
        </div>

        {/* Password */}
        <div style={{ marginBottom: "1.5rem" }}>
          <label style={{ display: "block", color: C.muted, fontSize: 12, fontWeight: 600, marginBottom: 5 }}>Password</label>
          <div style={{ position: "relative" }}>
            <input
              type={showPass ? "text" : "password"} value={password}
              onChange={e => { setPassword(e.target.value); setError(""); }}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              placeholder="••••••••" style={{ ...inputStyle, paddingRight: 44 }}
            />
            <button onClick={() => setShowPass(s => !s)} style={{
              position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", cursor: "pointer", fontSize: 16, color: C.muted,
            }}>{showPass ? "🙈" : "👁"}</button>
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit} disabled={loading}
          style={{
            width: "100%", padding: "12px", borderRadius: 8,
            background: loading ? C.greenD + "99" : C.green,
            color: "#fff", border: "none", fontSize: 15,
            fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
          }}
        >{loading ? "Signing in…" : "Sign In →"}</button>

        <p style={{ textAlign: "center", color: C.muted, fontSize: 11, marginTop: "1rem" }}>
          BioFlame Monitoring System · Hiraya Farm · © 2026
        </p>
      </div>
    </div>
  );
}

/* ── Main App ─────────────────────────────────────────────────────────── */
function AppInner() {
  const { user, savePage, logout } = useAuth();
  const [page,       setPageState]  = useState("Home");
  const [showLogin,  setShowLogin]  = useState(false);

  const setPage = (newPage) => {
    setPageState(newPage);
    savePage(newPage);
  };

  const openLogin  = () => { setShowLogin(true); };
  const closeLogin = () => { setShowLogin(false); };

  useEffect(() => {
    if (!user) setPageState("Home");
  }, [user]);

  const renderPage = () => {
    switch (page) {
      case "Home":          return <Home          setPage={setPage} />;
      case "Dashboard":     return <DashboardPage />;
      case "Maintenance":   return <Maintenance   />;
      case "Slurry Log":    return <SlurryLog     openLogin={openLogin} />;
      case "Documentation": return <Documentation />;
      case "About Us":      return <AboutUs       />;
      default:              return <Home          setPage={setPage} />;
    }
  };

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", minHeight: "100vh", background: C.cream }}>
      <Navbar page={page} setPage={setPage} openLogin={openLogin} />
      {renderPage()}
      {showLogin && <LoginModal onClose={closeLogin} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}