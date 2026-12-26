# Scoops Learning Platform — Master Plan & Project Context

> **Status:** Planning Complete (Phase 0). Awaiting user confirmation on curriculum tweaks & optional features before starting Phase 1 implementation.

---

## 1. Core Vision & User Requirements

- **Goal:** Build a visual-first, story-oriented CS learning platform for 5 core subjects:
  1. **Operating Systems** (`/os`)
  2. **Computer Networks** (`/cn`)
  3. **DBMS** (`/dbms`)
  4. **SQL** (`/sql`)
  5. **Data Structures & Algorithms** (`/dsa`)
  *(Extensible: additional subjects may be added later as new folders.)*
- **Deployment Target:** **Cloudflare Pages** under a single domain (e.g., `www.learning.com`), where each subject is served via path-based routing (`/os`, `/cn`, `/dbms`, `/sql`, `/dsa`) and `/` is a unified learning hub.
- **Content & Pedagogy:**
  - **Beginner → Expert** coverage: detailed enough for University CS & SDE/Tech Interviews, without unnecessary textbook bloat.
  - **Story-oriented narrative + Formal Technical Definitions**: engaging, readable explanations connecting concepts like a story, paired with exact technical definitions for every topic, subtopic, and sub-subtopic.
  - **Visual-First Philosophy**: *"Visuals justify the theory, and theory justifies the visuals."* Inspired by `https://os-visualized.com/#/what-is-an-os/1`, using a **mix of 2D interactive steppers and 3D isometric scenes** where helpful.
- **UI/UX:**
  - Neat, clean, distraction-free, and **fully responsive** for both **Desktop** and **Mobile**.
  - Easy navigation, clear visibility, light/dark theme toggle, and `Ctrl+K` search.
- **Progress Tracking:**
  - Hierarchical index (**Topic → Subtopic → Sub-subtopic**) with checkboxes at the leaf (sub-subtopic) level.
  - **Auto-rollup:** When all sub-subtopics under a subtopic are checked, the parent subtopic auto-checks (and same up to Topic & Subject). Partial completion displays `completed/total` + progress bar.
  - **Browser Persistence:** Saved in `localStorage` (shared across `/`, `/os`, `/cn`, `/dbms`, `/sql`, `/dsa` since all live under the same domain).

---

## 2. Repository & Cloudflare Pages Architecture

- **Tech Stack:** React + Vite + TypeScript + Tailwind CSS (with SVG/Canvas for 2D steppers and Three.js / React Three Fiber where 3D isometric scenes add clarity).
- **Monorepo Layout** (preserving existing `Backend/`, `Docker/`, `GenAI/`, etc. in `Scoops/`):

```text
Scoops/
├── AGENTS.md                  # Agent handoff & architecture rules
├── MASTER_PLAN.md             # This file (full context & curriculum)
├── packages/
│   └── core/                  # Shared workbench UI, sidebar index, localStorage progress store,
│                              # Ctrl+K search, stepper controls, 2D/3D visual primitives
├── portal/                    # Root hub at "/" (links to all 5 subjects + overall progress)
├── os/                        # Operating Systems  -> builds to dist/os/
├── cn/                        # Computer Networks  -> builds to dist/cn/
├── dbms/                      # DBMS               -> builds to dist/dbms/
├── sql/                       # SQL                -> builds to dist/sql/
├── dsa/                       # DSA                -> builds to dist/dsa/
├── scripts/
│   └── build-pages.mjs        # Builds portal + all subjects into unified dist/ + SPA redirects
└── package.json               # Workspace root
```

### Cloudflare Pages Routing
- Each subject has its own directory and `vite.config.ts` with `base: '/<subject>/'` (e.g., `/os/`, `/cn/`, `/dbms/`, `/sql/`, `/dsa/`).
- `scripts/build-pages.mjs` builds `portal/` into `dist/` and each subject into `dist/<subject>/`.
- `dist/_redirects` handles SPA deep-link fallbacks per subpath (e.g., `/os/* /os/index.html 200`).
- **Adding a new subject:** Create `<new-subject>/`, configure `base: '/<new-subject>/'`, register it in `portal/` and `scripts/build-pages.mjs`.

---

## 3. UI/UX & Responsive Workbench Spec

