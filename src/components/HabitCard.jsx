import { useState, useCallback } from "react";
import { useHabits } from "../context/HabitContext";
import { format } from "date-fns";
import {
  Flame, Dumbbell, BookOpen, Droplets, Moon, Brain, Heart,
  Coffee, Music, Code, Bike, Apple, Check, MoreHorizontal,
  Pencil, Trash2, Target, Zap,
} from "lucide-react";

const ICON_MAP = {
  flame: Flame, dumbbell: Dumbbell, book: BookOpen, droplets: Droplets,
  moon: Moon, brain: Brain, heart: Heart, coffee: Coffee,
  music: Music, code: Code, bike: Bike, apple: Apple,
};

export default function HabitCard({ habit, onEdit }) {
  const { toggle, isDone, removeHabit, logs } = useHabits();
  const [menu, setMenu] = useState(false);
  const [removing, setRemoving] = useState(false);

  const today = format(new Date(), "yyyy-MM-dd");
  const done = isDone(habit.id, today);

  // Streak calc inline
  const streak = (() => {
    let s = 0, i = 0;
    const now = new Date();
    if (!isDone(habit.id, today)) i = 1;
    while (true) {
      const d = format(new Date(now.getTime() - i * 86400000), "yyyy-MM-dd");
      if (isDone(habit.id, d)) { s++; i++; }
      else break;
    }
    return s;
  })();

  // Last 7 days mini dots
  const last7 = Array.from({ length: 7 }, (_, k) => {
    const d = format(new Date(Date.now() - (6 - k) * 86400000), "yyyy-MM-dd");
    return isDone(habit.id, d);
  });

  const handleToggle = useCallback(() => {
    toggle(habit.id, today);
  }, [toggle, habit.id, today]);

  const handleDelete = async () => {
    setRemoving(true);
    await removeHabit(habit.id);
  };

  const HabitIcon = ICON_MAP[habit.icon] || Flame;

  return (
    <div style={{ ...styles.card, opacity: removing ? 0.5 : 1, borderLeft: `3px solid ${habit.color}` }}>
      <div style={styles.top}>
        <div style={styles.left}>
          <div style={{ ...styles.iconWrap, background: habit.color + "18", color: habit.color }}>
            <HabitIcon size={18} />
          </div>
          <div>
            <p style={styles.name}>{habit.name}</p>
            <div style={styles.meta}>
              <span style={styles.badge}>{habit.frequency}</span>
              {habit.goal && (
                <span style={styles.goal}><Target size={11} /> {habit.goal}</span>
              )}
            </div>
          </div>
        </div>

        <div style={styles.right}>
          {streak > 0 && (
            <div style={styles.streak}>
              <Zap size={13} color="#ffc94d" />
              <span style={styles.streakNum}>{streak}</span>
            </div>
          )}
          <button
            onClick={handleToggle}
            style={{
              ...styles.checkBtn,
              background: done ? habit.color : "var(--bg-3)",
              border: done ? "none" : `2px solid ${habit.color}40`,
            }}
          >
            {done && <Check size={16} color="#fff" style={{ animation: "checkPop 0.2s ease" }} />}
          </button>
          <div style={{ position: "relative" }}>
            <button style={styles.menuBtn} onClick={() => setMenu((m) => !m)}>
              <MoreHorizontal size={16} />
            </button>
            {menu && (
              <div style={styles.dropdown} onMouseLeave={() => setMenu(false)}>
                <button style={styles.dropItem} onClick={() => { onEdit(habit); setMenu(false); }}>
                  <Pencil size={14} /> Edit
                </button>
                <button style={{ ...styles.dropItem, color: "var(--red)" }} onClick={handleDelete}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 7-day mini heatmap */}
      <div style={styles.dots}>
        {last7.map((d, i) => (
          <div
            key={i}
            style={{
              ...styles.dot,
              background: d ? habit.color : "var(--bg-4)",
              opacity: d ? 1 : 0.5,
            }}
          />
        ))}
        <span style={styles.dotLabel}>last 7 days</span>
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: "var(--bg-2)", border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)", padding: "16px 18px",
    display: "flex", flexDirection: "column", gap: "12px",
    transition: "box-shadow 0.2s, transform 0.2s",
  },
  top: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px" },
  left: { display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: 0 },
  iconWrap: {
    width: "38px", height: "38px", borderRadius: "var(--radius-sm)",
    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  name: { fontSize: "15px", fontWeight: 600, color: "var(--text)", marginBottom: "4px" },
  meta: { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" },
  badge: {
    fontSize: "11px", fontWeight: 600, color: "var(--text-3)", background: "var(--bg-4)",
    padding: "2px 8px", borderRadius: "99px", textTransform: "uppercase", letterSpacing: "0.04em",
  },
  goal: { fontSize: "11px", color: "var(--text-3)", display: "flex", alignItems: "center", gap: "3px" },
  right: { display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 },
  streak: { display: "flex", alignItems: "center", gap: "3px" },
  streakNum: { fontSize: "13px", fontWeight: 700, color: "#ffc94d" },
  checkBtn: {
    width: "36px", height: "36px", borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    transition: "all 0.2s",
  },
  menuBtn: {
    width: "32px", height: "32px", borderRadius: "var(--radius-sm)",
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "var(--bg-3)", border: "1px solid var(--border)", color: "var(--text-2)",
  },
  dropdown: {
    position: "absolute", right: 0, top: "36px", background: "var(--bg-2)",
    border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
    boxShadow: "var(--shadow)", zIndex: 50, minWidth: "120px",
    overflow: "hidden",
  },
  dropItem: {
    display: "flex", alignItems: "center", gap: "8px", width: "100%",
    padding: "10px 14px", fontSize: "13px", fontWeight: 500,
    background: "none", border: "none", color: "var(--text-2)",
    transition: "background 0.1s",
  },
  dots: { display: "flex", alignItems: "center", gap: "5px" },
  dot: { width: "10px", height: "10px", borderRadius: "3px", flexShrink: 0 },
  dotLabel: { fontSize: "11px", color: "var(--text-3)", marginLeft: "4px" },
};
