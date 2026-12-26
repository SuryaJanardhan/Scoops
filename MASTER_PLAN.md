# Scoops Learning Platform — Master Plan v2 (Approved Scope)

> **Status:** Updated per user feedback (Phase 0). Ready for final syllabus review before Phase 1 implementation.

---

## 1. Core Vision & Non-Negotiable Rules

- **Subjects (5 Initial Folders):**
  1. **Operating Systems** (`/os`)
  2. **Computer Networks** (`/cn`)
  3. **DBMS** (`/dbms`)
  4. **SQL** (`/sql`)
  5. **Data Structures & Algorithms** (`/dsa`)
  *(Extensible: new subjects can be added later as separate folders.)*
- **Deployment:** Single **Cloudflare Pages** deployment under one domain (e.g., `www.learning.com`), serving `/` (hub) and `/os`, `/cn`, `/dbms`, `/sql`, `/dsa`.
- **Pedagogy & Writing Style:**
  - **Beginner → Expert** (University CS + SDE Interview ready, without textbook bloat).
  - **Original, readable, story-oriented theory** + crisp **Formal Technical Definitions** (*never copy-pasted textbook walls*). Note: Core theory writing/polishing is treated with utmost care as a dedicated final pass alongside visuals.
  - **Visual-First:** *"Visuals justify the theory, and theory justifies the visuals."* Mix of **2D interactive steppers** and **3D isometric scenes** (Three.js) where helpful.
- **Strict UI & Formatting Standards:**
  - **Zero UI compromise:** Neat, clean, responsive on both **Desktop** and **Mobile**.
  - **Tables:** Whenever tabular data, comparisons, schedules, or truth tables are needed, **always render proper UI tables**—never ambiguous prose or ASCII lists.
  - **Math:** Keep math **abstract and intuitive**; only include formulas when strictly necessary, never deep/heavy proofs.
  - **Search (`Ctrl+K`):** Placed cleanly on the **left or right** (sidebar or right utility cluster)—**never** as a center-top search bar.

---

## 2. Repository & Cloudflare Pages Architecture

```text
Scoops/
├── AGENTS.md                  # Agent handoff & non-negotiable rules
├── MASTER_PLAN.md             # This file (full context, UI spec & syllabus)
├── packages/
│   └── core/                  # Shared workbench UI, sidebar index, localStorage progress,
│                              # search, stepper, MCQ widget, 2D/3D visual primitives
├── portal/                    # Root hub at "/" (links to all 5 subjects + overall progress)
├── os/                        # Operating Systems  -> dist/os/
├── cn/                        # Computer Networks  -> dist/cn/
├── dbms/                      # DBMS               -> dist/dbms/
├── sql/                       # SQL                -> dist/sql/
├── dsa/                       # DSA                -> dist/dsa/
├── scripts/
│   └── build-pages.mjs        # Builds portal + all subjects into unified dist/ + _redirects
└── package.json               # React + Vite + TypeScript + Tailwind workspace
```

- Existing repo folders (`Backend/`, `Docker/`, `GenAI/`, `Redis/`, `mongoDB/`, `oops/`, `openCV/`, `rabbitmq/`, `Typescript/`, `mcp/`, `git-cheat-sheet.pdf`) remain **untouched**.
- Shared origin means `localStorage` progress (`scoops_progress_v1`) is shared seamlessly across `/`, `/os`, `/cn`, `/dbms`, `/sql`, and `/dsa`.

---

## 3. UI/UX & Interactive Features

### Desktop & Mobile Layout (Spacious 2-Zone Editorial Workbench)
- **Top Header (56px, Non-Colliding):**
  - Left: Mobile sidebar toggle (`☰`) + Subject isometric cube mark + Subject title (e.g., `Computer Networks`). **No top subject-switcher pills** (`OS / CN / DBMS / SQL / DSA`) — users switch subjects via URL path (`/os`, `/cn`, `/dbms`, `/sql`, `/dsa`) or the `/` root hub.
  - Right: Compact Search trigger (`Ctrl+K`) + Light/Dark theme toggle. Never center-top.
