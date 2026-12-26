# Agent Context & Handoff Guide (`Scoops`)

If you are an AI agent picking up work in this repository, read [`MASTER_PLAN.md`](./MASTER_PLAN.md) first. It contains the full architecture, curriculum, UI/UX specification, interactive add-ons, and Cloudflare Pages deployment design.

## Key Non-Negotiable Rules

1. **Preserve Existing Folders:** Do not modify or delete existing study folders (`Backend/`, `Docker/`, `GenAI/`, `Redis/`, `mongoDB/`, `oops/`, `openCV/`, `rabbitmq/`, `Typescript/`, `mcp/`, `git-cheat-sheet.pdf`).
2. **Per-Subject Directories & Path Routing:**
   - Each subject (`os/`, `cn/`, `dbms/`, `sql/`, `dsa/`) lives in its own top-level folder and builds with `base: '/<subject>/'`.
   - `portal/` builds the root `/` hub.
   - `scripts/build-pages.mjs` combines `portal/` and all subject builds into a single `dist/` for **Cloudflare Pages** deployment under one domain.
3. **UI, Theme & Layout (`packages/core/`):**
   - **No top subject-switcher pills** (`OS / CN / DBMS / SQL / DSA`) in the header—each subject route stays clean and focused on itself.
   - **Spacious 2-Zone Editorial Layout:** Collapsible left syllabus sidebar (`264px` on desktop, drawer on mobile) + roomy centered main canvas (`max-w-4xl`), never a cramped 3-column squeeze.
   - **Approved Theme:** Warm **Espresso & Terracotta** (Dark default) + **Warm Paper & Terracotta** (Light mode), inspired by `https://os-visualized.com/#/what-is-an-os/1`.
   - **Bundled Fonts:** Bundle `@fontsource-variable/inter` and `@fontsource/jetbrains-mono` locally (`14px`–`15px` comfortable prose, `1.65`–`1.75` line-height, `tabular-nums`).
   - **Global Search (`Ctrl+K`):** Placed cleanly on the **right** of the header (never center-top, never colliding).
   - **Tables & Math:** Always render tabular data as **proper UI tables**; keep math **abstract and intuitive** unless strictly needed.
4. **Visuals & Animation Rules:**
   - Dynamic concepts must use **true 3D isometric scenes** (`Three.js` / `@react-three/fiber` or 3D isometric engine) running as **continuous, infinitely looping timed animations** (click to pause/resume). **Do not** add `Prev / Next` buttons or `1 / 4` step counters to visuals.
   - Render live state labels as **crisp HTML HUD overlays**, never blurry small canvas `fillText`.
   - Static/structural concepts (e.g., OSI vs TCP/IP stack, PCB layout, truth tables) stay clean and static.
5. **Progress Tracking (`localStorage`):**
   - Tracked at the leaf (sub-subtopic) level in `localStorage` (`scoops_progress_v1`) and **auto-rolls up** to subtopics, topics, and subjects. (No bookmark flag, no JSON export/import.)
6. **Required Subtopic Add-Ons:**
   - **Every subtopic** ends with **exactly 3 MCQs** (3 options each, 1 correct answer, very short explanation reason; 1 interview question + 2 general concept questions).
   - **SQL (`/sql`)** includes an in-browser `sql.js` runner backed by a small 3-table dataset (`employees`, `departments`, `orders`) with **2 inline practice questions per subtopic** right in the page flow.
   - **DSA (`/dsa`)** focuses on SDE/LeetCode-aligned famous algorithms (no CP-only bloat) and tags relevant **LeetCode problems** per subtopic.
7. **Original Readable Theory:**
   - Never copy-paste dry textbook matter. Pair visuals with original, story-oriented intuition and formal technical definitions ("visuals justify theory, theory justifies visuals"). Core theory writing/polishing is treated as a dedicated final pass.

## Current Status
- **Phase 0 (Planning & UI/Theme Alignment):** Complete. `MASTER_PLAN.md` and `AGENTS.md` are up to date and committed.
- **Next:** Ready to start **Phase 1** (scaffold `package.json` workspaces, `packages/core/`, `portal/`, `scripts/build-pages.mjs`, and the first subject `/os` or `/cn`).
