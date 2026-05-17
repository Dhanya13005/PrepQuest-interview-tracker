import { useState, useEffect, useRef } from "react";

const SUBJECTS = [
  { id: "dbms", name: "DBMS / SQL", color: "#6366f1", bg: "#eef2ff", icon: "🗄️", emoji: "📊" },
  { id: "java", name: "Java", color: "#f59e0b", bg: "#fffbeb", icon: "☕", emoji: "⚙️" },
  { id: "oop", name: "OOP", color: "#10b981", bg: "#ecfdf5", icon: "🧩", emoji: "🔷" },
  { id: "os", name: "Operating Systems", color: "#3b82f6", bg: "#eff6ff", icon: "💻", emoji: "🖥️" },
  { id: "cs", name: "Computer Systems", color: "#8b5cf6", bg: "#f5f3ff", icon: "⚡", emoji: "🔌" },
  { id: "verbal", name: "Verbal", color: "#ec4899", bg: "#fdf2f8", icon: "📝", emoji: "🗣️" },
  { id: "aptitude", name: "Aptitude", color: "#ef4444", bg: "#fff1f2", icon: "🧠", emoji: "🎯" },
];

const ANIME_QUOTES = [
  { quote: "Hard work is worthless for those that don't believe in themselves.", anime: "Naruto", char: "Rock Lee" },
  { quote: "Push through the pain. Giving up hurts more.", anime: "Attack on Titan", char: "Levi Ackerman" },
  { quote: "If you don't take risks, you can't create a future.", anime: "One Piece", char: "Monkey D. Luffy" },
  { quote: "A dropout will beat a genius through hard work.", anime: "Naruto", char: "Rock Lee" },
  { quote: "The only time a lawyer can cry is when it's all over.", anime: "Ace Attorney", char: "Phoenix Wright" },
  { quote: "Knowing you're inferior is one step toward being superior.", anime: "Haikyuu!!", char: "Kiyoko Shimizu" },
  { quote: "If you keep on believing, the dream that you wish will come true.", anime: "Fullmetal Alchemist", char: "Edward Elric" },
];

const STORAGE_KEY = "interview_prep_data_v2";

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