- **Left Collapsible Index Sidebar (`264px` on desktop, slide-over drawer on mobile):**
  - Hierarchical **Topic → Subtopic → Sub-subtopic** tree with **tri-state checkboxes** (Unchecked / Partial `2/3` / Auto-checked when all children complete) + pinned `Progress` bar at bottom.
- **Main Spacious Editorial Canvas (`max-w-4xl` centered, generous padding):**
  1. **Lesson Header:** Topic/Subtopic breadcrumb, crisp title, 1-line summary.
  2. **Full-Width 3D Isometric Visual Stage:** Clean open canvas with crisp **HTML state HUD bar** above it (never blurry canvas `fillText`).
  3. **Balanced 2-Column Reading Grid:** Left = **Story Intuition** (`15px`, `1.7` line-height); Right = **Formal Technical Definition** + concise key takeaways.
  4. **Proper UI Tables:** Always rendered as clean HTML tables with generous cell padding.
  5. **Subtopic Mastery Check + Subject-Specific Add-Ons** cleanly below.

### Required Interactive Add-Ons
1. **Fixed 3-MCQ Mastery Check (End of Every Subtopic):**
   - **Exactly 3 MCQs** per subtopic.
   - **Exactly 3 options** per question, **only 1 correct answer**.
   - **1 Interview Question + 2 Generalized Concept Questions** covering the subtopic.
   - Selecting an answer reveals a **very short, crisp reason** explaining why the correct answer is right.
2. **In-Browser SQL Runner (`sql.js` WASM) in `/sql`:**
   - Uses a **very small, shared 2–3 table dataset** (e.g., `employees`, `departments`, `orders`).
   - **2 inline SQL practice questions per subtopic**, embedded directly in the page flow (2 compact interactive boxes: query editor + live result table), **not** a separate heavy page.
3. **LeetCode Problem Tags in `/dsa`:**
   - Each DSA subtopic displays **tagged LeetCode practice problems** (Title, Difficulty badge, and link) for hands-on follow-up.
4. **Excluded Features (Per User):**
   - No "Needs Review" bookmark flag.
   - No JSON progress export/import.

---

## 3.5. Visual Motion Policy & Approved Theme System

### Intentional Motion & 3D Rule (*Infinite Loop When Dynamic, Static When Structural*)
- **True 3D Isometric Visuals:** Dynamic concepts use **real 3D isometric scenes** (Three.js / `@react-three/fiber` or depth-sorted 3D isometric engine) inspired by `https://os-visualized.com/#/what-is-an-os/1`.
- **Infinite Continuous Looping (No `Prev / Next` or `1 / 4` Counters):** Dynamic animations (e.g., TCP 3-way handshake packet flight, CPU scheduling queues, context switch, TLB/page fault, B+ Tree splits, Dijkstra) run as **smooth, continuous, infinitely looping timed animations** (click stage to pause/resume).
- **Clean Static Visuals:** Structural/taxonomic concepts (e.g., TCP/IP vs OSI stack layers, PCB memory layout, RAID comparison, SQL `NULL` truth table) stay clean and static (click-to-inspect).

### Approved Theme & Color System (Warm Espresso / Paper & Terracotta)
- **Dark Mode (Default — Warm Espresso & Terracotta):**
  - App Background: `#1A1817` · Surface/Cards: `#211E1C` · Sunken: `#282422` · Borders: `#2F2B28` / `#3A3430`
  - Text: `#EBE4DE` (body), `#F6F1EC` (strong), `#B0A79F` (muted)
  - Accent: `#D6744A` (terracotta), `#E8865A` (strong), `#47281C` (wash)
- **Light Mode (Warm Paper & Terracotta):**
  - App Background: `#FEF4EC` · Surface/Cards: `#FEF7F1` · Sunken: `#F8E9DD` · Borders: `#E9DED5` / `#EADAD0`
  - Text: `#24211F` (body), `#12100E` (strong), `#5C5652` (muted)
  - Accent: `#A85128` (burnt terracotta), `#873D1B` (strong), `#FAD4BE` (wash)
