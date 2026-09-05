# ✨ TaskMaster — Professional Task Management Dashboard

> A modern, full-stack task management application with AI-powered planning, gamification, real-time collaboration, and voice commands. Built with React, TypeScript, Node.js, and SQLite.

![Project Status](https://img.shields.io/badge/status-active-brightgreen)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 🎯 Overview

TaskMaster is a **full-stack task management dashboard** that goes far beyond a simple to-do list. It features an **AI-powered daily planner**, **gamification system** with XP and achievements, **voice commands**, **real-time collaboration**, and a **professional REST API backend** — all designed with a stunning 2027-ready UI.

---

## ✨ Key Features

### 📋 Task Management
- **Create, edit, delete** tasks with inline editing
- **Priority levels** — Low, Medium, High with color-coded badges
- **Due dates** with overdue highlighting and smart date formatting
- **Categories & tags** — Work, Personal, Health, Finance, Learning, Errands
- **Drag & drop reordering** with keyboard alternatives (Alt+Arrow)
- **Bulk operations** — clear all completed tasks at once

### 🤖 AI Daily Planner
- **Smart scoring algorithm** based on urgency, importance, and freshness
- **Daily task suggestions** ranked by priority score
- **Visual score breakdown** showing why each task is recommended
- **Historical tracking** of past daily plans

### 🏆 Gamification System
- **XP & Leveling** — earn XP for completing tasks, level up with a curve system
- **Streak tracking** — maintain daily streaks for bonus XP
- **17 achievements** — unlock badges for milestones and accomplishments
- **Daily goals** — complete 5 tasks daily for bonus XP
- **Achievement toast notifications** — celebrate when you unlock something new

### 🎤 Voice Commands
- **Web Speech API** integration for hands-free task creation
- Say "add [task name]" to create tasks by voice
- Say "search [query]" to search tasks by voice
- Visual listening indicator with pulse animation

### 👥 Real-Time Collaboration
- **WebSocket server** for live updates across clients
- **Presence indicators** — see who's online
- **Editing indicators** — know when someone is editing a task
- **Avatar stack** showing active collaborators

### 📊 Analytics Dashboard
- **Real-time statistics** — Total, Active, Completed, Progress, Overdue, Due Today
- **Doughnut chart** — visual task distribution powered by Chart.js
- **Smart metrics** — auto-updating as tasks change

### 🔍 Search & Filtering
- **Full-text search** with debounced input
- **Filter tabs** — All, Active, Completed with live counts
- **Sort by** priority, date created, or due date
- **Category filtering** — filter by task category

### 🎨 Theming & Design
- **Dark/Light mode** with system preference detection
- **Gradient header** with progress ring indicator
- **CSS custom properties** design token system
- **Smooth transitions** with motion preference respect
- **Responsive layout** — works beautifully on all screen sizes

### ♿ Accessibility
- **WCAG 2.1 AA** compliant focus management
- **Skip navigation** link
- **ARIA labels** and live regions throughout
- **Keyboard-only** navigation support
- **Reduced motion** preference honored

### 📦 Data Management
- **REST API backend** with SQLite database
- **Export/Import** — backup and restore your tasks as JSON
- **Undo support** — recover accidental deletions (Ctrl+Z)
- **Cross-tab sync** via WebSocket

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + TypeScript + Vite 5 |
| **Backend** | Node.js + Express + WebSocket |
| **Database** | SQLite (sql.js — pure JS/WASM) |
| **Styling** | CSS Modules + CSS Custom Properties |
| **Charts** | Chart.js 4 |
| **Testing** | Vitest + Testing Library |
| **Linting** | ESLint 10 + TypeScript ESLint |
| **Formatting** | Prettier |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ and **npm** 9+

### Installation

```bash
# Clone the repository
git clone https://github.com/Mehdi-dev-sudo/todo-app-learning.git

# Navigate to the project
cd todo-app-learning

# Install frontend dependencies
npm install

# Install backend dependencies
cd server && npm install && cd ..

# Start the backend server (port 3001)
cd server && npm run dev

# In another terminal, start the frontend (port 5173)
npm run dev
```

### Available Scripts

#### Frontend
| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with HMR |
| `npm run build` | Production build with TypeScript check |
| `npm run preview` | Preview production build locally |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |
| `npm test` | Run test suite (75 tests) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage report |

#### Backend
| Command | Description |
|---------|-------------|
| `cd server && npm run dev` | Start backend with hot reload |
| `cd server && npm run build` | Build backend for production |
| `cd server && npm run typecheck` | Type check backend |

---

## 📁 Project Structure

```
├── src/                          # Frontend (React + TypeScript)
│   ├── app/                      # Root components & providers
│   ├── api/                      # API client & WebSocket client
│   ├── components/
│   │   ├── gamification/         # 🏆 XP, levels, achievements, streaks
│   │   ├── planner/              # 🤖 AI daily planner
│   │   ├── voice/                # 🎤 Voice commands
│   │   ├── collaboration/        # 👥 Real-time collaboration panel
│   │   ├── stats/                # 📊 Statistics & charts
│   │   ├── tasks/                # 📋 Task list & items
│   │   ├── task-input/           # Task creation form
│   │   ├── controls/             # Search, filters, actions
│   │   ├── layout/               # Header, Footer
│   │   ├── common/               # Shared UI primitives
│   │   ├── modal/                # Confirmation dialogs
│   │   ├── feedback/             # Toast notifications
│   │   └── theme/                # Dark/Light toggle
│   ├── context/                  # React contexts (tasks, theme, toast, confirm)
│   ├── hooks/                    # Custom hooks (tasks, localStorage, debounce)
│   ├── types/                    # TypeScript type definitions
│   ├── utils/                    # Utility functions
│   ├── constants/                # Priority, filter, category configs
│   ├── styles/                   # Design tokens, base styles, animations
│   └── test/                     # Test setup
├── server/                       # Backend (Node.js + Express)
│   └── src/
│       ├── index.ts              # Express server + WebSocket
│       ├── database.ts           # SQLite schema & migrations
│       ├── gamification.ts       # XP, levels, streaks, achievements engine
│       └── planner.ts            # AI scoring algorithm
└── README.md
```

---

## 🧠 Architecture

### Frontend
- **Component-based architecture** with CSS Modules for scoped styling
- **Context + Hooks** for state management (no external state library needed)
- **API client layer** with full TypeScript types for backend communication
- **WebSocket client** for real-time updates

### Backend
- **Express REST API** with async route handlers
- **SQLite database** via sql.js (pure JavaScript — no native compilation needed)
- **Gamification engine** with XP curves, streak tracking, and achievement system
- **AI planner** with multi-factor scoring (urgency + importance + freshness + category)
- **WebSocket server** for real-time collaboration and live updates

### AI Scoring Algorithm
The daily planner scores tasks on a 0-100 scale:
- **Urgency (0-40 pts)**: Due date proximity, overdue detection
- **Importance (0-35 pts)**: Priority level weighting
- **Freshness (0-15 pts)**: Recently created tasks get a boost
- **Category (0-10 pts)**: Categorized tasks score higher

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Z` | Undo last action |
| `Alt + ↑` | Move task up |
| `Alt + ↓` | Move task down |
| `Enter` | Submit task / Save edit |
| `Escape` | Cancel edit / Close dialog |
| `Tab` | Navigate between elements |

---

## 📊 Test Coverage

**75 tests** across 9 test files:
- `tasks.test.ts` — Task filtering, sorting, stats, overdue detection
- `date.test.ts` — Date formatting and relative dates
- `array.test.ts` — Array manipulation utilities
- `import.test.ts` — JSON import validation and normalization
- `cn.test.ts` — Classname utility
- `useDebouncedValue.test.ts` — Debounce hook
- `useLocalStorage.test.ts` — Persistent state hook
- `StatCard.test.tsx` — Statistics card component
- `EmptyState.test.tsx` — Empty state component

---

## 📬 Connect

- **GitHub:** [@Mehdi-dev-sudo](https://github.com/Mehdi-dev-sudo)
- **Email:** mehdi.khorshidi9339@gmail.com
- **Telegram:** [@Mehdi_dev_sudo](https://t.me/Mehdi_dev_sudo)

---

## 📝 License

This project is open source and available under the [MIT License](LICENCE).

---

## 🙏 Acknowledgments

- Built as part of my self-taught developer journey
- Inspired by modern task management tools
- Thanks to the React, TypeScript, Node.js, and Vite communities
- Chart.js for beautiful data visualization
- Web Speech API for voice command support

---

<div align="center">

**⭐ If you found this project helpful, feel free to fork and experiment!**

Made with ☕ and 🎵 by [Mehdi Khorshidi](https://github.com/Mehdi-dev-sudo)

</div>
