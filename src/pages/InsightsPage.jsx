import { useState, useMemo } from "react";
import { useHabits } from "../context/HabitContext";
import { format, subDays, parseISO, getDay } from "date-fns";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from "recharts";
import { Flame, Dumbbell, BookOpen, Droplets, Moon, Brain, Heart, Coffee, Music, Code, Bike, Apple, Zap, TrendingUp, Calendar, Award } from "lucide-react";

const ICON_MAP = { flame: Flame, dumbbell: Dumbbell, book: BookOpen, droplets: Droplets, moon: Moon, brain: Brain, heart: Heart, coffee: Coffee, music: Music, code: Code, bike: Bike, apple: Apple };
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// GitHub-style heatmap
function Heatmap({ habit, logs }) {
  const today = new Date();
  const cells = useMemo(() => {
    const doneSet = new Set(logs.filter((l) => l.habitId === habit.id).map((l) => l.date));
    return Array.from({ length: 84 }, (_, k) => {
      const date = format(subDays(today, 83 - k), "yyyy-MM-dd");
      return { date, done: doneSet.has(date) };
    });
  }, [habit, logs]);

  // Pad to start on Sunday
  const firstDay = getDay(parseISO(cells[0].date));
  const padded = [...Array(firstDay).fill(null), ...cells];

  return (
    <div style={heatStyles.wrap}>
      <div style={heatStyles.labels}>
        {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => (
          <span key={d} style={heatStyles.dayLabel}>{d}</span>
        ))}
      </div>
      <div style={heatStyles.grid}>
        {padded.map((cell, i) =>
          cell === null ? (
            <div key={`pad-${i}`} style={heatStyles.cell} />
          ) : (
            <div
              key={cell.date}
              title={`${cell.date}: ${cell.done ? "✓ Done" : "✗ Missed"}`}
              style={{
                ...heatStyles.cell,
                background: cell.done ? habit.color : "var(--bg-4)",
                opacity: cell.done ? 0.9 : 0.4,
              }}
            />
          )
        )}
      </div>
    </div>
  );
}

const heatStyles = {
  wrap: { display: "flex", gap: "8px" },
  labels: { display: "grid", gridTemplateRows: "repeat(7, 14px)", gap: "3px", paddingTop: "2px" },
  dayLabel: { fontSize: "10px", color: "var(--text-3)", lineHeight: "14px", textAlign: "right", width: "24px" },
  grid: { display: "grid", gridTemplateRows: "repeat(7, 14px)", gridAutoFlow: "column", gap: "3px" },
  cell: { width: "14px", height: "14px", borderRadius: "3px", transition: "opacity 0.15s" },
};