- **Typography (Bundled Locally via `@fontsource`):**
  - Sans: `@fontsource-variable/inter` (with `tabular-nums`, `14px`–`15px` comfortable prose)
  - Mono: `@fontsource/jetbrains-mono` (code, SQL, registers, Big-O)

---

## 4. Complete Syllabus (Topic → Subtopic → Sub-subtopic)

### Subject 1: Operating Systems (`/os`)
1. **Foundations**
   - *OS Basics:* What is an OS? · Hardware & Interrupts · Dual-Mode Execution (User vs Kernel) & System Calls
   - *OS Architectures:* Monolithic vs Microkernel vs Hybrid
2. **Processes & Threads**
   - *Process Internals:* What is a Process & Memory Layout · Process Control Block (PCB) · Process States & Context Switching
   - *Process Lifecycle & IPC:* `fork()`, `exec()`, `wait()` & Zombies/Orphans · Inter-Process Communication (Pipes, Shared Memory, Message Queues)
   - *Threads:* Threads vs Processes · User vs Kernel Threads & Thread Pools
3. **CPU Scheduling**
   - *Non-Preemptive & Preemptive Basics:* Scheduling Metrics (Turnaround, Waiting, Response) · FCFS & Convoy Effect · SJF & SRTF
   - *Fairness & Multi-Level Queues:* Round Robin & Time Quantum · Priority Scheduling & Starvation/Aging · Multilevel Feedback Queue (MLFQ)
4. **Concurrency & Deadlocks**
   - *Synchronization Primitives:* Race Conditions & Critical Section · Mutexes, Spinlocks & Atomic Ops · Semaphores & Condition Variables
   - *Classic Problems & Deadlocks:* Producer-Consumer & Dining Philosophers · Deadlock Conditions (Coffman) · Prevention, Avoidance (Banker's Algorithm) & Detection
5. **Memory Management**
   - *Contiguous Allocation:* Address Spaces & Address Binding · Internal vs External Fragmentation (First/Best/Worst Fit)
   - *Paging & TLB:* Paging & Page Tables · Translation Lookaside Buffer (TLB) · Multi-Level & Inverted Page Tables
   - *Virtual Memory:* Demand Paging & Page Faults · Page Replacement (FIFO, OPT, LRU, Clock) · Thrashing & Working Set
6. **Storage, I/O & File Systems**
   - *I/O & Disks:* Device Drivers & DMA · Disk Scheduling (FCFS, SSTF, SCAN, C-SCAN) · RAID Levels (0, 1, 5, 10)
   - *File Systems:* Files, Directories & Inodes · Block Allocation (Contiguous, Linked, Indexed) · Crash Consistency & Journaling (WAL)
7. **Virtualization & Containers**
   - *Modern Isolation:* Virtual Machines & Hypervisors (Type 1 vs Type 2) · Containers (Namespaces & cgroups)

---

### Subject 2: Computer Networks (`/cn`)
1. **Network Foundations**
   - *Core Concepts:* Circuit Switching vs Packet Switching · Network Topologies & Edge/Core
   - *Layered Models & Metrics:* OSI 7-Layer vs TCP/IP Model · Encapsulation & Decapsulation · Delay, Loss & Throughput
2. **Data Link & Local Networks**
   - *Framing & Access:* Framing & Error Detection (Parity, Checksum, CRC) · MAC Addressing & CSMA/CD vs CSMA/CA
   - *Switching & Resolution:* Switches & MAC Learning Table · VLANs · ARP (Address Resolution Protocol)
3. **Network Layer (IP & Routing)**
   - *IP Addressing:* IPv4 Structure & Classless Addressing (CIDR) · Subnetting & VLSM · IPv6 & NAT
   - *Routing:* Link-State Routing (Dijkstra) · Distance-Vector Routing (Bellman-Ford) · BGP & Autonomous Systems
4. **Transport Layer**
   - *UDP & TCP Basics:* Multiplexing/Demultiplexing & Ports · UDP Header & Use Cases · TCP Reliability & 3-Way Handshake / Teardown
   - *Flow & Congestion Control:* Sliding Window & Flow Control · Congestion Control (Slow Start, AIMD, Fast Retransmit)
5. **Application Layer & Security**
   - *Web & Naming:* DNS Resolution (Recursive & Iterative) · HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC)
   - *Security & Edge:* TLS 1.3 Handshake & HTTPS · Firewalls, Load Balancers (L4/L7) & CDNs

