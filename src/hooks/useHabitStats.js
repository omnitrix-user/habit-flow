import { useMemo } from "react";
import { format, subDays, parseISO, isValid, getDay } from "date-fns";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const useHabitStats = (habit, logs) => {
  return useMemo(() => {
    if (!habit) return {};
    const habitLogs = logs.filter((l) => l.habitId === habit.id);
    const doneSet = new Set(habitLogs.map((l) => l.date));

    const today = new Date();

    // ── Streak ──────────────────────────────────────────
    let streak = 0;
    let i = 0;
    while (true) {
      const d = format(subDays(today, i), "yyyy-MM-dd");
      if (doneSet.has(d)) { streak++; i++; }
      else if (i === 0) { i++; continue; } // today not done yet, check yesterday
      else break;
    }
    // if today done, recount cleanly
    let cleanStreak = 0;
    let j = 0;
    const todayStr = format(today, "yyyy-MM-dd");
    if (doneSet.has(todayStr)) {
      while (doneSet.has(format(subDays(today, j), "yyyy-MM-dd"))) { cleanStreak++; j++; }
    } else {
      j = 1;
      while (doneSet.has(format(subDays(today, j), "yyyy-MM-dd"))) { cleanStreak++; j++; }
    }

    // ── Last 7 days ──────────────────────────────────────
    const last7 = Array.from({ length: 7 }, (_, k) => {
      const date = format(subDays(today, 6 - k), "yyyy-MM-dd");
      return { date, done: doneSet.has(date), day: format(subDays(today, 6 - k), "EEE") };
    });

    // ── Last 12 weeks heatmap (84 days) ─────────────────
    const heatmap = Array.from({ length: 84 }, (_, k) => {
      const date = format(subDays(today, 83 - k), "yyyy-MM-dd");
      return { date, done: doneSet.has(date) };
    });

    // ── Completion % (last 30 days) ──────────────────────
    const last30 = Array.from({ length: 30 }, (_, k) =>
      format(subDays(today, 29 - k), "yyyy-MM-dd")
    );
    const completionPct = Math.round((last30.filter((d) => doneSet.has(d)).length / 30) * 100);

    // ── Best day of week ─────────────────────────────────
    const dayCounts = Array(7).fill(0);
    const dayTotals = Array(7).fill(0);
    habitLogs.forEach((l) => {
      try {
        const parsed = parseISO(l.date);
        if (isValid(parsed)) dayCounts[getDay(parsed)]++;
      } catch {}
    });
    // count how many of each weekday exist since habit creation
    const createdAt = habit.createdAt ? parseISO(habit.createdAt) : subDays(today, 30);
    let cur = new Date(createdAt);
    while (cur <= today) {
      dayTotals[getDay(cur)]++;
      cur = new Date(cur.getTime() + 86400000);
    }
    const dayRates = DAY_NAMES.map((name, idx) => ({
      name,
      rate: dayTotals[idx] > 0 ? Math.round((dayCounts[idx] / dayTotals[idx]) * 100) : 0,
    }));
    const bestDay = dayRates.reduce((a, b) => (a.rate >= b.rate ? a : b), dayRates[0]);

    // ── Monthly trend (last 6 months) ───────────────────
    const monthlyTrend = Array.from({ length: 6 }, (_, k) => {
      const d = new Date(today.getFullYear(), today.getMonth() - (5 - k), 1);
      const monthStr = format(d, "MMM");
      const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      let done = 0;
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = format(new Date(d.getFullYear(), d.getMonth(), day), "yyyy-MM-dd");
        if (doneSet.has(dateStr)) done++;
      }
      return { month: monthStr, pct: Math.round((done / daysInMonth) * 100) };
    });

    return { streak: cleanStreak, last7, heatmap, completionPct, dayRates, bestDay, monthlyTrend, totalDone: doneSet.size };
  }, [habit, logs]);
};

export const useCategoryStats = (habits, logs, category) => {
  return useMemo(() => {
    const catHabits = habits.filter((h) => h.category === category);
    const today = format(new Date(), "yyyy-MM-dd");
    const doneToday = catHabits.filter((h) =>
      logs.some((l) => l.habitId === h.id && l.date === today)
    ).length;
    return { total: catHabits.length, doneToday, habits: catHabits };
  }, [habits, logs, category]);
};
