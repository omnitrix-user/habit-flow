import { useState, useEffect } from "react";
import { useHabits } from "../context/HabitContext";
import { X, Flame, Dumbbell, BookOpen, Droplets, Moon, Brain, Heart, Coffee, Music, Code, Bike, Apple } from "lucide-react";

const CATEGORIES = [
  { id: "health", label: "Health", color: "#3ddc84" },
  { id: "study", label: "Study", color: "#5cb8ff" },
  { id: "fitness", label: "Fitness", color: "#fb923c" },
  { id: "mindfulness", label: "Mindfulness", color: "#c084fc" },
  { id: "lifestyle", label: "Lifestyle", color: "#ffc94d" },
];

const ICONS = [
  { id: "flame", icon: Flame }, { id: "dumbbell", icon: Dumbbell },
  { id: "book", icon: BookOpen }, { id: "droplets", icon: Droplets },
  { id: "moon", icon: Moon }, { id: "brain", icon: Brain },
  { id: "heart", icon: Heart }, { id: "coffee", icon: Coffee },
  { id: "music", icon: Music }, { id: "code", icon: Code },
  { id: "bike", icon: Bike }, { id: "apple", icon: Apple },
];

const FREQS = ["Daily", "Weekdays", "Weekends", "Weekly"];

const PRESETS = {
  health: ["Drink 8 glasses of water", "Sleep 8 hours", "Eat vegetables", "No sugar"],
  study: ["Read for 30 mins", "Review notes", "Practice problems", "Study session"],
  fitness: ["Morning run", "Push-ups", "Gym workout", "Stretching"],
  mindfulness: ["Meditate", "Journal", "Gratitude log", "Breathwork"],
  lifestyle: ["Wake up early", "No phone before bed", "Clean room", "Cook at home"],
};

