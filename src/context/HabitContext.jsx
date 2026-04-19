import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useAuth } from "./AuthContext";
import {
  getUserHabits,
  getUserLogs,
  addHabit,
  updateHabit,
  deleteHabit,
  toggleLog,
} from "../services/habitService";

const HabitContext = createContext(null);

export const HabitProvider = ({ children }) => {
  const { user } = useAuth();
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState([]); // [{ habitId, date, done }]
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [h, l] = await Promise.all([
      getUserHabits(user.uid),
      getUserLogs(user.uid),
    ]);
    setHabits(h);
    setLogs(l);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) fetchData();
    else { setHabits([]); setLogs([]); setLoading(false); }
  }, [user, fetchData]);

  const createHabit = async (data) => {
    const id = await addHabit(user.uid, data);
    setHabits((prev) => [...prev, { id, ...data, userId: user.uid, createdAt: new Date().toISOString() }]);
  };

  const editHabit = async (id, data) => {
    await updateHabit(id, data);
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...data } : h)));
  };

  const removeHabit = async (id) => {
    await deleteHabit(id);
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setLogs((prev) => prev.filter((l) => l.habitId !== id));
  };

  const toggle = async (habitId, dateStr) => {
    const exists = logs.some((l) => l.habitId === habitId && l.date === dateStr);
    await toggleLog(user.uid, habitId, dateStr, exists);
    if (exists) {
      setLogs((prev) => prev.filter((l) => !(l.habitId === habitId && l.date === dateStr)));
    } else {
      setLogs((prev) => [...prev, { habitId, date: dateStr, done: true, userId: user.uid }]);
    }
  };

  const isDone = useCallback(
    (habitId, dateStr) => logs.some((l) => l.habitId === habitId && l.date === dateStr),
    [logs]
  );

  return (
    <HabitContext.Provider value={{ habits, logs, loading, createHabit, editHabit, removeHabit, toggle, isDone, refetch: fetchData }}>
      {children}
    </HabitContext.Provider>
  );
};

export const useHabits = () => useContext(HabitContext);
