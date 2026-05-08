import Header             from "../components/header";
import Footer             from "../components/footer";
import SlurryManagementTable from "../database/Table";
import { useAuth }        from "../context/AuthContext";
import C                  from "../theme/palette";

export default function SlurryLog({ openLogin }) {
  const { user, isAdmin, isHirayaStaff } = useAuth();

  return (
    <div style={{ background: "#0d1a09", minHeight: "100vh" }}>
      <Header
        title="Slurry Input Log"
        subtitle={isAdmin
          ? "Record, track and manage all slurry batch entries"
          : isHirayaStaff
          ? "Add slurry batch entries"
          : "View slurry batch entries — Admin access required to add or modify"
        }
        bg={C.brown}
      />

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "1.5rem 1rem" }}>

        {/* Show login prompt if not logged in as Admin */}
        {!user && !isHirayaStaff && (
          <div style={{
            background: "rgba(108,142,62,0.10)",
            border: "1px solid rgba(108,142,62,0.30)",
            borderRadius: 12, padding: "1rem 1.5rem",
            marginBottom: "1rem",
            display: "flex", alignItems: "center",
            justifyContent: "space-between", flexWrap: "wrap", gap: 12,
          }}>
            <div>
              <div style={{ color: "#c5e87a", fontWeight: 600, fontSize: 14 }}>
                👁 Viewing as Guest
              </div>
              <div style={{ color: "#6a8a40", fontSize: 12, marginTop: 2 }}>
                Log in as Admin to add or delete slurry batch entries.
              </div>
            </div>
            <button
              onClick={openLogin}
              style={{
                background: C.green, color: "#fff", border: "none",
                padding: "8px 18px", borderRadius: 8,
                fontSize: 13, fontWeight: 700, cursor: "pointer",
              }}
            >
              🔑 Hiraya Staff & Admin Login
            </button>
          </div>
        )}

        <SlurryManagementTable />
      </div>

      <Footer />
    </div>
  );
}