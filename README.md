# ASCEND

**Build Yourself Daily.**

A futuristic discipline operating system for habit tracking, streaks, heatmaps, achievements, focus timer, mood journal, and reminders.

## Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- Framer Motion
- Firebase Auth + Cloud Firestore
- LocalStorage backup
- Optional Express API (Resend / SMTP + Twilio) for local or paid backend notification delivery

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173.

### Full Stack Local Mode

```bash
cp .env.example .env
# Add Resend and/or Twilio credentials
npm run dev:full
```

- Frontend: http://localhost:5173
- API: http://localhost:8787

## Free Deployment

The static web app deploys on Firebase Hosting's no-cost Spark tier. Email/SMS delivery needs a backend service; Firebase Hosting alone is static, so the deployed free app supports Firebase Auth, Firestore sync, habit tracking, focus, mood, journal, analytics, achievements, and browser notifications.

```bash
npm run build
npx firebase-tools deploy --only firestore:rules,hosting --project ascend-tracker-f161d
```

## Features

- ASCEND branded auth entry screen
- Dashboard hero with greeting, quote, streak, discipline score, level, and XP
- Habit cards with streaks, progress, today toggle, and relapse tracking
- Daily todos with XP rewards
- GitHub-style contribution heatmap
- Achievements and XP level system
- Focus timer, mood tracker, mini journal
- Weekly analytics chart
- Browser notifications with quiet hours
- Optional email and SMS test routes in local full-stack mode

## Environment

See `.env.example` for all variables. Email/SMS test buttons in **Settings** call `/api/email/test` and `/api/sms/test` when the optional API server is running.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server |
| `npm run server` | Notification API only |
| `npm run dev:full` | UI and API together |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