---

### Subject 3: DBMS (`/dbms`)
1. **Foundations & Architecture**
   - *Why DBMS:* File Systems vs DBMS · Three-Schema Architecture & Data Independence
2. **Data Modeling & Relational Algebra**
   - *ER Modeling:* Entities, Attributes & Relationships · Cardinality, Weak Entities & ER-to-Table Mapping
   - *Relational Model:* Keys (Super, Candidate, Primary, Foreign) & Integrity Constraints · Relational Algebra ($\sigma, \pi, \bowtie, \cup, -$)
3. **Schema Design & Normalization**
   - *Dependencies:* Functional Dependencies & Attribute Closure · Update, Insert & Delete Anomalies
   - *Normal Forms:* 1NF & 2NF · 3NF & BCNF · Lossless Join & Dependency Preservation
4. **Storage, Indexing & Query Processing**
   - *Storage Internals:* Slotted Pages & Heap Files · Buffer Pool Management (Pin/Unpin, LRU)
   - *Indexing:* B-Trees vs B+ Trees (Insert, Split, Scan) · Static & Extendible Hashing
   - *Query Execution:* Query Lifecycle (Parse → Optimize → Execute) · Join Algorithms (Nested Loop, Hash Join, Sort-Merge)
5. **Transactions & Concurrency Control**
   - *Transactions:* ACID Properties · Transaction States & Schedules
   - *Concurrency:* Conflict Serializability & Precedence Graphs · Two-Phase Locking (2PL & Strict 2PL) & Deadlocks · Isolation Levels & MVCC (Dirty/Non-Repeatable/Phantom Reads)
6. **Crash Recovery**
   - *Logging & Recovery:* Steal/No-Force & Write-Ahead Logging (WAL) · Checkpointing & ARIES (Analysis, Redo, Undo)

---

### Subject 4: SQL (`/sql`)
*(Every subtopic includes 2 inline runnable SQL practice questions on a small 3-table dataset: `employees`, `departments`, `orders`.)*
1. **SQL Foundations**
   - *Language & Structure:* DDL, DML, DCL, TCL · SQL Query Order of Execution (`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY`)
2. **Querying & Filtering**
   - *Filtering:* `SELECT`, `DISTINCT`, `WHERE` & Operators · `NULL` & Three-Valued Logic (`IS NULL`, `COALESCE`)
   - *Sorting & Paging:* `ORDER BY`, `LIMIT`/`OFFSET` · Keyset (Cursor) Pagination
3. **Joins & Set Operations**
   - *Joins:* `INNER JOIN` & `CROSS JOIN` · `LEFT`, `RIGHT` & `FULL OUTER JOIN` · `SELF JOIN`
   - *Set Operations:* `UNION` vs `UNION ALL` · `INTERSECT` & `EXCEPT`
4. **Aggregations & Grouping**
   - *Aggregates:* Aggregate Functions (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) · `GROUP BY` & `HAVING` (`WHERE` vs `HAVING`)
5. **Subqueries, CTEs & Window Functions**
   - *Subqueries & CTEs:* Scalar, Multi-Row & Correlated Subqueries · CTEs (`WITH`) & Recursive CTEs
   - *Window Functions:* `OVER()` & `PARTITION BY` · Ranking (`ROW_NUMBER`, `RANK`, `DENSE_RANK`) · Value Functions (`LAG`, `LEAD`, Running Totals)
6. **Performance & Real-World SQL**
   - *Optimization & Objects:* Indexes & Reading `EXPLAIN` Plans · Views, Triggers & Transactions (`COMMIT`/`ROLLBACK`)

---

### Subject 5: Data Structures & Algorithms (`/dsa`)
*(SDE & LeetCode-interview focused — all famous interview algorithms, no CP-only bloat; every subtopic tags relevant LeetCode problems.)*
1. **Foundations**
   - *Complexity & Recursion:* Time & Space Complexity (Big-O) · Recursion & Call Stack (`LeetCode: 509, 50`)
