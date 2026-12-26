# Agent Context & Handoff Guide (`Scoops`)

If you are an AI agent picking up work in this repository, read [`MASTER_PLAN.md`](./MASTER_PLAN.md) first. It contains the full architecture, curriculum, UI/UX specification, and Cloudflare Pages deployment design.

## Key Non-Negotiable Rules

1. **Preserve Existing Folders:** Do not modify or delete existing study folders (`Backend/`, `Docker/`, `GenAI/`, `Redis/`, `mongoDB/`, `oops/`, `openCV/`, `rabbitmq/`, `Typescript/`, `mcp/`, `git-cheat-sheet.pdf`).
2. **Per-Subject Directories & Path Routing:**
   - Each subject (`os/`, `cn/`, `dbms/`, `sql/`, `dsa/`) lives in its own top-level folder and builds with `base: '/<subject>/'`.
   - `portal/` builds the root `/` hub.
   - `scripts/build-pages.mjs` combines `portal/` and all subject builds into a single `dist/` for **Cloudflare Pages** deployment under one domain.
3. **Shared UI & Progress Store (`packages/core/`):**
   - All subjects share the synchronized 3-zone workbench UI (responsive for Desktop & Mobile).
   - Progress is tracked at the leaf (sub-subtopic) level in `localStorage` (`scoops_progress_v1`) and **auto-rolls up** to subtopics, topics, and subjects.
4. **Visual-First + Story-Oriented Content:**
   - Never write dry walls of text. Every sub-subtopic must pair interactive 2D/3D visuals with story-driven intuition and formal technical definitions ("visuals justify theory, theory justifies visuals").

## Current Status
- **Phase 0 (Planning):** Complete. `MASTER_PLAN.md` is committed.
- **Next:** Begin Phase 1 once the user confirms optional features / curriculum adjustments.
