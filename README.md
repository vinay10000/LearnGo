# LevelUpGo

Interactive Go (Golang) learning platform built with Next.js (App Router), TypeScript, Tailwind CSS, and Monaco Editor.

## Features
- **Dark Navy Design System**: `#061320` background, `#091928`–`#0c2033` surfaces, `#16324a` borders, and Go Cyan (`#00ADD8` / `#38bdf8`) accents with `Inter` and `JetBrains Mono`.
- **Go Developer Roadmap (`~/dashboard`)**: 6 collapsible levels covering all 37 modules, progress bars, and Side Tracks.
- **Split-Pane Lesson Workspace**: Resizable 50/50 workspace with Markdown + bordered tables on the left, clickable dot pagination, and Monaco Go editor + `OUTPUT`/`TESTS` console on the right.
- **Command Palette (`⌘K`)**: Instant search across modules and lessons.
- **Live Go Execution (`/api/run` & `/api/format`)**: Runs via local `go` / `gofmt` when installed, or automatically falls back to the official Go Playground API (`https://go.dev/_/compile` and `https://go.dev/_/fmt`).

## Local Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
"# LearnGo" 