2. **Linear Data Structures**
   - *Arrays & Famous Array Algos:* Arrays & Dynamic Arrays · Two Pointers & Dutch National Flag (`LeetCode: 167, 75, 11`) · Sliding Window (`LeetCode: 3, 209`) · Prefix Sums & Kadane's Algorithm (`LeetCode: 560, 53`)
   - *Linked Lists:* Singly & Doubly Linked Lists · Floyd's Cycle Detection & Reversal (`LeetCode: 206, 141, 21`)
   - *Stacks & Queues:* Stack, Queue & Deque · Monotonic Stack & Monotonic Queue (`LeetCode: 20, 739, 239`)
3. **Hashing, Trees & Heaps**
   - *Hashing:* Hash Tables & Collision Handling · Frequency & Two-Sum Patterns (`LeetCode: 1, 49, 128`)
   - *Trees:* Binary Trees & DFS/BFS Traversals (`LeetCode: 102, 104, 226`) · Binary Search Trees (BST) & Balanced Intuition (`LeetCode: 98, 235, 230`)
   - *Heaps & Tries:* Binary Heaps, Heapify & Top-K Patterns (`LeetCode: 215, 347, 295`) · Tries / Prefix Trees (`LeetCode: 208, 211`)
4. **Graphs**
   - *Traversals & Ordering:* Graph Representations, BFS & DFS (`LeetCode: 200, 994`) · Cycle Detection & Kahn's Topological Sort (`LeetCode: 207, 210`)
   - *Shortest Paths & Connectivity:* Dijkstra & Bellman-Ford (`LeetCode: 743, 787`) · Union-Find (DSU) & MST (Kruskal / Prim) (`LeetCode: 684, 1584`)
5. **Searching & Sorting**
   - *Searching:* Binary Search & Binary Search on Answer (`LeetCode: 704, 33, 875`)
   - *Sorting:* Merge Sort, Quick Sort & Quickselect (`LeetCode: 912, 215`) · Counting & Radix Sort
6. **Algorithmic Paradigms**
   - *Greedy & Backtracking:* Greedy Interval & Choice Patterns (`LeetCode: 56, 435, 55`) · Backtracking Decision Trees (`LeetCode: 78, 46, 51`)
   - *Dynamic Programming:* 1D DP — Memoization vs Tabulation (Fibonacci, House Robber, Coin Change, LIS) (`LeetCode: 70, 198, 322, 300`) · 2D DP — Knapsack, LCS, Edit Distance, Grid Paths (`LeetCode: 62, 1143, 72, 416`)

---

### Subject 6: Docker (`/docker`)
1. **Containers & Images**
   - *Core Concepts:* Containers vs Virtual Machines · Images, Layers & Copy-on-Write
   - *Building Images:* Dockerfile & Build Cache · Multi-Stage Builds
2. **Runtime & Storage**
   - *Containers in Practice:* Container Lifecycle & Exit Codes · Volumes & Bind Mounts
3. **Networking & Compose**
   - *Multi-Container Apps:* Bridge, Host & User-Defined Networks · Docker Compose & Service Discovery

---

### Subject 7: Kubernetes (`/kubernetes`)
1. **Cluster Foundations**
   - *Architecture:* Control Plane & Worker Nodes · Pods, Labels & Selectors
2. **Workloads & Rollouts**
   - *Self-Healing Apps:* ReplicaSets & Deployments · Rolling Updates, Readiness & Liveness Probes
3. **Networking & Configuration**
   - *Traffic & Config:* Services (ClusterIP, NodePort, LoadBalancer) · Ingress & Path Routing · ConfigMaps & Secrets · Requests, Limits & Horizontal Autoscaling

### Subject 8: Backend (`/backend`)
1. **API & Server Foundations**
   - *Request Lifecycle:* REST, HTTP Methods & Status Codes · Middleware Pipelines & Error Handling
   - *Data & Persistence:* Input Validation, ORMs & Migrations · Offset vs Cursor Pagination & Filtering
