# 🔥 HabitFlow — Habit Tracker with Behavioural Insights

> A production-level React application for tracking daily habits and understanding behavioural patterns through rich analytics.

## 📌 Problem Statement

**Who is the user?** Students, professionals, and anyone trying to build consistent routines.

**What problem are we solving?** Most habit trackers let you *log* completions but give you no insight into *why* you fail. HabitFlow combines daily tracking with behavioural analytics — streaks, heatmaps, best-day-of-week breakdowns, and completion trends — so users can understand their patterns and optimise their routines.

## ✨ Features

- Email/password authentication (Firebase Auth)
- Create, edit, delete habits — name, category, color, icon, frequency, goal
- Daily check-off with live streak counters
- Category-grouped dashboard (Health, Study, Fitness, Mindfulness, Lifestyle)
- 12-week GitHub-style heatmap per habit
- 7-day rolling completion rate area chart
- Best day of week bar chart + weekly radar chart
- 6-month completion trend
- Dark / Light mode toggle (persisted to localStorage)
- Fully responsive — mobile and desktop

## 🛠 Tech Stack

- React 18 + Vite
- React Router v6
- Context API (Auth, Habits, Theme)
- Firebase (Firestore + Auth)
- Recharts
- Lucide React icons
- Pure CSS with CSS variables

## 🚀 Setup

1. `npm install`
2. Create a Firebase project at console.firebase.google.com
3. Enable Authentication (Email/Password) and Firestore
4. Paste your Firebase config into `src/services/firebase.js`
5. `npm run dev`

## Firestore Security Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /habits/{habitId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    match /logs/{logId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

## Deploy

```bash
npm run build
# drag dist/ to Netlify or run: npx vercel
```

## React Concepts Used

| Concept | Location |
|---|---|
| useState | HabitModal, AuthPage, Dashboard, HabitCard |
| useEffect | AuthContext, HabitContext |
| useMemo | useHabitStats, Dashboard, CategorySection |
| useCallback | HabitContext (fetchData, isDone, toggle) |
| lazy + Suspense | HabitModal in Dashboard |
| Context API | AuthContext, HabitContext, ThemeContext |
| Protected Routes | ProtectedRoute component |
| Controlled Components | All forms |
| Lists & Keys | Habit cards, chart cells |
