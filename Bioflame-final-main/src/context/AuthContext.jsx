import { createContext, useContext, useState } from "react";

const AuthContext   = createContext(null);
const SESSION_KEY   = "bf_session";
const PAGE_KEY      = "bf_page";

const VALID_PAGES = [
  "Home", "Dashboard", "Maintenance", "Slurry Log",
  "Documentation", "CCTV", "About Us", "Contact Us",
];

const DEMO_USERS = [
  { email: "admin@bioflame.ph",        password: "bioflame2026", name: "Admin",                 role: "Admin"       },
  { email: "hirayastaff@bioflame.ph",  password: "hiraya2026",   name: "Hiraya Staff",          role: "HirayaStaff" },
  { email: "staff1@bioflame.ph",       password: "staff2026",    name: "Andrei Cruz",            role: "Staff"       },
  { email: "staff2@bioflame.ph",       password: "staff2026",    name: "Christian Dating",       role: "Staff"       },
  { email: "staff3@bioflame.ph",       password: "staff2026",    name: "Rizza Mae Denosta",      role: "Staff"       },
  { email: "staff4@bioflame.ph",       password: "staff2026",    name: "Nicolette Irish Salac",  role: "Staff"       },
];

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.email && parsed?.name && parsed?.role) return parsed;
    return null;
  } catch { return null; }
}

export function loadPage() {
  try {
    const saved = localStorage.getItem(PAGE_KEY);
    return saved && VALID_PAGES.includes(saved) ? saved : "Home";
  } catch { return "Home"; }
}

function savePage(page) {
  try { localStorage.setItem(PAGE_KEY, page); } catch {}
}

function clearStorage() {
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(PAGE_KEY);
  } catch {}
}

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(null);
  const [error, setError] = useState("");

  const login = (email, password) => {
    const found = DEMO_USERS.find(u => u.email === email && u.password === password);
    if (found) {
      const { password: _pw, ...safe } = found;
      setUser(safe);
      setError("");
      return true;
    }
    setError("Invalid email or password.");
    return false;
  };

  const logout = () => { setUser(null); clearStorage(); };

  const isAdmin       = user?.role === "Admin";
  const isHirayaStaff = user?.role === "HirayaStaff";

  // ✅ Use role label instead of real name — Admin stays "Admin"
  const displayName = user?.role === "Admin" ? "Admin"
                    : user?.role === "HirayaStaff" ? "Hiraya Staff"
                    : user?.name || "Staff";

  return (
    <AuthContext.Provider value={{ user, login, logout, error, setError, isAdmin, isHirayaStaff, displayName, savePage }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}