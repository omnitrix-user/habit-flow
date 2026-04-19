import { useState, useMemo, lazy, Suspense } from "react";
import { useHabits } from "../context/HabitContext";
import { useAuth } from "../context/AuthContext";
import { format } from "date-fns";
import { Plus, Loader, Trophy, Flame, CheckCircle2, TrendingUp } from "lucide-react";
import CategorySection from "../components/CategorySection";
const HabitModal = lazy(() => import("../components/HabitModal"));

const CATEGORIES = ["health", "study", "fitness", "mindfulness", "lifestyle"];

export default function Dashboard() {
  const { habits, logs, loading, isDone } = useHabits();
  const { user } = useAuth();
  const [modal, setModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);

  const today = format(new Date(), "yyyy-MM-dd");
  const todayLabel = format(new Date(), "EEEE, MMMM d");

  // Summary stats
  const stats = useMemo(() => {
    const doneToday = habits.filter((h) => isDone(h.id, today)).length;
    const totalToday = habits.length;
    const pct = totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;

    // Best streak across all habits
    let bestStreak = 0;
    habits.forEach((h) => {
      let s = 0, i = isDone(h.id, today) ? 0 : 1;
      const now = new Date();
      while (true) {
        const d = format(new Date(now.getTime() - i * 86400000), "yyyy-MM-dd");
        if (isDone(h.id, d)) { s++; i++; } else break;
      }
      if (s > bestStreak) bestStreak = s;
    });

    // Total completions this week
    const weekDone = Array.from({ length: 7 }, (_, k) =>
      format(new Date(Date.now() - k * 86400000), "yyyy-MM-dd")
    ).reduce((acc, d) => acc + habits.filter((h) => isDone(h.id, d)).length, 0);

    return { doneToday, totalToday, pct, bestStreak, weekDone };
  }, [habits, logs, today]);

  // Group habits by category
  const grouped = useMemo(() => {
    const map = {};
    CATEGORIES.forEach((c) => { map[c] = []; });
    habits.forEach((h) => {
      const cat = h.category || "lifestyle";
      if (!map[cat]) map[cat] = [];
      map[cat].push(h);
    });
    return map;
  }, [habits]);

  const handleEdit = (habit) => { setEditTarget(habit); setModal(true); };
  const handleCloseModal = () => { setModal(false); setEditTarget(null); };

  if (loading) return (
    <div style={styles.loading}>
      <Loader size={28} color="var(--accent)" style={{ animation: "spin 0.8s linear infinite" }} />
    </div>
  );

  const firstName = user?.displayName?.split(" ")[0] || "there";

  return (
    <div style={styles.page}>
      {/* Top bar */}
      <div style={styles.topBar}>
        <div>
          <h1 style={styles.greeting}>
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}, {firstName} 👋
          </h1>
          <p style={styles.date}>{todayLabel}</p>
        </div>
        <button style={styles.addBtn} onClick={() => setModal(true)}>
          <Plus size={18} /> New Habit
        </button>
      </div>

      {/* Stats row */}
      <div style={styles.statsRow}>
        {[
          {
            icon: <CheckCircle2 size={20} color="var(--green)" />,
            bg: "var(--green-bg)",
            label: "Done Today",
            value: `${stats.doneToday} / ${stats.totalToday}`,
            sub: `${stats.pct}% complete`,
          },
          {
            icon: <Flame size={20} color="#ffc94d" />,
            bg: "var(--yellow-bg)",
            label: "Best Streak",
            value: `${stats.bestStreak} days`,
            sub: "current top streak",
          },
          {
            icon: <TrendingUp size={20} color="var(--blue)" />,
            bg: "var(--blue-bg)",
            label: "This Week",
            value: stats.weekDone,
            sub: "total completions",
          },
          {
            icon: <Trophy size={20} color="var(--purple)" />,
            bg: "var(--purple-bg)",
            label: "Total Habits",
            value: habits.length,
            sub: "being tracked",
          },
        ].map((s, i) => (
          <div key={i} style={styles.statCard}>
            <div style={{ ...styles.statIcon, background: s.bg }}>{s.icon}</div>
            <div>
              <p style={styles.statLabel}>{s.label}</p>
              <p style={styles.statValue}>{s.value}</p>
              <p style={styles.statSub}>{s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Today progress bar */}
      {habits.length > 0 && (
        <div style={styles.progressSection}>
          <div style={styles.progressTop}>
            <span style={styles.progressText}>Today's Progress</span>
            <span style={styles.progressPct}>{stats.pct}%</span>
          </div>
          <div style={styles.progressBarBg}>
            <div style={{ ...styles.progressBarFill, width: `${stats.pct}%` }} />
          </div>
        </div>
      )}

      {/* Empty state */}
      {habits.length === 0 ? (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>🌱</div>
          <h2 style={styles.emptyTitle}>No habits yet</h2>
          <p style={styles.emptySub}>Start by creating your first habit below.</p>
          <button style={styles.addBtn} onClick={() => setModal(true)}>
            <Plus size={18} /> Create First Habit
          </button>
        </div>
      ) : (
        <div style={styles.sections}>
          {CATEGORIES.map((cat) =>
            grouped[cat]?.length > 0 ? (
              <CategorySection key={cat} category={cat} habits={grouped[cat]} onEdit={handleEdit} />
            ) : null
          )}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <Suspense fallback={null}>
          <HabitModal onClose={handleCloseModal} editHabit={editTarget} />
        </Suspense>
      )}
    </div>
  );
}

const styles = {
  page: { maxWidth: "1100px", margin: "0 auto", padding: "32px 24px", display: "flex", flexDirection: "column", gap: "24px" },
  loading: { display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" },
  topBar: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" },
  greeting: { fontFamily: "var(--font-display)", fontSize: "26px", fontWeight: 800, color: "var(--text)" },
  date: { fontSize: "14px", color: "var(--text-2)", marginTop: "4px" },
  addBtn: {
    display: "flex", alignItems: "center", gap: "8px",
    background: "var(--accent)", color: "#fff", border: "none",
    borderRadius: "var(--radius-sm)", padding: "10px 18px",
    fontSize: "14px", fontWeight: 600,
  },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "12px" },
  statCard: {
    background: "var(--bg-2)", border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)", padding: "16px 18px",
    display: "flex", alignItems: "center", gap: "14px",
  },
  statIcon: { width: "44px", height: "44px", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  statLabel: { fontSize: "11px", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 },
  statValue: { fontSize: "20px", fontWeight: 800, fontFamily: "var(--font-display)", color: "var(--text)", lineHeight: 1.2 },
  statSub: { fontSize: "11px", color: "var(--text-3)", marginTop: "2px" },
  progressSection: {
    background: "var(--bg-2)", border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)", padding: "16px 20px",
    display: "flex", flexDirection: "column", gap: "10px",
  },
  progressTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  progressText: { fontSize: "13px", fontWeight: 600, color: "var(--text-2)" },
  progressPct: { fontSize: "13px", fontWeight: 700, color: "var(--accent)" },
  progressBarBg: { height: "8px", background: "var(--bg-4)", borderRadius: "99px", overflow: "hidden" },
  progressBarFill: { height: "100%", background: "linear-gradient(90deg, var(--accent), var(--accent-2))", borderRadius: "99px", transition: "width 0.6s ease" },
  sections: { display: "flex", flexDirection: "column", gap: "20px" },
  empty: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px", padding: "80px 24px", textAlign: "center" },
  emptyIcon: { fontSize: "56px" },
  emptyTitle: { fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: 700, color: "var(--text)" },
  emptySub: { fontSize: "15px", color: "var(--text-2)" },
};
