import { useState } from "react";
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxp6dVyVhAd4NgAjUxnxO7rWGqdcTN-S-EKHFhQSD7g53ghkwRo30wn0qxANIv7116y6Q/exec"; // Replace this after setup
const DISTRICTS = [
  "Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha",
  "Kottayam", "Idukki", "Ernakulam", "Thrissur", "Palakkad",
  "Malappuram", "Kozhikode", "Wayanad", "Kannur", "Kasaragod"
];
const DISTRICT_SEATS = {
  Thiruvananthapuram: 14, Kollam: 11, Pathanamthitta: 5, Alappuzha: 11,
  Kottayam: 9, Idukki: 5, Ernakulam: 14, Thrissur: 13, Palakkad: 12,
  Malappuram: 13, Kozhikode: 13, Wayanad: 4, Kannur: 11, Kasaragod: 5
};
const FRONTS = ["LDF", "UDF", "NDA"];
const FRONT_COLORS = { LDF: "#e53e3e", UDF: "#3182ce", NDA: "#d97706" };
const FRONT_FULL = { LDF: "Left Democratic Front", UDF: "United Democratic Front", NDA: "National Democratic Alliance" };
const TOTAL_SEATS = 140;
function RangeInput({ value, onChange, max = 140, label, color }) {
  const [min, max_val] = value;
  return (
    <div style={{ marginBottom: "0.75rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
        <span style={{ fontSize: "0.8rem", fontWeight: 600, color, fontFamily: "'Playfair Display', serif", letterSpacing: "0.05em" }}>{label}</span>
        <span style={{
          background: color, color: "#fff", borderRadius: "20px",
          padding: "2px 12px", fontSize: "0.75rem", fontWeight: 700, fontFamily: "monospace"
        }}>{min} – {max_val}</span>
      </div>
      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: "0.65rem", color: "#888", display: "block", marginBottom: "2px" }}>MIN</label>
          <input type="range" min={0} max={max} value={min}
            onChange={e => { const v = Math.min(+e.target.value, max_val); onChange([v, max_val]); }}
            style={{ width: "100%", accentColor: color }} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: "0.65rem", color: "#888", display: "block", marginBottom: "2px" }}>MAX</label>
          <input type="range" min={0} max={max} value={max_val}
            onChange={e => { const v = Math.max(+e.target.value, min); onChange([min, v]); }}
            style={{ width: "100%", accentColor: color }} />
        </div>
      </div>
    </div>
  );
}
function SeatDonut({ ldf, udf, nda }) {
  const total = TOTAL_SEATS;
  const ldfMid = Math.round((ldf[0] + ldf[1]) / 2);
  const udfMid = Math.round((udf[0] + udf[1]) / 2);
  const ndaMid = Math.round((nda[0] + nda[1]) / 2);
  const used = ldfMid + udfMid + ndaMid;
  const other = Math.max(0, total - used);
  const segments = [
    { label: "LDF", val: ldfMid, color: "#e53e3e" },
    { label: "UDF", val: udfMid, color: "#3182ce" },
    { label: "NDA", val: ndaMid, color: "#d97706" },
    { label: "Others", val: other, color: "#718096" },
  ];
  let cumulative = 0;
  const radius = 60, cx = 80, cy = 80, strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", justifyContent: "center", padding: "1rem 0" }}>
      <svg width={160} height={160} viewBox="0 0 160 160">
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#1a1a2e" strokeWidth={strokeWidth} />
        {segments.map(seg => {
          const pct = seg.val / total;
          const dashArray = `${pct * circumference} ${circumference}`;
          const rotation = -90 + (cumulative / total) * 360;
          cumulative += seg.val;
          return (
            <circle key={seg.label} cx={cx} cy={cy} r={radius} fill="none"
              stroke={seg.color} strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeDashoffset={0}
              transform={`rotate(${rotation} ${cx} ${cy})`}
              style={{ transition: "all 0.4s ease" }}
            />
          );
        })}
        <text x={cx} y={cy - 8} textAnchor="middle" fill="#fff" fontSize="22" fontWeight="800" fontFamily="monospace">{ldfMid + udfMid + ndaMid}</text>
        <text x={cx} y={cy + 10} textAnchor="middle" fill="#888" fontSize="9" fontFamily="sans-serif">of {total}</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
        {segments.filter(s => s.val > 0).map(s => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: s.color }} />
            <span style={{ fontSize: "0.75rem", color: "#ccc", fontFamily: "monospace" }}>{s.label}: <b style={{ color: "#fff" }}>{s.val}</b></span>
          </div>
        ))}
      </div>
    </div>
  );
}
export default function App() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [overall, setOverall] = useState({ LDF: [60, 70], UDF: [50, 60], NDA: [5, 12] });
  const [districts, setDistricts] = useState(
    Object.fromEntries(DISTRICTS.map(d => [d, { LDF: [0, DISTRICT_SEATS[d]], UDF: [0, DISTRICT_SEATS[d]], NDA: [0, 2] }]))
  );
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const updateDistrict = (dist, front, val) => {
    setDistricts(prev => ({ ...prev, [dist]: { ...prev[dist], [front]: val } }));
  };
  const handleSubmit = async () => {
    if (!name.trim()) { setError("Please enter your name."); return; }
    setError("");
    setLoading(true);
    const payload = {
      name, phone,
      overall_LDF: overall.LDF.join("-"),
      overall_UDF: overall.UDF.join("-"),
      overall_NDA: overall.NDA.join("-"),
      ...Object.fromEntries(
        DISTRICTS.flatMap(d => FRONTS.map(f => [`${d}_${f}`, districts[d][f].join("-")]))
      ),
      timestamp: new Date().toISOString()
    };
    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      setSubmitted(true);
    } catch (e) {
      setError("Submission failed. Please try again.");
    }
    setLoading(false);
  };
  const styles = {
    app: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a0f1e 0%, #0d1b2a 50%, #091a0f 100%)",
      fontFamily: "'Inter', sans-serif",
      color: "#e2e8f0",
      padding: "1.5rem 1rem",
    },
    card: {
      maxWidth: 520,
      margin: "0 auto",
      background: "rgba(255,255,255,0.04)",
      borderRadius: "20px",
      border: "1px solid rgba(255,255,255,0.08)",
      overflow: "hidden",
      boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
      backdropFilter: "blur(20px)",
    },
    header: {
      background: "linear-gradient(135deg, #0a4d0a 0%, #1a6b1a 50%, #0d3b0d 100%)",
      padding: "2rem 1.5rem 1.5rem",
      textAlign: "center",
      borderBottom: "2px solid rgba(255,215,0,0.3)",
      position: "relative",
    },
    badge: {
      display: "inline-block",
      background: "rgba(255,215,0,0.15)",
      border: "1px solid rgba(255,215,0,0.4)",
      color: "#ffd700",
      fontSize: "0.65rem",
      letterSpacing: "0.15em",
      fontWeight: 700,
      padding: "4px 14px",
      borderRadius: "20px",
      marginBottom: "0.75rem",
      fontFamily: "'Playfair Display', serif",
    },
    title: {
      fontFamily: "'Playfair Display', serif",
      fontSize: "1.7rem",
      fontWeight: 900,
      color: "#fff",
      lineHeight: 1.2,
      marginBottom: "0.4rem",
    },
    subtitle: {
      color: "rgba(255,255,255,0.55)",
      fontSize: "0.8rem",
      letterSpacing: "0.05em",
    },
    body: { padding: "1.5rem" },
    input: {
      width: "100%",
      background: "rgba(255,255,255,0.06)",
      border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: "10px",
      padding: "0.7rem 1rem",
      color: "#fff",
      fontSize: "0.9rem",
      outline: "none",
      boxSizing: "border-box",
      marginBottom: "0.75rem",
      fontFamily: "inherit",
    },
    label: {
      display: "block",
      fontSize: "0.75rem",
      color: "#94a3b8",
      marginBottom: "0.3rem",
      fontWeight: 600,
      letterSpacing: "0.05em",
      textTransform: "uppercase",
    },
    sectionTitle: {
      fontFamily: "'Playfair Display', serif",
      fontSize: "1.1rem",
      fontWeight: 700,
      color: "#ffd700",
      borderBottom: "1px solid rgba(255,215,0,0.2)",
      paddingBottom: "0.5rem",
      marginBottom: "1rem",
    },
    btn: {
      width: "100%",
      padding: "0.85rem",
      borderRadius: "12px",
      border: "none",
      fontSize: "0.9rem",
      fontWeight: 700,
      cursor: "pointer",
      fontFamily: "'Playfair Display', serif",
      letterSpacing: "0.05em",
      transition: "all 0.2s",
    },
    districtCard: {
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: "12px",
      padding: "1rem",
      marginBottom: "0.75rem",
    },
    districtTitle: {
      fontSize: "0.85rem",
      fontWeight: 700,
      color: "#fff",
      marginBottom: "0.75rem",
      display: "flex",
      justifyContent: "space-between",
    },
    stepIndicator: {
      display: "flex",
      justifyContent: "center",
      gap: "0.5rem",
      padding: "1rem 0 0",
    }
  };
  if (submitted) {
    return (
      <div style={styles.app}>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet" />
        <div style={styles.card}>
          <div style={{ ...styles.header, padding: "3rem 1.5rem" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>
            <div style={styles.title}>Prediction Recorded!</div>
</div>
            <p style={{ color: "rgba(255,255,255,0.6)", marginTop: "0.75rem", fontSize: "0.9rem" }}>
              Thank you, <strong style={{ color: "#ffd700" }}>{name}</strong>!<br />
              Your Kerala election prediction has been saved.
            </p>
          </div>
          <div style={{ ...styles.body, textAlign: "center" }}>
            <p style={{ color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.6 }}>
              Results will be compared after the official election outcome.<br />
              <span style={{ color: "#ffd700" }}>{"Kerala Elections 2026"}</span>
            </p>
            <button style={{ ...styles.btn, background: "linear-gradient(135deg, #1a6b1a, #2d8f2d)", color: "#fff", marginTop: "1.5rem" }}
              onClick={() => { setSubmitted(false); setStep(0); setName(""); setPhone(""); }}>
              Submit Another Prediction
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div style={styles.app}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet" />
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.badge}>KERALA 2026 • PREDICTION POLL</div>
          <div style={styles.title}>Kerala Assembly<br />Election Forecast</div>
          <p style={styles.subtitle}>140 seats • Your prediction matters</p>
          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", marginTop: "1rem" }}>
            {FRONTS.map(f => (
              <div key={f} style={{ textAlign: "center" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: FRONT_COLORS[f], margin: "0 auto 3px" }} />
                <span style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.5)", fontWeight: 700 }}>{f}</span>
              </div>
            ))}
          </div>
        </div>
        {/* Step Indicators */}
        <div style={styles.stepIndicator}>
          {["Info", "Overall", "Districts"].map((s, i) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: "0.3rem", cursor: i <= step ? "pointer" : "default" }}
              onClick={() => { if (i <= step) setStep(i); }}>
              <div style={{
                width: 26, height: 26, borderRadius: "50%",
                background: i === step ? "#ffd700" : i < step ? "#2d8f2d" : "rgba(255,255,255,0.1)",
                color: i === step ? "#000" : i < step ? "#fff" : "#555",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.7rem", fontWeight: 800, transition: "all 0.3s"
              }}>{i < step ? "✓" : i + 1}</div>
              <span style={{ fontSize: "0.7rem", color: i === step ? "#ffd700" : "#555", fontWeight: 600 }}>{s}</span>
              {i < 2 && <span style={{ color: "#333", fontSize: "0.7rem" }}>›</span>}
            </div>
          ))}
        </div>
        <div style={styles.body}>
          {/* STEP 0: Personal Info */}
          {step === 0 && (
            <div>
              <div style={styles.sectionTitle}>Your Details</div>
              <label style={styles.label}>Name *</label>
              <input style={styles.input} placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
              <label style={styles.label}>Phone / Instagram (optional)</label>
→
              <input style={styles.input} placeholder="For result update (optional)" value={phone} onChange={e => setPhone(e.target.value)} />
              {error && <p style={{ color: "#fc8181", fontSize: "0.8rem", marginBottom: "0.75rem" }}>{error}</p>}
              <button style={{ ...styles.btn, background: "linear-gradient(135deg, #ffd700, #f6ad55)", color: "#000" }}
                onClick={() => { if (!name.trim()) { setError("Please enter your name."); return; } setError(""); setStep(1); }}>
                Next 
              </button>
            </div>
          )}
          {/* STEP 1: Overall Prediction */}
          {step === 1 && (
            <div>
              <div style={styles.sectionTitle}>Overall Seat Prediction</div>
              <p style={{ color: "#94a3b8", fontSize: "0.78rem", marginBottom: "1rem" }}>
                Drag sliders to set your predicted seat range for each front out of 140 seats.
              </p>
              <SeatDonut ldf={overall.LDF} udf={overall.UDF} nda={overall.NDA} />
              {FRONTS.map(f => (
                <RangeInput key={f}
                  label={`${f} — ${FRONT_FULL[f]}`}
                  value={overall[f]}
                  color={FRONT_COLORS[f]}
                  max={140}
                  onChange={v => setOverall(prev => ({ ...prev, [f]: v }))}
                />
              ))}
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
				<button style={{ ...styles.btn, background: "rgba(255,255,255,0.07)", color: "#ccc", flex: 1 }} onClick={() => setStep(0)}>Back</button>
				<button style={{ ...styles.btn, background: "linear-gradient(135deg, #ffd700, #f6ad55)", color: "#000", flex: 2 }} onClick={() => setStep(2)}>Next</button>
				</div>
            </div>
          )}
          {/* STEP 2: District Predictions */}
          {step === 2 && (
            <div>
              <div style={styles.sectionTitle}>District-wise Prediction</div>
              <p style={{ color: "#94a3b8", fontSize: "0.78rem", marginBottom: "1rem" }}>
                Set seat ranges per front for each of the 14 districts.
              </p>
              <div style={{ maxHeight: "420px", overflowY: "auto", paddingRight: "4px" }}>
                {DISTRICTS.map(dist => (
                  <div key={dist} style={styles.districtCard}>
                    <div style={styles.districtTitle}>
                      <span> {dist}</span>
                      <span style={{ color: "#94a3b8", fontSize: "0.72rem" }}>{DISTRICT_SEATS[dist]} seats</span>
                    </div>
                    {FRONTS.map(f => (
                      <RangeInput key={f}
                        label={f}
                        value={districts[dist][f]}
                        color={FRONT_COLORS[f]}
                        max={DISTRICT_SEATS[dist]}
                        onChange={v => updateDistrict(dist, f, v)}
                      />
                    ))}
                  </div>
                ))}
              </div>
              {error && <p style={{ color: "#fc8181", fontSize: "0.8rem", margin: "0.75rem 0" }}>{error}</p>}
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
				<button style={{ ...styles.btn, background: "rgba(255,255,255,0.07)", color: "#ccc", flex: 1 }} onClick={() => setStep(1)}>Back</button>
				<button style={{ ...styles.btn, background: loading ? "#333" : "linear-gradient(135deg, #e53e3e, #c53030)", color: "#fff", flex: 2 }} onClick={handleSubmit} disabled={loading}>{loading ? "Submitting..." : "Submit Prediction"}</button>
			  </div>
            </div>
          )}
        </div>
      </div>
      <p style={{ textAlign: "center", color: "#334155", fontSize: "0.7rem", marginTop: "1.5rem" }}>
        Kerala Assembly Elections 2026 • Predictions only
      </p>
    </div>
  );
}