2. **Security & Identity**
   - *Auth & Sessions:* Cookies, Sessions & JWTs · Password Hashing, RBAC & OAuth Basics
3. **Reliability & Scale**
   - *Production Patterns:* Idempotency Keys, Timeouts & Backoff · Rate Limiting & Cache-Aside

### Subject 9: Redis (`/redis`)
1. **Core In-Memory Model**
   - *Data Structures:* Why Redis Is Fast & Strings/TTL · Hashes, Lists, Sets & Sorted Sets
2. **Caching & Rate Limiting**
   - *Real-World Patterns:* Cache-Aside, Write-Through & Thundering Herd · Fixed Window vs Sliding Window Rate Limiting
3. **Persistence & Concurrency**
   - *Durability & Pub/Sub:* RDB Snapshots, AOF Logs & Eviction Policies · Pub/Sub, Streams & Distributed Locks

### Subject 10: RabbitMQ (`/rabbitmq`)
1. **Messaging Foundations**
   - *Core Architecture:* Async Decoupling & Producers/Queues/Consumers · Direct, Fanout, Topic & Headers Exchanges
2. **Delivery Guarantees**
   - *Reliability:* Acknowledgments, Prefetch & Fair Dispatch · Dead Letter Queues & Poison Messages
3. **Production Patterns**
   - *Scale & Resilience:* At-Least-Once Delivery & Idempotency · RabbitMQ vs Kafka: When to Use Which

### Subject 11: Git (`/git`)
1. **Snapshots & Daily Flow**
   - *Three Trees:* Working Tree, Staging Area & Repository · add -p, commit, status & diff
   - *History & Refs:* HEAD, Branches, Tags & Ways to Refer to Commits · branch, switch & stash
2. **Integrating Changes**
   - *Merge & Rebase:* Fast-Forward, 3-Way Merge & Conflicts · Rebase vs Merge & Cherry-Pick
3. **Remotes & Recovery**
   - *Safe Undo & Sync:* fetch, pull, push & Force-with-Lease · restore, revert, reset Modes & reflog

### Subject 12: Generative AI (`/genai`)
1. **Language Model Foundations**
   - *Tokens & Attention:* Tokens, Context & Next-Token Prediction · Transformers & Self-Attention
   - *Training & Decoding:* Pretraining, Instruction Tuning & Preferences · Temperature, Top-p & Decoding
2. **Building Applications**
   - *Prompts & Tools:* Prompt Design & Structured Output · Tool Calling & Validation
   - *Retrieval & Grounding:* Embeddings & Vector Similarity · Chunking & Hybrid Search · RAG, Reranking & Citations
   - *Agents & Integration:* ReAct Agents & Bounded Workflows · Model Context Protocol
3. **Quality & Production**
   - *Evaluation & Guardrails:* Guardrails, Permissions & Privacy · Evaluation Sets & Failure Analysis
   - *Serving & Adaptation:* Latency, Token Budgets & Caching · Prompting, RAG & Fine-Tuning

### Subject 13: Deep Learning (`/deep-learning`)
1. **Neural Network Foundations**
   - *Representing an Input:* Tensors, Features & Batches · Weights, Bias & ReLU
2. **Learning From Errors**
   - *Optimization:* Predictions, Softmax & Loss · Backpropagation & Gradient Descent
   - *Generalization:* Mini-Batches, Epochs & Learning Rates · Overfitting, Dropout & Validation
3. **Learning Image Features**
   - *Convolution & Transfer:* Convolution, Stride & Pooling · Transfer Learning & Fine-Tuning

### Subject 14: Computer Vision (`/computer-vision`)
1. **Image Foundations**
   - *Pixels & Geometry:* Pixels, RGB & Coordinates · Cropping, Resizing & Interpolation
2. **Classical Vision**
   - *Filters & Edges:* Kernels, Blur & Sharpening · Gradients, Sobel & Canny
   - *Masks & Regions:* Thresholding & Morphology · Connected Components & Contours
3. **Visual Recognition**
   - *Predictions & Evaluation:* Classification, Detection & Segmentation · IoU, Precision, Recall & NMS
