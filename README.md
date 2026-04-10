# 🧩 Sudoku Solutions

A beautiful, feature-rich online Sudoku solver and helper built with Next.js, TypeScript, and Tailwind CSS.

![GitHub Pages](https://img.shields.io/badge/deploy-GitHub%20Pages-blue)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

## ✨ Features

- **Sudoku Solver** — Instantly solve any valid Sudoku puzzle
- **Hint System** — Get step-by-step hints to learn solving techniques
- **Candidate/Pencil Marks** — Auto-generate and toggle candidates for each cell
- **Difficulty Rating** — Rate puzzle difficulty using multiple solving techniques
- **Step-by-Step Solving** — Watch the solver work through the puzzle one step at a time
- **Validation** — Check your solution for errors and conflicts
- **Save & Load** — Save puzzles to browser storage and load them later
- **Preferences** — Customize highlighting, animation, and display settings
- **Print Support** — Print puzzles with a clean, optimized layout
- **Sample Puzzles** — Try built-in puzzles at various difficulty levels
- **FAQ & Comments** — Built-in FAQ section and comment system
- **Fully Responsive** — Works beautifully on desktop, tablet, and mobile
- **Web Worker** — Heavy computations run off the main thread for smooth UI

## 🛠 Tech Stack

- **Framework:** Next.js 16 (Static Export)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4 + Glass-morphism
- **Components:** React 19
- **Icons:** Lucide React
- **Computation:** Web Workers (non-blocking UI)

## 🚀 Getting Started

```bash
# Install dependencies
bun install

# Run development server
bun run dev

# Build for production
bun run build
```

## 📁 Project Structure

```
src/
├── app/
│   ├── globals.css          # Global styles + animations
│   ├── layout.tsx           # Root layout with metadata
│   └── page.tsx             # Main Sudoku page
├── components/
│   ├── sudoku/
│   │   ├── sudoku-grid.tsx      # 9x9 interactive grid
│   │   ├── function-panel.tsx   # Solver controls & buttons
│   │   ├── number-pad.tsx       # Mobile number input pad
│   │   ├── preferences-dialog.tsx
│   │   ├── save-dialog.tsx
│   │   ├── load-dialog.tsx
│   │   ├── seed-dialog.tsx
│   │   ├── faq-section.tsx
│   │   ├── comment-section.tsx
│   │   ├── cookie-consent.tsx
│   │   └── site-menu.tsx
│   └── ui/                     # shadcn/ui components
├── lib/
│   ├── sudoku-solver.ts     # Solving algorithms
│   ├── sudoku-puzzles.ts    # Sample puzzle data
│   ├── sudoku-types.ts      # TypeScript type definitions
│   ├── sudoku-store.ts      # State management
│   └── sudoku-worker-bridge.ts  # Web Worker communication
public/
└── sudoku-worker.js         # Web Worker for heavy computation
```

## 🌐 Live Demo

Hosted on GitHub Pages: [sujitbhai7710.github.io/sudoku-solutions](https://sujitbhai7710.github.io/sudoku-solutions)

## 📄 License

MIT