export default function HabitModal({ onClose, editHabit }) {
  const { createHabit, editHabit: updateHabit } = useHabits();
  const [name, setName] = useState(editHabit?.name || "");
  const [category, setCategory] = useState(editHabit?.category || "health");
  const [color, setColor] = useState(editHabit?.color || "#3ddc84");
  const [icon, setIcon] = useState(editHabit?.icon || "flame");
  const [frequency, setFrequency] = useState(editHabit?.frequency || "Daily");
  const [goal, setGoal] = useState(editHabit?.goal || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!editHabit) {
      const cat = CATEGORIES.find((c) => c.id === category);
      if (cat) setColor(cat.color);
    }
  }, [category, editHabit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    const data = { name: name.trim(), category, color, icon, frequency, goal };
    try {
      if (editHabit) await updateHabit(editHabit.id, data);
      else await createHabit(data);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const SelectedIcon = ICONS.find((i) => i.id === icon)?.icon || Flame;

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal} className="fade-up">
        <div style={styles.header}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ ...styles.iconPreview, background: color + "22", color }}>
              <SelectedIcon size={20} />
            </div>
            <h2 style={styles.title}>{editHabit ? "Edit Habit" : "New Habit"}</h2>
          </div>
          <button style={styles.closeBtn} onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Category */}
          <div style={styles.field}>
            <label style={styles.label}>Category</label>
            <div style={styles.catRow}>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  style={{
                    ...styles.catBtn,
                    ...(category === c.id ? { background: c.color + "22", border: `1.5px solid ${c.color}`, color: c.color } : {}),
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Presets */}
          <div style={styles.field}>
            <label style={styles.label}>Quick pick or type your own</label>
            <div style={styles.presets}>
              {(PRESETS[category] || []).map((p) => (
                <button key={p} type="button" style={styles.presetBtn} onClick={() => setName(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div style={styles.field}>
            <label style={styles.label}>Habit name *</label>
            <input
              style={styles.input}
              placeholder="e.g. Meditate for 10 minutes"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Icon */}
          <div style={styles.field}>
            <label style={styles.label}>Icon</label>
            <div style={styles.iconGrid}>
              {ICONS.map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setIcon(id)}
                  style={{
                    ...styles.iconBtn,
                    ...(icon === id ? { background: color + "22", border: `1.5px solid ${color}`, color } : {}),
                  }}
                >
                  <Icon size={18} />
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div style={styles.field}>
            <label style={styles.label}>Color</label>
            <div style={styles.colorRow}>
              {["#3ddc84","#5cb8ff","#fb923c","#c084fc","#ffc94d","#ff5c72","#7c6aff","#f472b6"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{
                    ...styles.colorBtn,
                    background: c,
                    outline: color === c ? `3px solid ${c}` : "none",
                    outlineOffset: "2px",
                  }}
                />
              ))}
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} style={styles.colorPicker} />
            </div>
          </div>

          {/* Frequency + Goal */}
          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Frequency</label>
              <select style={styles.select} value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                {FREQS.map((f) => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Goal / Motivation</label>
              <input style={styles.input} placeholder="Why this habit?" value={goal} onChange={(e) => setGoal(e.target.value)} />
            </div>
          </div>

          <div style={styles.actions}>
            <button type="button" onClick={onClose} style={styles.cancelBtn}>Cancel</button>
            <button type="submit" style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
              {loading ? "Saving…" : editHabit ? "Save Changes" : "Create Habit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex",
    alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "16px",
  },
  modal: {
    background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)",
    width: "100%", maxWidth: "560px", maxHeight: "90vh", overflow: "auto", boxShadow: "var(--shadow-lg)",
  },
  header: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "24px 24px 0",
  },
  iconPreview: {
    width: "40px", height: "40px", borderRadius: "var(--radius-sm)",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  title: { fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 700, color: "var(--text)" },
  closeBtn: {
    background: "var(--bg-3)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
    color: "var(--text-2)", width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center",
  },
  form: { padding: "20px 24px 24px", display: "flex", flexDirection: "column", gap: "18px" },
  field: { display: "flex", flexDirection: "column", gap: "8px" },
  label: { fontSize: "12px", fontWeight: 600, color: "var(--text-2)", textTransform: "uppercase", letterSpacing: "0.05em" },
  catRow: { display: "flex", flexWrap: "wrap", gap: "8px" },
  catBtn: {
    padding: "6px 14px", borderRadius: "99px", fontSize: "13px", fontWeight: 500,
    background: "var(--bg-3)", border: "1.5px solid var(--border)", color: "var(--text-2)", transition: "all 0.15s",
  },
  presets: { display: "flex", flexWrap: "wrap", gap: "6px" },
  presetBtn: {
    padding: "5px 11px", borderRadius: "99px", fontSize: "12px", background: "var(--bg-3)",
    border: "1px solid var(--border)", color: "var(--text-2)",
  },
  input: {
    background: "var(--bg-3)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)",
    padding: "11px 14px", fontSize: "14px", color: "var(--text)", outline: "none", width: "100%",
  },
  iconGrid: { display: "flex", flexWrap: "wrap", gap: "8px" },
  iconBtn: {
    width: "40px", height: "40px", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center",
    justifyContent: "center", background: "var(--bg-3)", border: "1.5px solid var(--border)", color: "var(--text-2)", transition: "all 0.15s",
  },
  colorRow: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" },
  colorBtn: { width: "28px", height: "28px", borderRadius: "50%", border: "none", cursor: "pointer" },
  colorPicker: { width: "28px", height: "28px", borderRadius: "50%", border: "none", cursor: "pointer", padding: 0, background: "none" },
  row: { display: "flex", gap: "14px" },
  select: {
    background: "var(--bg-3)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)",
    padding: "11px 14px", fontSize: "14px", color: "var(--text)", outline: "none", width: "100%",
  },
  actions: { display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "4px" },
  cancelBtn: {
    padding: "10px 20px", borderRadius: "var(--radius-sm)", fontSize: "14px", fontWeight: 500,
    background: "var(--bg-3)", border: "1px solid var(--border)", color: "var(--text-2)",
  },
  submitBtn: {
    padding: "10px 24px", borderRadius: "var(--radius-sm)", fontSize: "14px", fontWeight: 600,
    background: "var(--accent)", border: "none", color: "#fff",
  },
};
