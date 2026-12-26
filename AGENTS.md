# Agent Context & Handoff Guide (`Scoops`)

If you are an AI agent picking up work in this repository, read [`MASTER_PLAN.md`](./MASTER_PLAN.md) first. It contains the full architecture, curriculum, UI/UX specification, interactive add-ons, and Cloudflare Pages deployment design.

## Key Non-Negotiable Rules

1. **Preserve Existing Folders:** Do not modify or delete existing study folders (`Backend/`, `Docker/`, `GenAI/`, `Redis/`, `mongoDB/`, `oops/`, `openCV/`, `rabbitmq/`, `Typescript/`, `mcp/`, `git-cheat-sheet.pdf`).
2. **Per-Subject Directories & Path Routing:**
   - Each subject (`os/`, `cn/`, `dbms/`, `sql/`, `dsa/`) lives in its own top-level folder and builds with `base: '/<subject>/'`.
   - `portal/` builds the root `/` hub.
   - `scripts/build-pages.mjs` combines `portal/` and all subject builds into a single `dist/` for **Cloudflare Pages** deployment under one domain.
3. **Shared UI & Progress Store (`packages/core/`):**
   - Synchronized 3-zone workbench UI (responsive for Desktop & Mobile), zero UI compromise.
   - Global search (`Ctrl+K`) must sit cleanly on the **left or right**, never center-top.
   - Tables must always be rendered as **proper UI tables**; keep math **abstract and intuitive** unless strictly needed.
   - Progress is tracked at the leaf (sub-subtopic) level in `localStorage` (`scoops_progress_v1`) and **auto-rolls up** to subtopics, topics, and subjects. (No bookmark flag or JSON export/import needed.)
4. **Required Subtopic Add-Ons:**
   - **Every subtopic** ends with **exactly 3 MCQs** (3 options each, 1 correct answer, very short explanation reason; 1 interview question + 2 general concept questions).
   - **SQL (`/sql`)** includes an in-browser `sql.js` runner backed by a small 2–3 table dataset with **2 inline practice questions per subtopic** right in the page flow.
   - **DSA (`/dsa`)** tags relevant **LeetCode problems** per subtopic.
5. **Visual-First + Original Readable Theory:**
   - Never copy-paste dry textbook matter. Pair interactive 2D/3D visuals with original, story-oriented intuition and formal technical definitions ("visuals justify theory, theory justifies visuals").

## Current Status
- **Phase 0 (Planning):** Complete (`MASTER_PLAN.md` updated to v2).
- **Next:** Awaiting user's final confirmation on the syllabus to begin Phase 1.
