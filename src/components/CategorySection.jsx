import { useMemo } from "react";
import { useHabits } from "../context/HabitContext";
import { format, subDays } from "date-fns";
import HabitCard from "./HabitCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const CAT_META = {
  health: { label: "Health", emoji: "🌿", color: "#3ddc84" },
  study: { label: "Study", emoji: "📚", color: "#5cb8ff" },
  fitness: { label: "Fitness", emoji: "💪", color: "#fb923c" },
  mindfulness: { label: "Mindfulness", emoji: "🧘", color: "#c084fc" },
  lifestyle: { label: "Lifestyle", emoji: "✨", color: "#ffc94d" },
};

export default function CategorySection({ category, habits, onEdit }) {
  const { logs, isDone } = useHabits();
  const meta = CAT_META[category] || { label: category, emoji: "📌", color: "#7c6aff" };
  const today = format(new Date(), "yyyy-MM-dd");

  const doneToday = habits.filter((h) => isDone(h.id, today)).length;
  const pct = habits.length > 0 ? Math.round((doneToday / habits.length) * 100) : 0;

  // Last 7 days completion rate for bar chart
  const chartData = useMemo(() => {
    return Array.from({ length: 7 }, (_, k) => {
      const date = format(subDays(new Date(), 6 - k), "yyyy-MM-dd");
      const day = format(subDays(new Date(), 6 - k), "EEE");
      const done = habits.filter((h) => logs.some((l) => l.habitId === h.id && l.date === date)).length;
      const pct = habits.length > 0 ? Math.round((done / habits.length) * 100) : 0;
      return { day, pct, done };
    });
  }, [habits, logs]);

  if (habits.length === 0) return null;

  return (
    <div style={styles.section}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.emoji}>{meta.emoji}</span>
          <div>
            <h2 style={styles.catName}>{meta.label}</h2>
            <p style={styles.catSub}>{habits.length} habit{habits.length !== 1 ? "s" : ""}</p>
          </div>
        </div>

        {/* Progress pill */}
        <div style={styles.progressWrap}>
          <div style={styles.progressInfo}>
            <span style={styles.progressLabel}>Today</span>
            <span style={{ ...styles.progressPct, color: meta.color }}>{doneToday}/{habits.length}</span>
          </div>
          <div style={styles.progressBar}>
            <div style={{ ...styles.progressFill, width: `${pct}%`, background: meta.color }} />
          </div>
        </div>

        {/* Mini bar chart */}
        <div style={styles.chartWrap}>
          <ResponsiveContainer width="100%" height={52}>
            <BarChart data={chartData} barSize={12} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "var(--text-3)" }} axisLine={false} tickLine={false} />
              <YAxis hide domain={[0, 100]} />
              <Tooltip
                contentStyle={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px", color: "var(--text)" }}
                formatter={(v) => [`${v}%`, "Completion"]}
              />
              <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={entry.pct > 0 ? meta.color : "var(--bg-4)"} opacity={entry.pct > 0 ? 0.85 : 1} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Habits grid */}
      <div style={styles.grid}>
        {habits.map((h) => (
          <HabitCard key={h.id} habit={h} onEdit={onEdit} />
        ))}
      </div>
    </div>
  );
}

const styles = {
  section: {
    background: "var(--bg-2)", border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)", overflow: "hidden",
    animation: "fadeUp 0.4s ease",
  },
  header: {
    display: "flex", alignItems: "center", gap: "24px",
    padding: "20px 24px", borderBottom: "1px solid var(--border)",
    flexWrap: "wrap",
  },
  headerLeft: { display: "flex", alignItems: "center", gap: "12px", flex: "0 0 auto" },
  emoji: { fontSize: "28px", lineHeight: 1 },
  catName: { fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 700, color: "var(--text)" },
  catSub: { fontSize: "12px", color: "var(--text-3)", marginTop: "2px" },
  progressWrap: { display: "flex", flexDirection: "column", gap: "6px", minWidth: "120px" },
  progressInfo: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  progressLabel: { fontSize: "11px", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 },
  progressPct: { fontSize: "14px", fontWeight: 700 },
  progressBar: { height: "6px", background: "var(--bg-4)", borderRadius: "99px", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: "99px", transition: "width 0.6s ease" },
  chartWrap: { flex: 1, minWidth: "160px", maxWidth: "240px" },
  grid: {
    display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "12px", padding: "16px",
  },
};
