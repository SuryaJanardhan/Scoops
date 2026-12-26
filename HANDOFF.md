# Scoops — Complete Context Handoff for Next Agent

Use this document (along with [`MASTER_PLAN.md`](./MASTER_PLAN.md) and [`AGENTS.md`](./AGENTS.md)) to pick up **Phase 1** immediately with zero ambiguity.

---

## 1. What We Are Building
A visual-first, story-oriented CS learning platform inside `SuryaJanardhan/Scoops` covering **5 subjects**:
- Operating Systems (`/os`)
- Computer Networks (`/cn`)
- DBMS (`/dbms`)
- SQL (`/sql`)
- Data Structures & Algorithms (`/dsa`)

Deployed on **Cloudflare Pages** under **one domain** (e.g., `www.learning.com`), where `/` is a root hub (`portal/`) and `/os`, `/cn`, `/dbms`, `/sql`, `/dsa` are separate top-level folders built into a unified `dist/` by `scripts/build-pages.mjs`.

*(Existing folders in `Scoops/` — `Backend/`, `Docker/`, `GenAI/`, `Redis/`, `mongoDB/`, `oops/`, `openCV/`, `rabbitmq/`, `Typescript/`, `mcp/`, `git-cheat-sheet.pdf` — MUST NOT be modified or deleted.)*

---

## 2. Exact Tech Stack & Architecture
- **Frontend:** React + Vite + TypeScript + Tailwind CSS (npm/pnpm workspaces).
- **Fonts (Local Bundle):** `@fontsource-variable/inter` + `@fontsource/jetbrains-mono` (no external Google Fonts CDN dependency).
- **3D Visuals:** `three` / `@react-three/fiber` (or custom 3D isometric WebGL/Canvas engine) inspired by `https://os-visualized.com/#/what-is-an-os/1`.
- **SQL Runner:** `sql.js` (WASM SQLite) in `/sql` with a small 3-table dataset (`employees`, `departments`, `orders`).
- **Progress Store:** `localStorage` (`scoops_progress_v1`) shared across the single domain.

---

## 3. Hard-Won UI, Theme & Visual Rules (Do Not Violate)
1. **Approved Color Palette (Warm Espresso / Paper & Terracotta):**
   - **Dark (Default):** `#1A1817` bg · `#211E1C` surface · `#282422` sunken · `#2F2B28` / `#3A3430` borders · `#EBE4DE` / `#F6F1EC` text · `#D6744A` terracotta accent.
   - **Light:** `#FEF4EC` bg · `#FEF7F1` surface · `#F8E9DD` sunken · `#E9DED5` / `#EADAD0` borders · `#24211F` / `#12100E` text · `#A85128` terracotta accent.
2. **Header:**
   - **NO subject-switcher pills** (`OS / CN / DBMS / SQL / DSA`) in the top bar. Each subject route stays clean and focused on itself.
   - Left: Mobile sidebar toggle + isometric cube logo + Subject title.
   - Right: Compact Search button (`Ctrl K`) + Light/Dark toggle. Never center-top, never colliding.
3. **Layout (Spacious 2-Zone Editorial Workbench):**
   - Collapsible left syllabus sidebar (`264px` on desktop, slide-over drawer on mobile) with **tri-state auto-rollup checkboxes** (checking all sub-subtopics auto-checks the parent subtopic → topic → subject) + pinned `Progress` bar at bottom.
   - Roomy centered main canvas (`max-w-4xl`), NOT a cramped 3-column squeeze.
   - Comfortable `14px`–`15px` prose (`1.65–1.75` line-height), `tabular-nums`.
4. **Visuals & Motion:**
   - Dynamic concepts use **true 3D isometric scenes** running as **continuous, infinitely looping timed animations** (click to pause/resume).
   - **NO `Prev / Next` buttons** and **NO `1 / 4` step counters** on the visual stage.
   - Live state readouts go in a **crisp HTML HUD bar** above the 3D canvas (never blurry small canvas `fillText`).
   - Static/structural concepts (e.g., OSI vs TCP/IP stack, PCB layout, truth tables) stay clean and static.
5. **Tables & Math:**
   - Always render comparisons/schedules/truth tables as **proper HTML UI tables**.
   - Keep math **abstract and intuitive** unless strictly necessary.

---

## 4. Required Content & Subtopic Add-Ons
- **Syllabus:** Follow the full Topic → Subtopic → Sub-subtopic curriculum in [`MASTER_PLAN.md`](./MASTER_PLAN.md).
- **Fixed 3 MCQs per Subtopic:** Exactly 3 questions (1 interview + 2 general concept), 3 options each, 1 correct answer, with a very short explanation reason.
- **SQL (`/sql`):** 2 inline runnable SQL practice boxes per subtopic right in the page flow, backed by the 3-table dataset.
- **DSA (`/dsa`):** Famous SDE/LeetCode-aligned algorithms (no CP-only bloat) + tagged LeetCode problems per subtopic.
- **Excluded:** No "Needs Review" bookmark flag; no JSON progress export/import.
- **Writing Style:** Original, readable, story-oriented intuition + formal technical definitions (never copy-pasted textbook walls). Core theory polishing is a dedicated final pass.

---

## 5. Recommended Phase 1 Execution Order
1. Initialize root `package.json` workspaces + `packages/core/` (theme tokens, `@fontsource` fonts, 2-zone responsive shell, auto-rollup `localStorage` progress store, `Ctrl+K` search modal, 3-MCQ component, proper table primitives).
2. Create `portal/` (`/`) + `scripts/build-pages.mjs` + `dist/_redirects` for Cloudflare Pages.
3. Build the first subject (e.g. `os/` or `cn/`) end-to-end with real 3D isometric looping visuals, verify on desktop & mobile, then replicate across the remaining subjects (`dbms/`, `sql/` with `sql.js`, `dsa/` with LeetCode tags).
