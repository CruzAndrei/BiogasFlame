import Header from "../components/header";
import Footer from "../components/footer";
import Card   from "../components/Card";
import C      from "../theme/palette";

const filters = [
  {
    icon: "💧",
    name: "Water Filter",
    frequency: "Every 3–7 days",
    color: "#3b82f6",
    bg: "#eff6ff",
    border: "#bfdbfe",
    signs: [
      "Water appears discolored or murky",
      "Reduced gas output noticed",
      "Foul smell from the scrubber",
    ],
    steps: [
      "Turn off the biogas flow valve before starting.",
      "Remove the water filter container carefully.",
      "Dispose of used water and rinse the container.",
      "Refill with clean fresh water to the marked level.",
      "Reattach the container and tighten all fittings.",
      "Perform a bubble leak test before resuming operation.",
    ],
  },
  {
    icon: "🔵",
    name: "Silica Gel",
    frequency: "Every 3–4 weeks",
    color: "#8b5cf6",
    bg: "#f5f3ff",
    border: "#ddd6fe",
    signs: [
      "Silica gel beads turn pink or white",
      "Moisture detected in gas output line",
      "Color indicator shows saturation",
    ],
    steps: [
      "Turn off the biogas flow valve before starting.",
      "Open the silica gel chamber carefully.",
      "Remove and dispose of saturated silica gel.",
      "Refill with fresh dry silica gel beads.",
      "Seal the chamber tightly.",
      "Perform a bubble leak test before resuming operation.",
    ],
  },
  {
    icon: "🔩",
    name: "Steel Wool",
    frequency: "Every 2 months",
    color: "#6b7280",
    bg: "#f9fafb",
    border: "#e5e7eb",
    signs: [
      "Visible rust, clogs, or excessive buildup",
      "Reduced gas flow through the scrubber",
      "Steel wool appears compressed or deteriorated",
    ],
    steps: [
      "Turn off the biogas flow valve before starting.",
      "Carefully remove the steel wool from the chamber.",
      "Inspect the chamber for corrosion or damage.",
      "Insert fresh steel wool and pack it evenly.",
      "Seal all connections tightly.",
      "Perform a bubble leak test before resuming operation.",
    ],
  },
];