### Desktop (3-Zone Synchronized Workbench)
1. **Top Navigation Bar:** Hub icon (`/`), Subject Switcher pills (`OS`, `CN`, `DBMS`, `SQL`, `DSA`), `Ctrl+K` Search, Subject Progress Pill (`14 / 52`), Light/Dark theme toggle.
2. **Left Collapsible Index Sidebar:** Hierarchical tree (`Topic → Subtopic → Sub-subtopic`) with tri-state checkboxes (unchecked / partial `2/5` / auto-checked), plus filter tabs (`All`, `Incomplete`, `Bookmarked`).
3. **Split Main Stage:**
   - **Visual Stage (60%):** Interactive 2D SVG/Canvas or 3D Isometric scene with `Play/Pause (Space)`, `Prev (←)`, `Next (→)`, `Replay (R)`, Speed (`0.5x`, `1x`, `2x`), and interactive controls.
   - **Synchronized Story & Definition Rail (40%):** Step indicator (`Step 2 of 6`) synced 1-to-1 with the visual frame, **Story Intuition**, **Formal Technical Definition**, and collapsible **Code / Formula / Interview Tip**.

### Mobile
- Sticky compact header + slide-over **Index Drawer** (full checkbox tree & progress).
- **Vertical Stack:** Visual Stage pinned cleanly at top with thumb-friendly `Prev / Play / Next` bar + scrollable Story & Definition cards below.

---

## 4. Hierarchical Progress Schema (`localStorage`)

- Key: `scoops_progress_v1`
- Stores leaf completion IDs (e.g., `os/foundations/what-is-an-os/dual-mode`) and optional bookmarks.
- Pure helper functions compute parent subtopic, topic, subject, and global completion counts & boolean `isComplete` states automatically.

---

## 5. Content & Visualization Formula (Per Sub-Subtopic)

1. **The Story Hook:** Real-world analogy introducing the problem before jargon.
2. **Step-by-Step Visual Walkthrough:** Animated state transitions synchronized with the explanation rail.
3. **Technical Definition & Mechanics:** Exact CS terminology, formulas, and trade-offs.
4. **Interactive Sandbox** (where applicable): Tweak parameters and watch the visual react live.

---

## 6. Complete 5-Subject Curriculum & Visualization Index

### 1. Operating Systems (`/os`)
- **01. Foundations:** What is an OS? (3D Isometric: Apps ↔ OS ↔ Hardware) · Hardware & Interrupts (Interrupt vector & trap cycle) · Dual-Mode Execution (Privilege rings & syscall gate) · OS Architectures (Monolithic vs Microkernel vs Hybrid)
- **02. Processes & Threads:** Process & PCB (Memory layout + PCB inspector) · Process States & Context Switch (5-state diagram + register save/restore) · Process Creation (`fork`, `exec`, `wait`, CoW) · Threads vs Processes & Multithreading Models
- **03. CPU Scheduling:** Scheduling Metrics · FCFS, SJF & SRTF (Interactive Gantt simulator) · Round Robin & Priority Scheduling (Quantum slider) · MLFQ (Multi-tier demotion & boost)
- **04. Concurrency & Deadlocks:** Race Conditions & Critical Section · Mutexes, Spinlocks & Semaphores · Classic Problems (Producer-Consumer, Readers-Writers, Dining Philosophers) · Deadlocks & Banker's Algorithm (RAG cycle detector + safe-sequence stepper)
- **05. Memory Management:** Address Spaces & Fragmentation (First/Best/Worst fit) · Paging & Address Translation (3D Isometric MMU → Page Table → Physical Frame) · TLB & Multi-Level Page Tables · Page Replacement & Thrashing (FIFO, LRU, Optimal, Clock + Working Set)
- **06. Storage, I/O & File Systems:** Disk Scheduling (FCFS, SSTF, SCAN, C-SCAN arm sweep) · File System Internals (Inodes, direct/indirect blocks) · Crash Consistency & Journaling (WAL replay)
- **07. Virtualization & Containers:** VMs vs Containers (Hypervisor vs Namespaces & cgroups)

