import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient"; // ✅ uses your existing supabase client

/* ── Human-readable sensor names ─────────────────────────────────────── */
const SENSOR_NAMES = {
  "T-01":    "Temperature Sensor",
  "PH-01":   "pH / Acidity Sensor",
  "CH4-DIG": "Methane Sensor (Digester)",
  "CH4-STO": "Methane Sensor (Storage)",
  "US-01":   "Digester Level Sensor",
};
function sensorLabel(id) {
  return SENSOR_NAMES[id] || id;
}

/* ── Severity logic ───────────────────────────────────────────────────────
   pH normal range : 6.5 – 8.5
     6.0 – 6.4  →  WARNING  (too low but not critical)
     < 6.0      →  CRITICAL
     > 8.5      →  WARNING  (too high)
   Temperature normal range : 30 – 40 °C
     25 – 29.9  →  WARNING  (low)
     > 40       →  WARNING  (high)
     < 25       →  CRITICAL
   Everything else falls back to keyword matching.
──────────────────────────────────────────────────────────────────────── */
function getSeverity(alertType = "", sensorId = "", value = null) {
  const v = value !== null ? Number(value) : null;

  // ── pH sensor ──────────────────────────────────────────────────────
  if (sensorId === "PH-01" && v !== null) {
    if (v < 6.0)            return "CRITICAL";   // dangerously acidic
    if (v >= 6.0 && v < 6.5) return "WARNING";  // too low
    if (v > 8.5)            return "WARNING";    // too high
    return "NORMAL";
  }

  // ── Temperature sensor ─────────────────────────────────────────────
  if (sensorId === "T-01" && v !== null) {
    if (v < 25)  return "CRITICAL";
    if (v < 30)  return "WARNING";   // low
    if (v > 40)  return "WARNING";   // high
    return "NORMAL";
  }

  // ── Fallback: keyword match on alert_type ──────────────────────────
  const t = alertType.toLowerCase();
  if (t.includes("danger") || t.includes("critical")) return "CRITICAL";
  if (t.includes("high")   || t.includes("low"))      return "WARNING";
  return "NORMAL";
}

/* ── Friendly label based on sensor + value ──────────────────────────── */
function getAlertLabel(alertType = "", sensorId = "", value = null) {
  const v = value !== null ? Number(value) : null;

  if (sensorId === "PH-01" && v !== null) {
    if (v < 6.0)              return "CRITICAL: Dangerously Acidic pH";
    if (v >= 6.0 && v < 6.5) return "WARNING: Too Low pH Level";
    if (v > 8.5)              return "WARNING: Too High pH Level";
    return "NORMAL: pH Level OK";
  }

  if (sensorId === "T-01" && v !== null) {
    if (v < 25)  return "CRITICAL: Dangerously Low Temperature";
    if (v < 30)  return "WARNING: Low Temperature";
    if (v > 40)  return "WARNING: High Temperature";
    return "NORMAL: Temperature OK";
  }

  // fallback: clean up the raw alert_type
  return alertType.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").trim();
}

const SEVERITY = {
  CRITICAL: {
    bg:     "rgba(220,38,38,0.12)",
    border: "#dc2626",
    badge:  { bg: "#dc2626", color: "#fff" },
    dot:    "#f87171",
    text:   "#fca5a5",
  },
  WARNING: {
    bg:     "rgba(217,119,6,0.12)",
    border: "#d97706",
    badge:  { bg: "#d97706", color: "#000" },
    dot:    "#fbbf24",
    text:   "#fcd34d",
  },
  NORMAL: {
    bg:     "rgba(74,197,100,0.08)",
    border: "#4ac764",
    badge:  { bg: "#1a4a1a", color: "#4ade80" },
    dot:    "#4ac764",
    text:   "#86efac",
  },
};



function formatTime(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleString("en-PH", {
    month: "short", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true,
  });
}