export default function Maintenance() {
  return (
    <div style={{ background: C.cream, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header
        title="🔧 Maintenance"
        subtitle="Scrubber filter replacement guide"
        bg={C.brown}
      />

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "1.5rem 1rem", flex: 1, width: "100%", boxSizing: "border-box" }}>

        {/* ── Intro ── */}
        <Card style={{ marginBottom: "1.5rem" }}>
          <h2 style={{ color: C.greenD, fontFamily: "'Georgia', serif", margin: "0 0 0.75rem", fontSize: 18 }}>
            🧪 Scrubber Maintenance Guide
          </h2>
          <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.85, margin: 0 }}>
            Regular maintenance of the biogas scrubber ensures clean, efficient gas output.
            The scrubber uses three filter media that must be replaced on schedule.
            <strong> Always perform a bubble leak test after every filter replacement</strong> before resuming system operation.
          </p>
        </Card>

        {/* ── Schedule Summary ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
          {filters.map(f => (
            <div key={f.name} style={{
              background: f.bg, border: `1px solid ${f.border}`,
              borderRadius: 12, padding: "1rem",
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <span style={{ fontSize: 28 }}>{f.icon}</span>
              <div>
                <div style={{ fontWeight: 700, color: C.text, fontSize: 14 }}>{f.name}</div>
                <div style={{ color: f.color, fontSize: 12, fontWeight: 600, marginTop: 2 }}>Replace: {f.frequency}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Filter Cards ── */}
        {filters.map((f, i) => (
          <Card key={f.name} style={{ marginBottom: "1.25rem" }}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "1rem", flexWrap: "wrap" }}>
              <span style={{ fontSize: 32 }}>{f.icon}</span>
              <div>
                <h3 style={{ color: C.greenD, fontFamily: "'Georgia', serif", margin: 0, fontSize: 17 }}>{f.name}</h3>
                <span style={{
                  display: "inline-block", marginTop: 4,
                  background: f.bg, color: f.color,
                  border: `1px solid ${f.border}`,
                  borderRadius: 20, padding: "2px 12px",
                  fontSize: 12, fontWeight: 700,
                }}>
                  🔁 Replace {f.frequency}
                </span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
              {/* Signs to replace */}
              <div>
                <div style={{ color: C.text, fontWeight: 700, fontSize: 13, marginBottom: 8 }}>⚠️ Signs it needs replacement:</div>
                {f.signs.map(s => (
                  <div key={s} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                    <span style={{ color: "#dc2626", flexShrink: 0, fontSize: 13 }}>•</span>
                    <span style={{ color: C.muted, fontSize: 13, lineHeight: 1.6 }}>{s}</span>
                  </div>
                ))}
              </div>

              {/* Steps */}
              <div>
                <div style={{ color: C.text, fontWeight: 700, fontSize: 13, marginBottom: 8 }}>📋 Replacement steps:</div>
                {f.steps.map((s, idx) => (
                  <div key={s} style={{ display: "flex", gap: 8, marginBottom: 6, alignItems: "flex-start" }}>
                    <span style={{
                      width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                      background: idx === f.steps.length - 1 ? "#16a34a" : f.color,
                      color: "#fff", display: "flex", alignItems: "center",
                      justifyContent: "center", fontSize: 10, fontWeight: 700,
                    }}>{idx + 1}</span>
                    <span style={{ color: C.muted, fontSize: 13, lineHeight: 1.6 }}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ))}

        {/* ── Bubble Leak Test Important Note ── */}
        <div style={{
          background: "#fef2f2", border: "2px solid #fca5a5",
          borderRadius: 12, padding: "1.25rem 1.5rem",
          marginBottom: "1.5rem",
        }}>
          <h3 style={{ color: "#dc2626", fontFamily: "'Georgia', serif", margin: "0 0 0.75rem", fontSize: 16 }}>
            🧼 IMPORTANT: Bubble Leak Test Required
          </h3>
          <p style={{ color: "#7f1d1d", fontSize: 14, lineHeight: 1.85, margin: "0 0 0.75rem" }}>
            <strong>After every filter replacement</strong>, you MUST perform a bubble leak test before operating the system.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {[
              "Prepare a soapy water solution (dish soap + water).",
              "Apply soapy water to ALL fittings, joints, and connections on the scrubber.",
              "Slowly open the biogas flow valve.",
              "Watch carefully for bubbles forming at any connection point.",
              "If bubbles appear → STOP, close the valve, tighten or reseal the connection.",
              "Repeat the test until NO bubbles appear at any point.",
              "Only then is the system safe to operate.",
            ].map((step, i) => (
              <div key={step} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{
                  width: 22, height: 22, borderRadius: "50%", flexShrink: 0,
                  background: i === 6 ? "#16a34a" : "#dc2626",
                  color: "#fff", display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: 11, fontWeight: 700,
                }}>{i + 1}</span>
                <span style={{ color: "#7f1d1d", fontSize: 13, lineHeight: 1.7 }}>{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Safety Reminder ── */}
        <div style={{
          background: C.greenD, color: "#fff",
          borderRadius: 12, padding: "1.25rem 1.5rem",
        }}>
          <h3 style={{ fontFamily: "'Georgia', serif", margin: "0 0 0.5rem", fontSize: 15 }}>
            💡 General Safety Reminders
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {[
              "Always turn off the biogas flow valve before performing any maintenance.",
              "Never work near open flames during filter replacement.",
              "Wear gloves when handling used filters.",
              "Dispose of used filter materials properly.",
              "Record the date of every filter replacement for tracking purposes.",
            ].map(tip => (
              <div key={tip} style={{ display: "flex", gap: 8, fontSize: 13, opacity: 0.92 }}>
                <span style={{ flexShrink: 0 }}>✓</span>
                <span style={{ lineHeight: 1.7 }}>{tip}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      <Footer />
    </div>
  );
}