### 2. Computer Networks (`/cn`)
- **01. Network Foundations:** Circuit vs Packet Switching · OSI & TCP/IP Models (3D Isometric encapsulation/decapsulation) · Delay, Loss & Throughput
- **02. Data Link & Local Networks:** Framing, CRC & MAC (CSMA/CD vs CSMA/CA) · Switches, VLANs & ARP (MAC learning & ARP broadcast)
- **03. Network Layer (IP & Routing):** IPv4, CIDR & Subnetting (Interactive bitmask splitter) · IPv6 & NAT · Routing Algorithms (Dijkstra & Bellman-Ford stepper) · BGP & Autonomous Systems
- **04. Transport Layer:** UDP vs TCP · TCP 3-Way Handshake & Teardown · Sliding Window & Flow Control · Congestion Control (Live `cwnd` sawtooth: Slow Start, AIMD, Fast Retransmit)
- **05. Application Layer & Security:** DNS Resolution (Root → TLD → Authoritative) · HTTP/1.1, HTTP/2 & HTTP/3 (QUIC) · TLS 1.3 Handshake & HTTPS · Firewalls, Load Balancers & CDNs

### 3. DBMS (`/dbms`)
- **01. Foundations & Architecture:** File Systems vs DBMS · Three-Schema Architecture & Data Independence
- **02. Data Modeling & Relational Algebra:** ER & Enhanced ER Diagrams · Relational Algebra ($\sigma, \pi, \bowtie, \cup, -$)
- **03. Schema Design & Normalization:** Functional Dependencies & Keys · Normal Forms (1NF → 2NF → 3NF → BCNF)
- **04. Storage, Indexing & Query Processing:** Slotted Pages & Buffer Pool · B-Trees & B+ Trees (Interactive Insert/Delete/Split/Scan) · Static & Extendible Hashing · Query Execution & Join Algorithms
- **05. Transactions & Concurrency Control:** ACID Properties · Serializability & Precedence Graphs · Locking (2PL, Strict 2PL, Deadlocks) · Isolation Levels & MVCC
- **06. Crash Recovery:** Steal/No-Force & WAL · ARIES Recovery (Analysis → Redo → Undo)

### 4. SQL (`/sql`)
- **01. SQL Foundations:** DDL, DML, DCL, TCL · Order of Execution (`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY`)
- **02. Querying & Filtering:** `SELECT`, `WHERE`, `NULL` Three-Valued Logic · Sorting, `LIMIT`/`OFFSET` & Keyset Pagination
- **03. Joins & Set Operations:** `INNER`, `LEFT`, `RIGHT`, `FULL`, `CROSS`, `SELF` Joins (Venn + row-matching matrix) · `UNION`, `UNION ALL`, `INTERSECT`, `EXCEPT`
- **04. Aggregations & Grouping:** `GROUP BY` & `HAVING` (Bucket-sorting animation)
- **05. Subqueries, CTEs & Window Functions:** Correlated vs Non-Correlated Subqueries · CTEs & Recursive CTEs · Window Functions (`OVER`, `PARTITION BY`, `ROW_NUMBER`, `RANK`, `DENSE_RANK`, `LAG`/`LEAD`)
- **06. Performance & Real-World Patterns:** Indexes & `EXPLAIN` Plans · Views, Materialized Views, Triggers & Transactions

### 5. Data Structures & Algorithms (`/dsa`)
- **01. Foundations:** Time & Space Complexity (Big-O) · Recursion & Call Stack
- **02. Linear Data Structures:** Arrays, Two Pointers & Sliding Window · Prefix Sums & Kadane's Algorithm · Linked Lists · Stacks, Queues & Monotonic Stack/Queue
- **03. Trees & Heaps:** Binary Trees & Traversals (DFS/BFS) · BSTs & Balanced Trees (AVL/RB intuition) · Heaps & Priority Queues · Tries
- **04. Graphs:** Representations, BFS & DFS · Topological Sort & Cycle Detection · Shortest Paths (Dijkstra, Bellman-Ford) · Union-Find (DSU) & MST (Kruskal/Prim)
- **05. Searching & Sorting:** Binary Search & Binary Search on Answer · Merge Sort, Quick Sort & Counting/Radix Sort
- **06. Algorithmic Paradigms:** Backtracking · Greedy Algorithms · Dynamic Programming (Memoization vs Tabulation)

---

## 7. Optional Feature Pitches (Pending User Selection)

1. In-Browser Live SQL Runner (`sql.js` WASM) in `/sql`
2. "Interview Corner" toggle per subtopic
3. "Needs Review" bookmark flag in `localStorage`
4. JSON Progress Export / Import
5. Global Command Palette (`Ctrl+K`)
6. Lesson Quick-Check mini-challenges
