# ✨ TaskMaster — Professional Task Management Dashboard

> A modern, feature-rich task management application built with React, TypeScript, and Vite. Designed for productivity with a polished UI, accessibility-first approach, and real-time analytics.

![Project Status](https://img.shields.io/badge/status-active-brightgreen)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 🎯 Overview

TaskMaster is a **full-featured task management dashboard** that goes far beyond a simple to-do list. It provides a professional-grade experience with drag & drop reordering, real-time statistics, dark/light themes, and comprehensive keyboard navigation — all running entirely in the browser with localStorage persistence.

---

## ✨ Key Features

### 📋 Task Management
- **Create, edit, delete** tasks with inline editing
- **Priority levels** — Low, Medium, High with color-coded badges
- **Due dates** with overdue highlighting and smart date formatting
- **Categories & tags** — organize tasks with custom tags
- **Drag & drop reordering** with keyboard alternatives (Alt+Arrow)
- **Bulk operations** — clear all completed tasks at once

### 🔍 Search & Filtering
- **Full-text search** with debounced input
- **Filter tabs** — All, Active, Completed with live counts
- **Sort by** priority, date created, or due date

### 📊 Analytics Dashboard
- **Real-time statistics** — Total, Active, Completed, Progress %
- **Doughnut chart** — visual task distribution powered by Chart.js
- **Smart metrics** — auto-updating as tasks change

### 🎨 Theming & Design
- **Dark/Light mode** with system preference detection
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
- **Export/Import** — backup and restore your tasks as JSON
- **localStorage persistence** — data survives page refreshes
- **Undo support** — recover accidental deletions

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | React 18 with TypeScript |
| **Build Tool** | Vite 5 with HMR |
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

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with HMR |
| `npm run build` | Production build with TypeScript check |
| `npm run preview` | Preview production build locally |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |
| `npm test` | Run test suite |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage report |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── App.tsx              # Root application component
│   ├── App.module.css       # Root layout styles
│   └── AppProviders.tsx     # Context provider composition
├── components/
│   ├── common/              # Shared UI primitives
│   │   ├── IconButton.tsx   # Accessible icon-only button
│   │   ├── Logo.tsx         # Brand logo with gradient
│   │   └── VisuallyHidden.tsx
│   ├── controls/            # Search, filter, action buttons
│   │   ├── SearchBar.tsx
│   │   ├── FilterTabs.tsx
│   │   ├── ClearCompletedButton.tsx
│   │   └── DataActions.tsx  # Import/Export
│   ├── feedback/
│   │   └── ToastViewport.tsx # Toast notifications
│   ├── layout/
│   │   ├── Header.tsx       # App header with branding
│   │   └── Footer.tsx       # Footer with credits
│   ├── modal/
│   │   └── ConfirmDialog.tsx # Confirmation dialogs
│   ├── stats/
│   │   ├── StatsSection.tsx # Statistics dashboard
│   │   ├── StatsGrid.tsx    # Stat cards grid
│   │   ├── StatCard.tsx     # Individual stat card
│   │   └── ProgressChart.tsx # Chart.js doughnut chart
│   ├── task-input/
│   │   ├── TaskEntrySection.tsx # Combined input + controls
│   │   └── TaskForm.tsx     # Task creation form
│   ├── tasks/
│   │   ├── TaskListSection.tsx # Filtered task list wrapper
│   │   ├── TaskList.tsx     # Draggable task list
│   │   ├── TaskItem.tsx     # Individual task card
│   │   ├── TaskItemEdit.tsx # Inline task editor
│   │   └── EmptyState.tsx   # Empty state illustrations
│   └── theme/
│       └── ThemeToggle.tsx  # Dark/Light mode toggle
├── context/
│   ├── TasksContext.tsx      # Task state management
│   ├── ThemeContext.tsx      # Theme management
│   ├── ToastContext.tsx      # Toast notification system
│   └── ConfirmContext.tsx    # Confirmation dialog system
├── hooks/
│   ├── useTasks.ts          # Core task CRUD operations
│   ├── useLocalStorage.ts   # Persistent state hook
│   ├── useDebouncedValue.ts # Debounced input hook
│   └── useReducedMotion.ts  # Motion preference hook
├── types/
│   └── task.ts              # TypeScript type definitions
├── utils/
│   ├── tasks.ts             # Task filtering & stats
│   ├── array.ts             # Array utilities
│   ├── cn.ts                # Classname helper
│   ├── date.ts              # Date formatting
│   ├── download.ts          # File download helper
│   ├── import.ts            # JSON import validation
│   └── id.ts                # Unique ID generator
├── constants/
│   ├── priority.ts          # Priority configuration
│   └── filters.ts           # Filter configuration
├── styles/
│   ├── tokens.css           # Design tokens (colors, spacing, etc.)
│   ├── base.css             # CSS reset & global styles
│   └── animations.css       # Keyframe animations
└── test/
    └── setup.ts             # Test configuration
```

---

## 🧠 Architecture Highlights

### Component Architecture
- **Composition over inheritance** — small, focused components
- **Context-based state** — no prop drilling, clean data flow
- **Custom hooks** — reusable logic extracted into `use*` functions
- **CSS Modules** — scoped styles with zero runtime overhead

### State Management
- **Single source of truth** — `useTasks` hook as central store
- **Immutable updates** — all mutations return new arrays/objects
- **localStorage sync** — automatic persistence on every change
- **Memoization** — `useMemo` and `useCallback` for performance

### Design System
- **CSS Custom Properties** — consistent design tokens
- **Responsive breakpoints** — mobile-first approach
- **Dark mode** — automatic system preference detection
- **Motion design** — smooth transitions with reduced motion support

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Alt + ↑` | Move task up |
| `Alt + ↓` | Move task down |
| `Enter` | Submit task / Save edit |
| `Escape` | Cancel edit / Close dialog |
| `Tab` | Navigate between elements |

---

## 🔧 Future Improvements

- [ ] Backend API integration (Node.js + PostgreSQL)
- [ ] User authentication and multi-user support
- [ ] Task sharing and collaboration
- [ ] Recurring tasks
- [ ] File attachments
- [ ] Calendar view
- [ ] PWA support with offline sync
- [ ] i18n / multi-language support
- [ ] Notification reminders

---

## 📬 Connect

- **GitHub:** [@Mehdi-dev-sudo](https://github.com/Mehdi-dev-sudo)
- **Email:** mehdi@code-watch.dev
- **Telegram:** [@Mehdi_ds_KH](https://t.me/Mehdi_ds_KH)

---

## 📝 License

This project is open source and available under the [MIT License](LICENCE).

---

## 🙏 Acknowledgments

- Built as part of my self-taught developer journey
- Inspired by modern task management tools
- Thanks to the React, TypeScript, and Vite communities
- Chart.js for beautiful data visualization

---

<div align="center">

**⭐ If you found this project helpful, feel free to fork and experiment!**

Made with ☕ and 🎵 by [Mehdi Khorshidi](https://github.com/Mehdi-dev-sudo)

</div>