export default function AlertLogPanel() {
  const [alerts,    setAlerts]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState("WARNING");
  const [resolving, setResolving] = useState(null);

  async function fetchAlerts() {
    setLoading(true);

    // Fetch all alert log entries only (no normal readings)
    const { data: alertData } = await supabase
      .from("alertlog")
      .select(`alert_id, sensor_id, reading_id, timestamp, alert_type, status,
               sensorreading ( value, unit )`)
      .order("timestamp", { ascending: false });

    setAlerts(alertData || []);
    setLoading(false);
  }

  async function resolveAlert(id) {
    setResolving(id);
    await supabase.from("alertlog").update({ status: "Resolved" }).eq("alert_id", id);
    setResolving(null);
    fetchAlerts();
  }

  useEffect(() => {
    fetchAlerts();
    const ch = supabase
      .channel("alertlog-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "alertlog" }, fetchAlerts)
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, []);

  const criticalCount = alerts.filter(a => getSeverity(a.alert_type, a.sensor_id, a.sensorreading?.value ?? null) === "CRITICAL").length;
  const warningCount  = alerts.filter(a => getSeverity(a.alert_type, a.sensor_id, a.sensorreading?.value ?? null) === "WARNING").length;

  const filtered = filter === "ALL"
    ? alerts
    : alerts.filter(a => getSeverity(a.alert_type, a.sensor_id, a.sensorreading?.value ?? null) === filter);

  const filterBtns = [
    { key: "WARNING",  label: `Warning (${warningCount})`,    dot: "#fbbf24" },
    { key: "CRITICAL", label: `Critical (${criticalCount})`,  dot: "#f87171" },
  ];

  return (
    <div style={{
      background: "#0f1f0a", border: "1px solid rgba(108,142,62,0.30)",
      borderRadius: 14, overflow: "hidden", width: "100%", boxSizing: "border-box",
    }}>

      {/* HEADER */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0.85rem 1.25rem",
        background: "rgba(108,142,62,0.10)",
        borderBottom: "1px solid rgba(108,142,62,0.25)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "#f87171", boxShadow: "0 0 6px #f87171", display: "inline-block",
          }} />
          <span style={{ color: "#8fb050", fontWeight: 700, fontSize: 13, textTransform: "uppercase", letterSpacing: "0.12em" }}>
            🚨 Alert Monitor
          </span>
        </div>
        <button onClick={fetchAlerts} style={{
          fontSize: 11, color: "#6a8a40", background: "transparent",
          border: "1px solid rgba(108,142,62,0.35)", borderRadius: 8, padding: "4px 12px", cursor: "pointer",
        }}>
          ↻ Refresh
        </button>
      </div>

      {/* FILTER BAR */}
      <div style={{
        display: "flex", gap: 8, padding: "0.75rem 1.25rem", flexWrap: "wrap",
        borderBottom: "1px solid rgba(108,142,62,0.15)",
      }}>
        {filterBtns.map(btn => {
          const active = filter === btn.key;
          return (
            <button key={btn.key} onClick={() => setFilter(btn.key)} style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "5px 13px", borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: "pointer",
              background: active ? "rgba(108,142,62,0.25)" : "rgba(255,255,255,0.04)",
              border: active ? "1px solid rgba(108,142,62,0.60)" : "1px solid rgba(255,255,255,0.08)",
              color: active ? "#c5e87a" : "#666",
            }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: btn.dot, display: "inline-block" }} />
              {btn.label}
            </button>
          );
        })}
      </div>

      {/* TABLE */}
      <div style={{ overflowX: "auto", maxHeight: 420, overflowY: "auto" }}>
        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#555", fontSize: 13 }}>⟳ Loading alerts…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#555", fontSize: 13 }}>✅ No alerts for this filter</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: "rgba(0,0,0,0.35)", position: "sticky", top: 0, zIndex: 5 }}>
                {["Sensor", "Alert Type", "Value", "Severity", "Time"].map(h => (
                  <th key={h} style={{
                    padding: "10px 14px", textAlign: "left", color: "#5a7a30", fontWeight: 700,
                    fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em",
                    borderBottom: "1px solid rgba(108,142,62,0.20)", whiteSpace: "nowrap",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((alert, i) => {
                const val        = alert.sensorreading;
                const sev        = getSeverity(alert.alert_type, alert.sensor_id, val?.value ?? null);
                const cfg        = SEVERITY[sev];
                const isNew      = alert.status === "New";
                const isReading  = alert._isReading === true;
                return (
                  <tr key={alert.alert_id} style={{
                    background: i % 2 === 0 ? cfg.bg : "transparent",
                    borderLeft: `3px solid ${!isReading && isNew ? cfg.border : isReading ? "#4ac764" : "transparent"}`,
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    opacity: isReading ? 0.85 : 1,
                  }}>
                    <td style={{ padding: "9px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <span style={{ fontFamily: "monospace", fontWeight: 700, background: "rgba(255,255,255,0.07)", padding: "2px 8px", borderRadius: 6, color: "#ccc", fontSize: 11 }}>
                          {sensorLabel(alert.sensor_id) ?? "—"}
                        </span>
                        {isReading && (
                          <span style={{ fontSize: 9, color: "#4ac764", background: "rgba(74,199,100,0.10)", border: "1px solid rgba(74,199,100,0.25)", borderRadius: 4, padding: "1px 5px" }}>
                            reading
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: "9px 14px", color: cfg.text, fontWeight: 600 }}>
                      {getAlertLabel(alert.alert_type, alert.sensor_id, val?.value ?? null)}
                    </td>
                    <td style={{ padding: "9px 14px", fontFamily: "monospace", fontWeight: 700, color: sev === "CRITICAL" ? "#f87171" : sev === "WARNING" ? "#fbbf24" : "#4ade80" }}>
                      {val?.value != null ? `${Number(val.value).toFixed(2)} ${val.unit ?? ""}` : "—"}
                    </td>
                    <td style={{ padding: "9px 14px" }}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "3px 10px", borderRadius: 20,
                        background: cfg.badge.bg, color: cfg.badge.color,
                        fontWeight: 700, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em",
                      }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
                        {sev}
                      </span>
                    </td>
                    <td style={{ padding: "9px 14px", color: "#555", whiteSpace: "nowrap", fontSize: 11 }}>
                      {formatTime(alert.timestamp)}
                    </td>


                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}