import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDQg1IY-bMn3lFtaX_tpTRZSEE0LR8VNWU",
  authDomain: "habitflo-23d1e.firebaseapp.com",
  projectId: "habitflo-23d1e",
  storageBucket: "habitflo-23d1e.firebasestorage.app",
  messagingSenderId: "559484030776",
  appId: "1:559484030776:web:3423c6e96a1a4ec94ebbcd",
  measurementId: "G-1ERDZKCD6M"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);