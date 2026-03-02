# 💰 Spendr — Your Personal Finance Tracker

A mobile-first **Progressive Web App (PWA)** for tracking income, expenses, budgets, and savings goals. Works completely offline. No account needed. All data stays on your device.

**Live App → [spendr-by-snigdha.netlify.app](https://spendr-by-snigdha.netlify.app)**

---

## Features

- **Track Transactions** — Log income and expenses by category in seconds
- **Monthly Budgets** — Set limits per category with visual progress rings and overspend alerts
- **Savings Goals** — Create goals with targets and deadlines; contributions deduct from your balance
- **Daily Spending Limit** — Set a daily cap with a live progress bar on the home screen
- **Spending Analytics** — Category breakdown, savings rate, month-over-month comparison, projected yearly savings
- **Achievements** — 9 unlockable badges based on real usage habits, with push notifications on unlock
- **Notifications** — In-app notification center + OS push notifications
- **Dark / Light Theme** — Persisted across sessions
- **12 Currencies** — INR, USD, EUR, GBP, AED, SGD, JPY, CAD, AUD, MYR, KRW, CHF
- **Export CSV** — Download all your transactions anytime
- **Fully Offline** — Works with zero internet after the first load

---

## Install as an App

### Android (Chrome)
1. Open the link in **Chrome**
2. Tap the ⋮ menu → **Add to Home screen** → **Add**

### iPhone (Safari)
1. Open the link in **Safari** *(must be Safari, not Chrome)*
2. Tap the **Share button** → **Add to Home Screen** → **Add**

Once installed, it opens full screen like a native app.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React 18 + Vite | UI framework and build tool |
| Dexie.js (IndexedDB) | Local database with versioned schema migrations |
| dexie-react-hooks | Reactive DB queries — auto re-renders on data change |
| Framer Motion | Page transitions and spring animations |
| TailwindCSS | Utility-first styling |
| vite-plugin-pwa (Workbox) | Service worker, offline caching, push notifications |
| Netlify | Deployment via CLI |

---

## Run Locally

```bash
git clone https://github.com/YOUR_USERNAME/spendr.git
cd spendr
npm install
npm run dev
```

Open `http://localhost:5173`

---

## Build & Deploy

```bash
npm run build
npx netlify-cli deploy --prod --dir=dist
```

---

## Architecture Highlights

- **No backend, no auth** — entirely client-side, all data in IndexedDB
- **Reactive data layer** — `useLiveQuery` replaces Redux; any DB write instantly updates all subscribed components
- **Schema migrations** — Dexie's versioned `.stores()` ensures safe upgrades without data loss
- **PWA** — Installable, offline-capable, push notification support on Android and iOS 16.4+

---

*Built with React + Vite · Deployed on Netlify*