export default function InsightsPage() {
  const { habits, logs } = useHabits();
  const [selected, setSelected] = useState(null);

  const activeHabit = selected ? habits.find((h) => h.id === selected) : habits[0];

  const stats = useMemo(() => {
    if (!activeHabit) return null;
    const habitLogs = logs.filter((l) => l.habitId === activeHabit.id);
    const doneSet = new Set(habitLogs.map((l) => l.date));
    const today = new Date();

    // Streak
    let streak = 0, i = doneSet.has(format(today, "yyyy-MM-dd")) ? 0 : 1;
    while (doneSet.has(format(subDays(today, i), "yyyy-MM-dd"))) { streak++; i++; }

    // Last 30 days area chart
    const last30 = Array.from({ length: 30 }, (_, k) => {
      const date = format(subDays(today, 29 - k), "yyyy-MM-dd");
      return { date: format(subDays(today, 29 - k), "MMM d"), done: doneSet.has(date) ? 1 : 0 };
    });

    // Running 7-day avg
    const trend = last30.map((_, idx, arr) => {
      const window = arr.slice(Math.max(0, idx - 6), idx + 1);
      const avg = window.reduce((s, d) => s + d.done, 0) / window.length;
      return { ...arr[idx], avg: Math.round(avg * 100) };
    });

    // Day of week breakdown
    const dayCounts = Array(7).fill(0);
    const dayTotals = Array(7).fill(0);
    habitLogs.forEach((l) => { try { dayCounts[getDay(parseISO(l.date))]++; } catch {} });
    const start = parseISO(activeHabit.createdAt || format(subDays(today, 60), "yyyy-MM-dd"));
    let cur = new Date(start);
    while (cur <= today) { dayTotals[getDay(cur)]++; cur = new Date(cur.getTime() + 86400000); }
    const dayRates = DAY_NAMES.map((name, idx) => ({
      name, rate: dayTotals[idx] > 0 ? Math.round((dayCounts[idx] / dayTotals[idx]) * 100) : 0,
    }));
    const bestDay = dayRates.reduce((a, b) => (a.rate >= b.rate ? a : b), dayRates[0]);

    // Completion %
    const last30dates = Array.from({ length: 30 }, (_, k) => format(subDays(today, k), "yyyy-MM-dd"));
    const completionPct = Math.round((last30dates.filter((d) => doneSet.has(d)).length / 30) * 100);

    // Monthly (6 months)
    const monthly = Array.from({ length: 6 }, (_, k) => {
      const d = new Date(today.getFullYear(), today.getMonth() - (5 - k), 1);
      const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      let done = 0;
      for (let day = 1; day <= daysInMonth; day++) {
        if (doneSet.has(format(new Date(d.getFullYear(), d.getMonth(), day), "yyyy-MM-dd"))) done++;
      }
      return { month: format(d, "MMM"), pct: Math.round((done / daysInMonth) * 100) };
    });

    return { streak, trend, dayRates, bestDay, completionPct, monthly, totalDone: doneSet.size };
  }, [activeHabit, logs]);

  if (habits.length === 0) {
    return (
      <div style={styles.empty}>
        <p style={{ fontSize: "40px" }}>📊</p>
        <h2 style={styles.emptyTitle}>No habits to analyse</h2>
        <p style={styles.emptySub}>Create some habits first to see your insights here.</p>
      </div>
    );
  }

  const HabitIcon = activeHabit ? (ICON_MAP[activeHabit.icon] || Flame) : Flame;

  return (
    <div style={styles.page}>
      <h1 style={styles.heading}>Behavioural Insights</h1>
      <p style={styles.sub}>Understand your patterns and optimise your routine.</p>

      {/* Habit selector */}
      <div style={styles.selector}>
        {habits.map((h) => {
          const Icon = ICON_MAP[h.icon] || Flame;
          const active = (activeHabit?.id === h.id);
          return (
            <button
              key={h.id}
              onClick={() => setSelected(h.id)}
              style={{
                ...styles.habitPill,
                ...(active ? { background: h.color + "22", border: `1.5px solid ${h.color}`, color: h.color } : {}),
              }}
            >
              <Icon size={14} />
              {h.name}
            </button>
          );
        })}
      </div>

      {activeHabit && stats && (
        <div style={styles.grid}>
          {/* Streak + Completion */}
          <div style={styles.statRow}>
            {[
              { icon: <Zap size={18} color="#ffc94d" />, bg: "var(--yellow-bg)", label: "Current Streak", value: `${stats.streak} days` },
              { icon: <TrendingUp size={18} color="var(--green)" />, bg: "var(--green-bg)", label: "30-day Rate", value: `${stats.completionPct}%` },
              { icon: <Calendar size={18} color="var(--blue)" />, bg: "var(--blue-bg)", label: "Total Done", value: stats.totalDone },
              { icon: <Award size={18} color="var(--purple)" />, bg: "var(--purple-bg)", label: "Best Day", value: stats.bestDay.name },
            ].map((s, i) => (
              <div key={i} style={styles.miniStat}>
                <div style={{ ...styles.miniIcon, background: s.bg }}>{s.icon}</div>
                <p style={styles.miniLabel}>{s.label}</p>
                <p style={{ ...styles.miniValue, color: activeHabit.color }}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* Heatmap */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>12-Week Heatmap</h3>
            <div style={{ overflowX: "auto", paddingBottom: "4px" }}>
              <Heatmap habit={activeHabit} logs={logs} />
            </div>
            <div style={styles.heatLegend}>
              <span style={styles.legendText}>Less</span>
              {[0.2, 0.4, 0.6, 0.8, 1].map((op) => (
                <div key={op} style={{ width: "14px", height: "14px", borderRadius: "3px", background: activeHabit.color, opacity: op }} />
              ))}
              <span style={styles.legendText}>More</span>
            </div>
          </div>

          {/* 30-day trend */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>7-Day Rolling Completion Rate (Last 30 Days)</h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={stats.trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={activeHabit.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={activeHabit.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--text-3)" }} axisLine={false} tickLine={false} interval={6} />
                <YAxis tick={{ fontSize: 10, fill: "var(--text-3)" }} domain={[0, 100]} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px", color: "var(--text)" }}
                  formatter={(v) => [`${v}%`, "7-day avg"]}
                />
                <Area type="monotone" dataKey="avg" stroke={activeHabit.color} strokeWidth={2} fill="url(#areaGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Day of week */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Best Days of the Week</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={stats.dayRates} barSize={28} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--text-3)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--text-3)" }} domain={[0, 100]} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px", color: "var(--text)" }}
                  formatter={(v) => [`${v}%`, "completion rate"]}
                />
                <Bar dataKey="rate" radius={[6, 6, 0, 0]}>
                  {stats.dayRates.map((entry, index) => (
                    <Cell key={index} fill={entry.name === stats.bestDay.name ? activeHabit.color : "var(--bg-4)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Monthly trend */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Monthly Completion Rate</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={stats.monthly} barSize={36} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--text-3)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--text-3)" }} domain={[0, 100]} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px", color: "var(--text)" }}
                  formatter={(v) => [`${v}%`, "completion"]}
                />
                <Bar dataKey="pct" radius={[6, 6, 0, 0]} fill={activeHabit.color} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Radar: day pattern */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Weekly Pattern Radar</h3>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={stats.dayRates} margin={{ top: 8, right: 24, bottom: 8, left: 24 }}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--text-3)" }} />
                <Radar dataKey="rate" stroke={activeHabit.color} fill={activeHabit.color} fillOpacity={0.25} strokeWidth={2} />
                <Tooltip
                  contentStyle={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px", color: "var(--text)" }}
                  formatter={(v) => [`${v}%`, "rate"]}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { maxWidth: "1100px", margin: "0 auto", padding: "32px 24px", display: "flex", flexDirection: "column", gap: "24px" },
  heading: { fontFamily: "var(--font-display)", fontSize: "26px", fontWeight: 800, color: "var(--text)" },
  sub: { fontSize: "15px", color: "var(--text-2)", marginTop: "-12px" },
  selector: { display: "flex", flexWrap: "wrap", gap: "8px" },
  habitPill: {
    display: "flex", alignItems: "center", gap: "6px",
    padding: "7px 14px", borderRadius: "99px", fontSize: "13px", fontWeight: 500,
    background: "var(--bg-3)", border: "1.5px solid var(--border)", color: "var(--text-2)",
    transition: "all 0.15s",
  },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(440px, 1fr))", gap: "16px" },
  statRow: {
    gridColumn: "1 / -1", display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "12px",
  },
  miniStat: {
    background: "var(--bg-2)", border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)", padding: "16px 18px",
    display: "flex", flexDirection: "column", gap: "6px",
  },
  miniIcon: { width: "36px", height: "36px", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", justifyContent: "center" },
  miniLabel: { fontSize: "11px", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 },
  miniValue: { fontSize: "22px", fontWeight: 800, fontFamily: "var(--font-display)" },
  card: {
    background: "var(--bg-2)", border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)", padding: "20px",
    display: "flex", flexDirection: "column", gap: "14px",
  },
  cardTitle: { fontFamily: "var(--font-display)", fontSize: "15px", fontWeight: 700, color: "var(--text)" },
  heatLegend: { display: "flex", alignItems: "center", gap: "4px", justifyContent: "flex-end" },
  legendText: { fontSize: "11px", color: "var(--text-3)" },
  empty: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px", minHeight: "60vh", textAlign: "center" },
  emptyTitle: { fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: 700, color: "var(--text)" },
  emptySub: { fontSize: "15px", color: "var(--text-2)" },
};
