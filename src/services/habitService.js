import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  setDoc,
  getDoc,
} from "firebase/firestore";
import { db } from "./firebase";

// ── Habits ──────────────────────────────────────────────
export const addHabit = async (userId, habit) => {
  const ref = await addDoc(collection(db, "habits"), {
    ...habit,
    userId,
    createdAt: new Date().toISOString(),
  });
  return ref.id;
};

export const getUserHabits = async (userId) => {
  const q = query(collection(db, "habits"), where("userId", "==", userId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const updateHabit = async (habitId, data) => {
  await updateDoc(doc(db, "habits", habitId), data);
};

export const deleteHabit = async (habitId) => {
  await deleteDoc(doc(db, "habits", habitId));
  // also delete all logs for this habit
  const q = query(collection(db, "logs"), where("habitId", "==", habitId));
  const snap = await getDocs(q);
  snap.docs.forEach((d) => deleteDoc(d.ref));
};

// ── Logs ─────────────────────────────────────────────────
// docId: `${habitId}_${dateStr}` (e.g. "abc123_2024-06-01")
export const toggleLog = async (userId, habitId, dateStr, currentlyDone) => {
  const docId = `${habitId}_${dateStr}`;
  const ref = doc(db, "logs", docId);
  if (currentlyDone) {
    await deleteDoc(ref);
  } else {
    await setDoc(ref, { userId, habitId, date: dateStr, done: true });
  }
};

export const getUserLogs = async (userId) => {
  const q = query(collection(db, "logs"), where("userId", "==", userId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};