function saveData(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

function initData() {
  const saved = loadData();
  if (saved) return saved;
  return {
    logs: {},        // { "YYYY-MM-DD": { dbms: 0.5, java: 1, ... } }
    targets: {},     // { dbms: 2, java: 1.5, ... }
    notes: {},       // { "YYYY-MM-DD": "..." }
  };
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function getDayKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

export default function App() {
  const [data, setData] = useState(initData);
  const [page, setPage] = useState("dashboard");
  const [activeSubject, setActiveSubject] = useState(null);
  const [calMonth, setCalMonth] = useState(0);
  const [quoteIdx] = useState(() => Math.floor(Math.random() * ANIME_QUOTES.length));
  const [inputHours, setInputHours] = useState({});
  const [saved, setSaved] = useState(false);
  const [targetInput, setTargetInput] = useState({});
  const [newTopic, setNewTopic] = useState({ title: "", desc: "" });
  const [topicSaved, setTopicSaved] = useState(false);

  useEffect(() => { saveData(data); }, [data]);

  const todayKey = today();
  const todayLogs = data.logs[todayKey] || {};

  const totalHoursToday = Object.values(todayLogs).reduce((a, b) => a + b, 0);

  const streakDays = (() => {
    let count = 0;
    const d = new Date();
    while (true) {
      const key = d.toISOString().slice(0, 10);
      const dayTotal = Object.values(data.logs[key] || {}).reduce((a, b) => a + b, 0);
      if (dayTotal > 0) { count++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return count;
  })();

  const totalDaysPracticed = Object.keys(data.logs).filter(
    k => Object.values(data.logs[k]).reduce((a, b) => a + b, 0) > 0
  ).length;

  function logHours() {
    const updated = { ...data };
    const existing = updated.logs[todayKey] || {};
    Object.entries(inputHours).forEach(([sid, val]) => {
      const n = parseFloat(val);
      if (!isNaN(n) && n >= 0) existing[sid] = (existing[sid] || 0) + n;
    });
    updated.logs = { ...updated.logs, [todayKey]: existing };
    setData(updated);
    setInputHours({});
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function setTarget(sid, val) {
    const n = parseFloat(val);
    if (!isNaN(n) && n > 0) {
      setData(d => ({ ...d, targets: { ...d.targets, [sid]: n } }));
    }
  }

  function addTopic(sid) {
    if (!newTopic.title.trim()) return;
    const entry = { id: Date.now(), title: newTopic.title.trim(), desc: newTopic.desc.trim(), date: todayKey };
    setData(d => ({
      ...d,
      topics: { ...d.topics, [sid]: [...(d.topics?.[sid] || []), entry] }
    }));
    setNewTopic({ title: "", desc: "" });
    setTopicSaved(true);
    setTimeout(() => setTopicSaved(false), 2000);
  }

  function deleteTopic(sid, id) {
    setData(d => ({
      ...d,
      topics: { ...d.topics, [sid]: (d.topics?.[sid] || []).filter(t => t.id !== id) }
    }));
  }

  const quote = ANIME_QUOTES[quoteIdx];

  // Calendar helpers
  const calYear = 2026;
  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  function hasActivity(year, month, day) {
    const key = getDayKey(year, month, day);
    return Object.values(data.logs[key] || {}).reduce((a, b) => a + b, 0) > 0;
  }

  function getHoursForDay(year, month, day) {
    const key = getDayKey(year, month, day);
    return Object.values(data.logs[key] || {}).reduce((a, b) => a + b, 0);
  }

  // Subject stats
  function subjectStats(sid) {
    const allEntries = Object.entries(data.logs);
    const totalHours = allEntries.reduce((sum, [, day]) => sum + (day[sid] || 0), 0);
    const daysStudied = allEntries.filter(([, day]) => (day[sid] || 0) > 0).length;
    const target = data.targets[sid] || 2;
    const weekHours = (() => {
      let sum = 0;
      for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        sum += (data.logs[key] || {})[sid] || 0;
      }
      return sum;
    })();
    return { totalHours, daysStudied, target, weekHours };
  }

  // Streak calculation for calendar
  function getStreakAt(year, month, day) {
    const key = getDayKey(year, month, day);
    const has = hasActivity(year, month, day);
    if (!has) return false;
    const prev = new Date(year, month, day - 1);
    const prevKey = prev.toISOString().slice(0, 10);
    const prevHas = Object.values(data.logs[prevKey] || {}).reduce((a, b) => a + b, 0) > 0;
    return prevHas;
  }

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)", fontFamily: "'Segoe UI', system-ui, sans-serif", color: "#fff" }}>
      {/* Header */}
      <header style={{ background: "rgba(255,255,255,0.05)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "1rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 24 }}>⚔️</span>
          <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-0.3px", background: "linear-gradient(90deg, #a78bfa, #60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>PrepQuest</span>
        </div>
        <nav style={{ display: "flex", gap: 8 }}>
          {[
            { id: "dashboard", label: "🏠 Home" },
            { id: "calendar", label: "📅 Calendar" },
            { id: "progress", label: "📈 Progress" },
            { id: "subjects", label: "📚 Subjects" },
          ].map(({ id, label }) => (
            <button key={id} onClick={() => { setPage(id); setActiveSubject(null); }}
              style={{ padding: "6px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500, transition: "all 0.2s",
                background: page === id ? "linear-gradient(135deg, #7c3aed, #3b82f6)" : "rgba(255,255,255,0.08)",
                color: "#fff" }}>
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main style={{ maxWidth: 900, margin: "0 auto", padding: "2rem 1.5rem" }}>

        {/* DASHBOARD */}
        {page === "dashboard" && (
          <div>
            {/* Anime quote banner */}
            <div style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", borderRadius: 16, padding: "1.5rem 2rem", marginBottom: "2rem", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", right: 20, top: "50%", transform: "translateY(-50%)", fontSize: 80, opacity: 0.08 }}>⛩️</div>
              <p style={{ fontSize: 15, fontStyle: "italic", color: "#c4b5fd", margin: "0 0 8px", lineHeight: 1.6 }}>"{quote.quote}"</p>
              <p style={{ fontSize: 12, color: "#a78bfa", margin: 0 }}>— {quote.char}, <span style={{ opacity: 0.7 }}>{quote.anime}</span></p>
            </div>

            {/* Stats row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px,1fr))", gap: 16, marginBottom: "2rem" }}>
              {[
                { label: "🔥 Current Streak", value: `${streakDays} days`, color: "#f59e0b" },
                { label: "⏱️ Today's Hours", value: `${totalHoursToday.toFixed(1)}h`, color: "#10b981" },
                { label: "📅 Days Practiced", value: totalDaysPracticed, color: "#6366f1" },
                { label: "📚 Subjects", value: SUBJECTS.length, color: "#ec4899" },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 14, padding: "1.2rem", textAlign: "center" }}>
                  <p style={{ margin: "0 0 6px", fontSize: 12, color: "#94a3b8" }}>{label}</p>
                  <p style={{ margin: 0, fontSize: 26, fontWeight: 700, color }}>{value}</p>
                </div>
              ))}
            </div>

            {/* Log hours today */}
            <div style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: "1.5rem", marginBottom: "2rem" }}>
              <h2 style={{ margin: "0 0 1rem", fontSize: 16, fontWeight: 600, color: "#e2e8f0" }}>📝 Log Today's Practice</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))", gap: 12 }}>
                {SUBJECTS.map(s => (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: "10px 14px", border: `1px solid ${s.color}30` }}>
                    <span style={{ fontSize: 18 }}>{s.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: "0 0 4px", fontSize: 12, color: s.color, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</p>
                      <p style={{ margin: 0, fontSize: 11, color: "#64748b" }}>Today: {(todayLogs[s.id] || 0).toFixed(1)}h</p>
                    </div>
                    <input type="number" min="0" max="12" step="0.5" placeholder="0"
                      value={inputHours[s.id] || ""}
                      onChange={e => setInputHours(h => ({ ...h, [s.id]: e.target.value }))}
                      style={{ width: 60, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, color: "#fff", padding: "4px 8px", fontSize: 13, textAlign: "center" }} />
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 12 }}>
                <button onClick={logHours} style={{ padding: "10px 24px", borderRadius: 10, border: "none", background: "linear-gradient(135deg, #7c3aed, #3b82f6)", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
                  Save Hours ✓
                </button>
                {saved && <span style={{ color: "#10b981", fontSize: 13 }}>✅ Saved!</span>}
              </div>
            </div>

            {/* Subject quick nav */}
            <h2 style={{ fontSize: 16, fontWeight: 600, color: "#e2e8f0", marginBottom: "1rem" }}>📚 Jump to Subject</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px,1fr))", gap: 12 }}>
              {SUBJECTS.map(s => {
                const { totalHours, daysStudied, target } = subjectStats(s.id);
                const pct = Math.min(100, (totalHours / Math.max(target * 30, 1)) * 100);
                return (
                  <div key={s.id} onClick={() => { setActiveSubject(s.id); setPage("subjects"); }}
                    style={{ background: "rgba(255,255,255,0.06)", border: `1px solid ${s.color}40`, borderRadius: 14, padding: "1rem", cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" }}
                    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 8px 24px ${s.color}30`; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
                    <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 600, color: s.color }}>{s.name}</p>
                    <p style={{ margin: "0 0 8px", fontSize: 11, color: "#64748b" }}>{totalHours.toFixed(1)}h total · {daysStudied}d</p>
                    <div style={{ height: 4, background: "rgba(255,255,255,0.1)", borderRadius: 4, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: s.color, borderRadius: 4, transition: "width 0.6s ease" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CALENDAR */}
        {page === "calendar" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>📅 2026 Practice Calendar</h1>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button onClick={() => setCalMonth(m => Math.max(0, m - 1))} style={{ width: 32, height: 32, borderRadius: 8, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.06)", color: "#fff", cursor: "pointer", fontSize: 16 }}>‹</button>
                <span style={{ fontSize: 14, fontWeight: 600, minWidth: 120, textAlign: "center" }}>{monthNames[calMonth]} {calYear}</span>
                <button onClick={() => setCalMonth(m => Math.min(11, m + 1))} style={{ width: 32, height: 32, borderRadius: 8, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.06)", color: "#fff", cursor: "pointer", fontSize: 16 }}>›</button>
              </div>
            </div>

            {/* Legend */}
            <div style={{ display: "flex", gap: 16, marginBottom: "1rem", flexWrap: "wrap" }}>
              {[
                { color: "#7c3aed", label: "Streak day 🔥" },
                { color: "#10b981", label: "Practiced" },
                { color: "rgba(255,255,255,0.1)", label: "No practice" },
              ].map(({ color, label }) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#94a3b8" }}>
                  <div style={{ width: 14, height: 14, borderRadius: 4, background: color }} />
                  {label}
                </div>
              ))}
            </div>

            <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: "1.5rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 6, marginBottom: 8 }}>
                {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => (
                  <div key={d} style={{ textAlign: "center", fontSize: 11, color: "#64748b", fontWeight: 600, padding: "4px 0" }}>{d}</div>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 6 }}>
                {Array(getFirstDayOfMonth(calYear, calMonth)).fill(null).map((_, i) => <div key={`e${i}`} />)}
                {Array(getDaysInMonth(calYear, calMonth)).fill(null).map((_, i) => {
                  const day = i + 1;
                  const key = getDayKey(calYear, calMonth, day);
                  const hours = getHoursForDay(calYear, calMonth, day);
                  const isToday = key === todayKey;
                  const streak = getStreakAt(calYear, calMonth, day);
                  const active = hours > 0;
                  return (
                    <div key={day} title={active ? `${hours.toFixed(1)}h practiced` : "No practice"}
                      style={{ aspectRatio: "1", borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "default",
                        background: active ? (streak ? "rgba(124,58,237,0.5)" : "rgba(16,185,129,0.4)") : "rgba(255,255,255,0.05)",
                        border: isToday ? "2px solid #a78bfa" : "1px solid rgba(255,255,255,0.06)",
                        position: "relative" }}>
                      <span style={{ fontSize: 12, fontWeight: isToday ? 700 : 400, color: active ? "#fff" : "#475569" }}>{day}</span>
                      {active && <span style={{ fontSize: 9, color: "rgba(255,255,255,0.7)" }}>{hours.toFixed(1)}h</span>}
                      {streak && <span style={{ position: "absolute", top: 2, right: 4, fontSize: 8 }}>🔥</span>}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Monthly summary */}
            <div style={{ marginTop: "1.5rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 14, padding: "1.2rem" }}>
              <h3 style={{ margin: "0 0 0.8rem", fontSize: 14, fontWeight: 600 }}>Month Summary — {monthNames[calMonth]}</h3>
              <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                {SUBJECTS.map(s => {
                  const monthTotal = Array(getDaysInMonth(calYear, calMonth)).fill(0).reduce((sum, _, i) => {
                    const key = getDayKey(calYear, calMonth, i + 1);
                    return sum + ((data.logs[key] || {})[s.id] || 0);
                  }, 0);
                  return monthTotal > 0 ? (
                    <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 14 }}>{s.icon}</span>
                      <span style={{ fontSize: 12, color: s.color }}>{s.name}:</span>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{monthTotal.toFixed(1)}h</span>
                    </div>
                  ) : null;
                })}
                {SUBJECTS.every(s => Array(getDaysInMonth(calYear, calMonth)).fill(0).reduce((sum, _, i) => sum + ((data.logs[getDayKey(calYear, calMonth, i+1)] || {})[s.id] || 0), 0) === 0) &&
                  <p style={{ margin: 0, fontSize: 13, color: "#475569" }}>No data logged for this month yet.</p>}
              </div>
            </div>
          </div>
        )}

        {/* PROGRESS */}
        {page === "progress" && (
          <div>
            <h1 style={{ margin: "0 0 1.5rem", fontSize: 22, fontWeight: 700 }}>📈 Daily Progress</h1>

            {/* Weekly bar chart */}
            <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: "1.5rem", marginBottom: "1.5rem" }}>
              <h2 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 600 }}>Last 7 Days — Hours per Subject</h2>
              <div style={{ overflowX: "auto" }}>
                <div style={{ display: "flex", gap: 12, minWidth: 500 }}>
                  {Array(7).fill(null).map((_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() - (6 - i));
                    const key = d.toISOString().slice(0, 10);
                    const dayData = data.logs[key] || {};
                    const total = Object.values(dayData).reduce((a, b) => a + b, 0);
                    const label = d.toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" });
                    return (
                      <div key={key} style={{ flex: 1, textAlign: "center" }}>
                        <div style={{ display: "flex", flexDirection: "column-reverse", gap: 2, height: 120, justifyContent: "flex-start", alignItems: "center" }}>
                          {SUBJECTS.map(s => {
                            const h = dayData[s.id] || 0;
                            if (h === 0) return null;
                            const pct = Math.max(4, (h / Math.max(total, 0.1)) * 100);
                            return (
                              <div key={s.id} title={`${s.name}: ${h}h`} style={{ width: "100%", height: `${pct}%`, background: s.color, borderRadius: 4, transition: "height 0.6s" }} />
                            );
                          })}
                          {total === 0 && <div style={{ width: "100%", height: 4, background: "rgba(255,255,255,0.1)", borderRadius: 4, marginTop: "auto" }} />}
                        </div>
                        <p style={{ margin: "6px 0 2px", fontSize: 10, color: "#64748b" }}>{label.split(",")[0]}</p>
                        <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: total > 0 ? "#10b981" : "#475569" }}>{total > 0 ? `${total.toFixed(1)}h` : "–"}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
              {/* Legend */}
              <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
                {SUBJECTS.map(s => (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11 }}>
                    <div style={{ width: 10, height: 10, background: s.color, borderRadius: 2 }} />
                    <span style={{ color: "#94a3b8" }}>{s.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Subject progress bars */}
            <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: "1.5rem" }}>
              <h2 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 600 }}>Overall Progress by Subject</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {SUBJECTS.map(s => {
                  const { totalHours, daysStudied, target, weekHours } = subjectStats(s.id);
                  const targetTotal = target * 30;
                  const pct = Math.min(100, (totalHours / targetTotal) * 100);
                  return (
                    <div key={s.id}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontSize: 18 }}>{s.icon}</span>
                          <span style={{ fontSize: 13, fontWeight: 600, color: s.color }}>{s.name}</span>
                        </div>
                        <div style={{ display: "flex", gap: 16, fontSize: 11, color: "#64748b" }}>
                          <span>{totalHours.toFixed(1)}h total</span>
                          <span>{weekHours.toFixed(1)}h this week</span>
                          <span>{daysStudied} days</span>
                          <span style={{ color: "#94a3b8" }}>{pct.toFixed(0)}%</span>
                        </div>
                      </div>
                      <div style={{ height: 8, background: "rgba(255,255,255,0.08)", borderRadius: 6, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${s.color}99, ${s.color})`, borderRadius: 6, transition: "width 0.8s ease" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Set daily targets */}
            <div style={{ marginTop: "1.5rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: "1.5rem" }}>
              <h2 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 600 }}>⚙️ Daily Hour Targets</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))", gap: 12 }}>
                {SUBJECTS.map(s => (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 16 }}>{s.icon}</span>
                    <span style={{ fontSize: 12, color: s.color, flex: 1 }}>{s.name}</span>
                    <input type="number" min="0.5" max="12" step="0.5"
                      defaultValue={data.targets[s.id] || 2}
                      onBlur={e => setTarget(s.id, e.target.value)}
                      style={{ width: 60, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, color: "#fff", padding: "4px 8px", fontSize: 13, textAlign: "center" }} />
                    <span style={{ fontSize: 11, color: "#64748b" }}>h/day</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SUBJECTS */}
        {page === "subjects" && !activeSubject && (
          <div>
            <h1 style={{ margin: "0 0 1.5rem", fontSize: 22, fontWeight: 700 }}>📚 All Subjects</h1>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px,1fr))", gap: 20 }}>
              {SUBJECTS.map(s => {
                const { totalHours, daysStudied, weekHours } = subjectStats(s.id);
                const todayH = (todayLogs[s.id] || 0);
                return (
                  <div key={s.id} onClick={() => setActiveSubject(s.id)}
                    style={{ background: "rgba(255,255,255,0.06)", border: `1px solid ${s.color}30`, borderRadius: 18, padding: "1.5rem", cursor: "pointer", transition: "all 0.2s" }}
                    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 12px 32px ${s.color}25`; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "1rem" }}>
                      <div style={{ width: 48, height: 48, borderRadius: 14, background: `${s.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{s.icon}</div>
                      <div>
                        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: s.color }}>{s.name}</h2>
                        <p style={{ margin: 0, fontSize: 11, color: "#64748b" }}>{daysStudied} sessions completed</p>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: "1rem" }}>
                      {[
                        { label: "Total", value: `${totalHours.toFixed(1)}h` },
                        { label: "This week", value: `${weekHours.toFixed(1)}h` },
                        { label: "Today", value: `${todayH.toFixed(1)}h` },
                      ].map(({ label, value }) => (
                        <div key={label} style={{ background: "rgba(255,255,255,0.05)", borderRadius: 8, padding: "8px", textAlign: "center" }}>
                          <p style={{ margin: "0 0 2px", fontSize: 10, color: "#64748b" }}>{label}</p>
                          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: s.color }}>{value}</p>
                        </div>
                      ))}
                    </div>
                    <div style={{ height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 6 }}>
                      <div style={{ height: "100%", width: `${Math.min(100, (weekHours / Math.max(data.targets[s.id] || 2, 0.1) / 7 * 100))}%`, background: s.color, borderRadius: 6 }} />
                    </div>
                    <p style={{ margin: "6px 0 0", fontSize: 10, color: "#475569", textAlign: "right" }}>Weekly target progress</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SUBJECT DETAIL */}
        {page === "subjects" && activeSubject && (() => {
          const s = SUBJECTS.find(x => x.id === activeSubject);
          const { totalHours, daysStudied, weekHours, target } = subjectStats(activeSubject);

          const last14 = Array(14).fill(null).map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (13 - i));
            const key = d.toISOString().slice(0, 10);
            return { key, day: d.getDate(), hours: (data.logs[key] || {})[activeSubject] || 0 };
          });

          const maxH = Math.max(...last14.map(x => x.hours), 1);

          return (
            <div>
              <button onClick={() => setActiveSubject(null)} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: "1.5rem", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10, padding: "8px 16px", color: "#fff", cursor: "pointer", fontSize: 13 }}>
                ← Back to Subjects
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: "2rem" }}>
                <div style={{ width: 64, height: 64, borderRadius: 18, background: `${s.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>{s.icon}</div>
                <div>
                  <h1 style={{ margin: "0 0 4px", fontSize: 24, fontWeight: 800, color: s.color }}>{s.name}</h1>
                  <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>{daysStudied} practice sessions · {totalHours.toFixed(1)}h total</p>
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px,1fr))", gap: 14, marginBottom: "1.5rem" }}>
                {[
                  { label: "Total Hours", value: `${totalHours.toFixed(1)}h`, color: s.color },
                  { label: "This Week", value: `${weekHours.toFixed(1)}h`, color: "#60a5fa" },
                  { label: "Today", value: `${((todayLogs[activeSubject] || 0)).toFixed(1)}h`, color: "#10b981" },
                  { label: "Daily Target", value: `${target}h`, color: "#f59e0b" },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "1rem", textAlign: "center" }}>
                    <p style={{ margin: "0 0 6px", fontSize: 12, color: "#64748b" }}>{label}</p>
                    <p style={{ margin: 0, fontSize: 22, fontWeight: 700, color }}>{value}</p>
                  </div>
                ))}
              </div>

              {/* 14-day chart */}
              <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: "1.5rem", marginBottom: "1.5rem" }}>
                <h2 style={{ margin: "0 0 1rem", fontSize: 14, fontWeight: 600 }}>Last 14 Days</h2>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 100 }}>
                  {last14.map(({ key, day, hours }) => (
                    <div key={key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <span style={{ fontSize: 9, color: hours > 0 ? s.color : "#475569" }}>{hours > 0 ? `${hours}h` : ""}</span>
                      <div style={{ width: "100%", borderRadius: 4, background: hours > 0 ? s.color : "rgba(255,255,255,0.08)", height: `${Math.max(4, (hours / maxH) * 70)}px`, transition: "height 0.6s ease" }} />
                      <span style={{ fontSize: 9, color: "#475569" }}>{day}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Log hours for this subject */}
              <div style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${s.color}30`, borderRadius: 16, padding: "1.5rem", marginBottom: "1.5rem" }}>
                <h2 style={{ margin: "0 0 1rem", fontSize: 14, fontWeight: 600 }}>Log Hours for Today</h2>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <input type="number" min="0" max="12" step="0.5" placeholder="Hours to add"
                    value={inputHours[activeSubject] || ""}
                    onChange={e => setInputHours(h => ({ ...h, [activeSubject]: e.target.value }))}
                    style={{ width: 160, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10, color: "#fff", padding: "8px 14px", fontSize: 14 }} />
                  <button onClick={logHours} style={{ padding: "9px 20px", borderRadius: 10, border: "none", background: s.color, color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>
                    + Add Hours
                  </button>
                  {saved && <span style={{ color: "#10b981", fontSize: 13 }}>✅ Logged!</span>}
                </div>
              </div>

              {/* Topics Learned */}
              <div style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${s.color}30`, borderRadius: 16, padding: "1.5rem" }}>
                <h2 style={{ margin: "0 0 1rem", fontSize: 14, fontWeight: 600 }}>📖 Topics Learned</h2>

                {/* Add new topic form */}
                <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "1rem", marginBottom: "1.2rem" }}>
                  <p style={{ margin: "0 0 10px", fontSize: 12, color: "#94a3b8", fontWeight: 600 }}>ADD NEW TOPIC</p>
                  <input
                    placeholder="Topic title  e.g. Joins in SQL, Inheritance in OOP..."
                    value={newTopic.title}
                    onChange={e => setNewTopic(t => ({ ...t, title: e.target.value }))}
                    style={{ width: "100%", boxSizing: "border-box", marginBottom: 8, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10, color: "#fff", padding: "9px 14px", fontSize: 13 }} />
                  <textarea
                    placeholder="Description / notes  — what you understood, key points, formulas, examples..."
                    value={newTopic.desc}
                    onChange={e => setNewTopic(t => ({ ...t, desc: e.target.value }))}
                    rows={3}
                    style={{ width: "100%", boxSizing: "border-box", marginBottom: 10, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10, color: "#fff", padding: "9px 14px", fontSize: 13, resize: "vertical", fontFamily: "inherit" }} />
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <button onClick={() => addTopic(activeSubject)}
                      style={{ padding: "8px 20px", borderRadius: 10, border: "none", background: s.color, color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 13 }}>
                      + Save Topic
                    </button>
                    {topicSaved && <span style={{ color: "#10b981", fontSize: 13 }}>✅ Topic saved!</span>}
                  </div>
                </div>

                {/* Topics list */}
                {(data.topics?.[activeSubject] || []).length === 0 ? (
                  <div style={{ textAlign: "center", padding: "2rem", color: "#475569" }}>
                    <p style={{ fontSize: 32, margin: "0 0 8px" }}>📚</p>
                    <p style={{ margin: 0, fontSize: 13 }}>No topics added yet. Start logging what you learn!</p>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {[...(data.topics?.[activeSubject] || [])].reverse().map((topic, idx) => (
                      <div key={topic.id} style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${s.color}25`, borderRadius: 12, padding: "1rem 1.2rem", position: "relative" }}>
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                              <span style={{ background: `${s.color}20`, color: s.color, borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 700 }}>#{(data.topics?.[activeSubject] || []).length - idx}</span>
                              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#e2e8f0" }}>{topic.title}</h3>
                            </div>
                            {topic.desc && (
                              <p style={{ margin: "0 0 6px", fontSize: 13, color: "#94a3b8", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{topic.desc}</p>
                            )}
                            <p style={{ margin: 0, fontSize: 11, color: "#475569" }}>📅 {topic.date}</p>
                          </div>
                          <button onClick={() => deleteTopic(activeSubject, topic.id)}
                            title="Delete topic"
                            style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, color: "#ef4444", cursor: "pointer", padding: "4px 10px", fontSize: 12, flexShrink: 0 }}>
                            🗑
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </main>
    </div>
  );
}