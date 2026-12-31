import { readCourse } from '../../packages/core/src/course-data.mjs'

export const osGroups = readCourse(`
# Processes & Threads
## Process Internals
? What makes two launches of the same executable two processes? | Each has its own execution context and address space | Each must execute a different file | Both share one instruction pointer | A process is an executing instance, with its own state.
? What can make a running thread become blocked? | Waiting for a storage read | Using its entire time slice | Waking another thread | A blocked thread cannot proceed until an event occurs.
? Why save registers on a context switch? | The old thread must resume with its prior execution state | The kernel must flush the thread's heap allocations | The OS must copy the whole address space | The register values and instruction pointer describe where execution left off.
### process-memory-layout | Processes & Memory Layout
You open the same text editor twice on your laptop: one window edits notes.txt and the other edits draft.txt. Both windows run identical editor instructions, yet typing in one window must never change the other file. How does the OS save memory on shared code while keeping each window's edits completely separate?
A process is a running instance of a program. It bundles three pieces: a private virtual address space (numbered addresses the program sees, which the OS secretly maps to real RAM), kernel-tracked handles such as open files, and at least one thread stepping through instructions. Inside that address space, read-only program instructions sit in the Code region, long-lived dynamic data sits in the Heap, and active function call frames sit on the Stack.
Compare the two editor processes, PID 201 and PID 207, in the table below. Both map the exact same physical Code pages because instructions do not change while you type. Their Heap regions hold different documents (notes.txt for PID 201 and draft.txt for PID 207), so edits stay isolated. Their Stack regions track different in-progress calls: thread A in PID 201 is inside save(), while thread B in PID 207 is inside render().
Do not assume two processes seeing the same virtual address 0x4000 share the same bytes. Virtual addresses are private to each process, so the OS maps 0x4000 in PID 201 and 0x4000 in PID 207 to different physical RAM frames whenever the data is writable. Read-only Code and shared libraries are the safe pages to share, and exact region layouts or stack directions vary by platform.
! Check Your Prediction | If PID 201 allocates a new buffer on its Heap at virtual address 0x4000 and PID 207 also stores data at 0x4000, does writing inside PID 201 overwrite PID 207? No. Their page tables point virtual address 0x4000 to separate physical frames in RAM.
@ table | Two editor processes using the same executable | Region | PID 201 | PID 207
Code | editor code pages | editor code pages
Heap | Document: notes.txt | Document: draft.txt
Stack | save() on thread A | render() on thread B
### process-control-block | Process Control Block
When a librarian closes the reading room for the night, dozens of students have to pause mid-chapter. To let everyone pick up on the exact same line tomorrow, the librarian slips a bookmark card into each book recording the student's name, shelf, borrowed folders, and exact stopping line. The OS needs the same bookmark card whenever it pauses one running program to give the CPU core to another.
The Process Control Block (PCB) is the OS kernel's internal record card for a process. Real kernels spread these fields across process and thread structs, yet conceptually the PCB holds everything needed to track, pause, and resume execution: the process identifier (PID), current run state, a pointer to the address-space memory map (MM), open file descriptors, and scheduling notes. Each thread also saves its own CPU registers and instruction pointer (the exact next instruction to run).
Look at the two live record cards in the table. Editor (PID 201) is Sleeping on I/O because it is waiting for a storage or keyboard event; its memory-map record points to editor pages, and its saved instruction pointer sits at the read return path. Terminal (PID 207) is Runnable, points to the terminal's own memory map, and pauses right at parse command so the scheduler can dispatch it immediately.
A common interview mistake is saying your app's variables or strings live inside the PCB. They do not. The PCB stores kernel bookkeeping plus a pointer to the process's memory map; your actual application data lives in the process's virtual address space. Remember too that field names differ across Linux, Windows, and macOS.
! Check Your Prediction | Suppose the scheduler picks Terminal (PID 207) to run next. Which PCB field tells the CPU core which exact instruction to fetch first? The saved instruction pointer (parse command), restored alongside the terminal's registers and memory map.
@ table | Selected kernel state for two processes | Field | Editor | Terminal
PID | 201 | 207
Run state | Sleeping on I/O | Runnable
Address-space record | MM for editor | MM for terminal
Saved instruction pointer | read return path | parse command
### process-states-context-switch | Process States & Context Switching
A single CPU core can execute only one stream of instructions at a time, yet your laptop keeps MusicPlayer playing while PhotoApp opens a heavy image from disk. If the core froze every time PhotoApp waited for storage, audio would stutter and every open app would stall behind the slowest read. The operating system solves this stall by pausing a waiting task, handing the core to another ready task, and picking the first task back up once its data arrives.
Every task moves through five lifecycle states: New (just created, not yet queued), Ready (able to run, waiting in line for a core), Running (actively executing instructions on a core), Waiting (paused until an outside event like a disk read finishes), and Terminated (exited and awaiting cleanup). To swap tasks cleanly, the kernel relies on each task's Process Control Block (PCB), which stores its Program Counter (PC, the next instruction address), Stack Pointer (SP, the top of its call stack), and privilege mode (User mode for app code or Kernel mode for OS bookkeeping). A time quantum is the short turn limit before a hardware timer interrupts the active task, and a context switch is the save-and-restore step that writes the outgoing task's registers to its PCB and loads the incoming task's saved registers onto the core.
Walk through the single-core trace with PhotoApp (PID 201) and MusicPlayer (PID 207). PhotoApp starts Running while MusicPlayer sits in the Ready Queue. On I/O Request, PhotoApp asks storage for image bytes and cannot advance, so the kernel enters Kernel mode, saves PhotoApp's PC and SP into its PCB, moves it to Waiting, and switches MusicPlayer to Running. When I/O Complete fires, the bytes are ready, so PhotoApp returns to the Ready Queue instead of kicking MusicPlayer off the core mid-song. On Timer Preempt, the time quantum ends, the kernel saves MusicPlayer's registers, returns it to Ready, and resumes PhotoApp. When a task finishes via Exit, it moves to Terminated, leaving the core idle until Dispatch picks the next Ready task or Admit launches a new one into Ready.
Context switches keep a system responsive, yet every save and restore spends CPU time doing zero application work. Shrinking the time quantum makes switching feel snappy at first, but pushing it down near the switch cost creates a Rapid Preemption Storm where overhead devours half the core. Also note that switching between two threads inside the same process is cheaper than switching between different processes because threads share one memory map and avoid swapping page-table mappings.
! Mode Switch vs Context Switch | A mode switch flips the same running task from User mode into Kernel mode to handle a system call or timer interrupt, then returns directly to that same task. A context switch goes further by saving the outgoing task's registers, picking a different Ready task, and restoring the incoming task's saved state onto the core.
@ trace | PhotoApp waits for disk while MusicPlayer shares one core | Event | CPU Core | PhotoApp (PID 201) | MusicPlayer (PID 207)
Start (Admitted) | PhotoApp | Running | Ready
I/O Request | MusicPlayer | Waiting | Running
I/O Complete | MusicPlayer | Ready | Running
Timer Preempt | PhotoApp | Running | Ready
Exit | Idle | Terminated | Ready
Dispatch | MusicPlayer | Terminated | Running

## Process Lifecycle & IPC
? What keeps its PID after a successful exec? | The calling process | Its old code image | The parent process inherits that PID | Exec replaces the image of the same process.
? Which IPC mechanism gives both processes access to the same mapped bytes? | Shared memory | An ordinary pipe | A per-process stack | Shared memory maps common physical backing.
? Why can a terminated child still appear as a zombie? | The parent has yet to collect its exit status | It is sleeping on I/O | It has inherited its parent's address space | The kernel retains exit information until reaped.
### fork-exec-wait | Fork, Exec, Wait & Exit
You type wc notes.txt into your terminal shell. The shell must run wc to count lines and words, yet after wc finishes, your exact same shell prompt must still be alive waiting for your next command. If the shell simply replaced itself with wc, your terminal window would vanish the moment wc finished.
On Unix-like systems, launching a new program splits into three calls: fork() creates a near-identical child process copying the parent's state; exec() replaces the calling process's program code and memory with a new executable while keeping the exact same PID; and wait() pauses the parent until it collects (reaps) the child's exit status. Copy-on-write avoids duplicating all of the parent's RAM during fork(): parent and child share read-only pages until either writes to one. A child that exited before its parent called wait() is a zombie (its PID slot keeps the exit status), while a running child whose parent exited first is an orphan.
Trace both lanes in the diagram with shell PID 410 and child PID 411. First, shell 410 calls fork(): the OS returns 411 to the parent so it knows whom to track, and returns 0 inside the child so the child knows it is the newcomer. Next, child 411 calls exec("wc") while shell 410 waits, swapping the child's image to wc with PID still 411. When wc calls exit(0), its memory is freed, yet its tiny PID 411 slot stays retained so status 0 is not lost. Finally, shell 410 reaps PID 411 via wait(), releases the slot, and returns to the prompt.
A successful exec() never returns to the old program code because that code has been replaced; it returns only if loading the new executable failed. Also, never assume parent or child runs first immediately after fork(). Toggle "Shell Exits Early (Orphan)" in the visual above to see the second case: if shell 410 dies before wc exits, the orphan keeps running and init (PID 1) or a subreaper adopts and reaps it once finished.
! Exit Before Wait | If child 411 exits before shell 410 calls wait, the kernel retains its exit status and PID entry. When the shell waits successfully, that entry is reaped. If the shell exits first, the still-running child is an orphan. A subreaper or the init process can adopt it and collect its status later.
@ trace | One shell command using PID 410 and child PID 411 | Event | Shell 410 | Child 411
Shell calls fork | fork returns 411 | fork returns 0
Child calls exec | Waiting for child | Image becomes wc
wc exits | Wait can complete | Exit status 0 retained
Shell reaps child | Returns to prompt | PID entry released
### interprocess-communication | Pipes, Shared Memory & Message Queues
Two processes live in separate address spaces, like two college club rooms separated by a brick wall. One room produces attendance logs and the other counts them. You need a safe way to send data across that wall: a continuous tube of raw bytes (a pipe), sealed envelopes that keep each message separate (a message queue), or a shared whiteboard both can edit directly if they coordinate turns (shared memory).
Interprocess Communication (IPC) covers the kernel-supported mechanisms that move data between isolated processes. An ordinary pipe passes an unstructured first-in, first-out (FIFO) byte stream through a kernel buffer. A message queue sends discrete, bounded messages so the receiver preserves message boundaries. Shared memory maps the exact same physical RAM pages into both processes' virtual address spaces, letting updates appear immediately without copying bytes through the kernel, provided both processes synchronize their reads and writes.
Follow the three-byte pipe trace carrying abc. At Pipe empty, the producer is ready to write, the kernel buffer is empty, and the consumer waits for bytes (blocking while the write end is open). When write sends abc, all 3 bytes enter the buffer (write returns 3), making the consumer runnable. Next, read consumes 2 bytes: the consumer receives ab, leaving c in the kernel buffer. Finally, read consumes the last byte: the consumer receives c, and the buffer returns to Empty.
Watch out for the byte-stream rule: pipes do not preserve message boundaries. One write of 3 bytes can split into reads of 2 and 1, or two separate writes can merge into one read, so real protocols add delimiters (like newlines) or length prefixes. Also, an empty pipe behaves differently depending on the writer: while at least one write end stays open, read() waits for more bytes; once every write end closes, read() returns 0 (EOF).
! Check Your Prediction | After the consumer reads 2 bytes from abc, the writer closes its pipe end and the consumer asks for 4 bytes. What happens? The consumer first receives the remaining byte c (returning 1). On the next read of the now-empty, closed pipe, read() returns 0 (EOF) instead of waiting forever.
@ trace | Producer writes abc to an empty three-byte pipe | Event | Producer | Kernel Pipe | Consumer
Pipe empty | Ready to write | Empty | Waiting for bytes
write sends abc | write returns 3 | abc | Runnable
read consumes 2 | Ready | c remains | Receives ab
read consumes last byte | Ready | Empty | Receives c

## Threads
? What is private to each thread in one process? | Its stack and saved registers | The process-wide address space | All open file descriptors | Threads maintain independent execution positions and call frames.
? Why bound the size of a worker pool? | To cap workers competing for shared resources | To guarantee requests arrive in order | To make every task finish in one CPU cycle | A worker limit bounds concurrency.
? When can a blocking syscall stall several user threads in a many-to-one design? | When they all map to the same kernel thread | Whenever they share an executable file | When they all have unique kernel threads | The kernel can only schedule the blocked underlying thread.
### threads-vs-processes | Threads vs Processes
Inside a browser tab displaying a large photo, the app must keep responding to your scroll wheel at the exact same moment it decodes image pixels. Running those two tasks as separate processes would force extra copying of huge pixel buffers across isolated address spaces. How do you run two workers concurrently inside the same program with instant access to shared data?
A thread is the smallest unit of execution the OS scheduler dispatches onto a CPU core. Every thread owns its own private stack (for local variables and active function calls) and private CPU registers including its instruction pointer. All threads within the same process share one virtual address space: the same Code, the same Heap (long-lived objects), and the same open file descriptor table (files, sockets, and pipes).
Inspect the browser process in the table. The UI Thread and Decode Thread keep separate Stacks (eventLoop frame vs decodeImage frame) and separate instruction pointers (next event vs process pixel), so each progresses independently. At the same time, both point to the exact same Heap image object and the exact same open image descriptor table. When Decode writes pixels into the shared buffer, UI can read them without copying across processes.
Sharing cuts both ways. Processes give you memory isolation by default, whereas threads give you cheap concurrency inside one boundary. If one buggy worker thread writes through a bad pointer or hits an unhandled fatal fault, it can corrupt shared Heap state and crash the entire process, including the UI thread.
! Check Your Prediction | Suppose the Decode Thread finishes one row of pixels and writes it to the shared image object. Does it need a pipe or IPC call for the UI Thread to read it? No, both share the same Heap, though they still need synchronization so UI never reads a half-written row.
@ table | State in a browser process with UI and decode threads | Resource | UI Thread | Decode Thread
Stack | eventLoop frame | decodeImage frame
Instruction pointer | next event | process pixel
Heap | shared image object | same image object
Files | open image descriptor | same descriptor table
### kernel-user-threads-pools | User Threads, Kernel Threads & Pools
At a hostel parcel desk, hiring a brand-new clerk from scratch for every student who arrives would waste time on paperwork and crowd the tiny counter. Keeping a fixed team of two clerks with a small waiting line keeps throughput steady and stops the counter from collapsing during a delivery rush.
Kernel threads are scheduled directly by the OS onto CPU cores. User threads (green threads or async tasks) are lighter tasks managed by a language runtime in user space, mapped onto kernel threads as many-to-one, one-to-one, or many-to-many. A thread pool keeps a bounded, reusable set of worker threads pulling jobs from a shared task queue so your server avoids constant thread creation and destruction overhead.
Trace three requests arriving at a two-worker pool. First, A and B start: Worker 1 takes A, Worker 2 takes B, and the Queue is Empty. Next, C arrives while both workers are busy, so C waits in the Queue. When A finishes, Worker 1 stays alive and pulls C from the Queue, leaving the Queue Empty while B continues. Finally, B finishes, so Worker 2 turns Idle while Worker 1 finishes C.
Watch two classic failure modes. First, in a many-to-one mapping, if one user thread makes a blocking OS call (like a synchronous disk read), the single underlying kernel thread sleeps, freezing every other user thread mapped onto it. Second, never leave a pool's task queue unbounded: if a sudden traffic burst pushes requests faster than workers finish, an unbounded queue eats RAM until the process crashes, whereas a bounded queue rejects or defers extra requests cleanly.
! Try a Second Case | Suppose the pool's task queue has capacity 1. Right after C enters the Queue, a fourth request D arrives while A and B are still running. Because both workers are busy and the queue is full (1/1), the pool either rejects D immediately (backpressure) or defers it to the caller instead of letting memory grow forever.
@ trace | Three requests with two pool workers | Event | Worker 1 | Worker 2 | Queue
A and B start | A | B | Empty
C arrives | A | B | C
A finishes | C | B | Empty
B finishes | C | Idle | Empty

# CPU Scheduling
## Non-Preemptive & Preemptive Basics
? What measures arrival to first service? | Response time | Turnaround time | CPU burst length | Response is the wait before the first run.
? In FCFS, which job runs next? | The earliest queued job | The job with the shortest burst | The job with the highest PID | FCFS uses arrival order.
? Why can SRTF preempt an active job where SJF cannot? | SRTF reevaluates remaining work when a new job arrives | SRTF always prefers the job with the longest total burst | SRTF only runs after the active job blocks for I/O | SRTF is the preemptive variant of shortest-job scheduling.
### scheduling-metrics | Scheduling Metrics
You drop a laptop at the college repair desk at 0:00. A technician first opens it at 2:00, works for 1 hour (2:00 to 3:00), pauses 2 hours for a spare part (3:00 to 5:00), works 2 more hours (5:00 to 7:00), and hands it back at 7:00. Notice how "when did someone start?", "how long did it sit waiting?", and "when did I get it back?" produce three distinct numbers.
CPU scheduling evaluates ready-job ordering with three core metrics (measured in ticks or milliseconds). Response time is the delay from arrival until the job first runs on the CPU (first run − arrival). Turnaround time is total time from arrival until completion (finish − arrival). For CPU-only jobs with no I/O waits, waiting time is total time spent sitting in the ready queue (turnaround − CPU burst).
Check Job A in the table below: it arrives at tick 0, first runs at tick 2, uses 3 CPU ticks total (2–3 and 5–7), waits during 0–2 and 3–5, and finishes at tick 7. Response is 2 − 0 = 2 ticks. Total Waiting is 2 + 2 = 4 ticks (also 7 − 0 − 3 = 4). Turnaround is 7 − 0 = 7 ticks. Every interval on the clock adds up cleanly.
Never confuse fast response with fast completion. Giving every job an early 1-tick taste of CPU makes Response look great while stretching Turnaround if frequent switching slows everyone down. In real systems with disk or network reads, keep waiting-for-CPU separate from waiting-for-I/O, and only compare two schedulers using identical arrivals, bursts, and switch costs.
! Check Your Prediction | If Job A had kept running uninterrupted from tick 2 to tick 5 (zero pause at tick 3), what would change? Response stays 2 ticks, Waiting drops from 4 to 2 ticks, and Turnaround drops from 7 to 5 ticks.
@ table | CPU-only timings for A | Metric | Calculation | Value
Response | 2 − 0 | 2 ticks
Waiting | 2 + 2 | 4 ticks
Turnaround | 7 − 0 | 7 ticks
### fcfs-convoy | FCFS & The Convoy Effect
You walk up to the single hostel canteen billing counter holding one tea token, right behind a student ordering snacks for an entire cricket team. Another tea buyer lines up right behind you. Both tea orders take 1 tick to bill, yet you both stand stuck staring at the long bulk order ahead of you simply because it arrived first.
First-Come, First-Served (FCFS) is a non-preemptive FIFO policy: once a job starts running on the CPU, it keeps the core until it finishes or blocks for I/O. The convoy effect happens when one long CPU-heavy job sits at the front of the queue and forces short jobs behind it to wait painfully long, driving up average waiting and response times.
Walk through the trace with A (6 ticks, arrives at 0), B (1 tick, arrives at 1), and C (1 tick, arrives at 2). At tick 0, A starts and holds the core until tick 6. B arrives at tick 1 and waits behind A; C arrives at tick 2 and lines up behind B (queue: B → C). At tick 6, A finishes so B runs 6–7 (wait: 6 − 1 = 5 ticks). At tick 7, B finishes so C runs 7–8 (wait: 7 − 2 = 5 ticks). Average waiting time across A, B, and C is (0 + 5 + 5) / 3 = 3.33 ticks.
FCFS is simple, starvation-free (every queued job eventually runs), and useful as a tie-breaker inside smarter schedulers. Its major weakness is sensitivity to arrival order: flip the queue so B and C arrive at tick 0 before A, and both finish almost instantly instead of waiting 5 ticks each.
! Try a Second Case | Swap the order so C (1 tick) and B (1 tick) arrive before A (6 ticks) at tick 0. C runs 0–1 (wait 0), B runs 1–2 (wait 1), and A runs 2–8 (wait 2). Average waiting time plunges from 3.33 ticks down to 1.0 tick!
@ trace | A needs 6 ticks, B needs 1, C needs 1 | Event | Time | CPU | Ready Queue
A arrives | 0 | A | Empty
B arrives | 1 | A | B
C arrives | 2 | A | B → C
A completes | 6 | B | C
B completes | 7 | C | Empty
### sjf-srtf | SJF & Shortest Remaining Time
At a campus clinic, one student needs an 8-tick full checkup (A, arriving at tick 0) and another walks in at tick 2 needing a 2-tick bandage (B). Under one policy, the doctor finishes the full checkup before touching the bandage. Under a preemptive policy, the doctor pauses the checkup at tick 2, finishes the quick bandage first, and resumes the checkup afterward.
Shortest Job First (SJF) is non-preemptive: whenever the core is free, it picks the ready job with the smallest predicted CPU burst. Shortest Remaining Time First (SRTF) is the preemptive version: whenever a new job arrives with less remaining work than the currently running job still has left, the scheduler preempts the running job immediately to run the shorter newcomer.
Compare SJF and SRTF on A (8 ticks, arrives at 0) and B (2 ticks, arrives at 2). At tick 0, A starts under both policies. At tick 2, B arrives: A still has 6 ticks left while B needs 2. Under SJF, A keeps the core until tick 8, so B runs 8–10 (A waits 0, B waits 6, average 3 ticks). Under SRTF, 2 < 6, so B preempts A at tick 2 and finishes at tick 4; A resumes from 4 to 10 (B waits 0, A waits 2, average 1 tick).
Textbook SJF and SRTF minimize average waiting time if exact future burst lengths are known and switch overhead is zero. Real OSes cannot see the future, so they estimate bursts from recent behavior (exponential averaging). Both policies can also starve long jobs if short jobs keep arriving nonstop.
! Check Your Prediction | What if B arrived at tick 2 needing 7 ticks instead of 2? Since A only has 6 ticks remaining (6 < 7), even preemptive SRTF keeps A running uninterrupted until tick 8.
@ trace | Compare policies after the shorter job arrives | Event | Time | SJF Core | SRTF Core
A arrives | 0 | A | A
B arrives | 2 | A keeps core | B preempts A
B finishes under SRTF | 4 | A | A resumes
A finishes under SJF | 8 | B | A

## Fairness & Multi-Level Queues
? What typically happens when a round-robin slice expires and the job can still run? | It goes to the end of the ready queue | It becomes blocked on I/O | It terminates | A runnable job goes back to the queue.
? What is aging used to reduce? | Starvation of waiting jobs | CPU instruction latency | Persistent storage writes | Aging raises priority as a job waits.
? Why account for total CPU allotment in MLFQ? | To prevent a job from keeping high priority by yielding just before its slice ends | To keep all jobs permanently at the same priority | To avoid tracking arriving jobs | Accumulated use identifies CPU-heavy work despite early yields.
### round-robin | Round Robin & Time Quantum
Three friends share one hostel gaming console with a house timer: each turn lasts at most 2 ticks before the controller moves to the next player in line. Friend A wants 5 ticks, B wants 3, and C needs only 1. Without a timer, C would sit waiting behind A and B for 8 straight ticks; with a turn limit, everyone gets an early shot and C wraps up fast.
Round Robin (RR) is a preemptive, fair scheduling policy that gives each ready job up to one fixed time quantum (time slice). If the job still has remaining work when the quantum expires, the kernel moves it to the back of the FIFO ready queue and dispatches the next front job. If a job finishes before its quantum ends, the next job starts immediately with zero wasted idle ticks.
Follow the default trace at quantum 2 (queue A → B → C, bursts A=5, B=3, C=1, all arriving at tick 0). A runs 0–2 (3 left, re-queues behind B → C). B runs 2–4 (1 left, re-queues behind C → A). C finishes in 1 tick from 4–5 (response 4, wait 4, turnaround 5). A runs 5–7 (1 left), B finishes 7–8 (wait 5, turnaround 8), and A finishes 8–9 (wait 4, turnaround 9). Total CPU work stays 5 + 3 + 1 = 9 ticks regardless of quantum!
Choosing the quantum is a trade-off. Shrink it toward 1 tick and C starts earlier (tick 2 instead of tick 4), though in real hardware too-tiny slices burn CPU time on context switches. Grow it to 4 ticks and C waits until tick 7; grow it past 5 ticks (the longest burst) and Round Robin collapses into FCFS with its convoy effect.
! Try Changing the Quantum | Click Quantum 1, 2, and 4 above and compare C's Response time: at Quantum 1, C starts at tick 2 (finishes 3); at Quantum 2, C starts at tick 4 (finishes 5); at Quantum 4, C waits until tick 7 (finishes 8). Total CPU work is always 9 ticks.
@ trace | Quantum 2, initial queue A → B → C | Event | Interval | CPU | Ready Queue After Dispatch
A first slice | 0–2 | A, 3 left after slice | B → C
B first slice | 2–4 | B, 1 left after slice | C → A
C finishes | 4–5 | C, done | A → B
A runs again | 5–7 | A, 1 left after slice | B
B finishes | 7–8 | B, done | A
A finishes | 8–9 | A, done | Empty
### priority-aging | Priority Scheduling, Starvation & Aging
At a railway tatkal window where priority passes always skip straight to the front, a regular traveler waiting for a refund watches pass-holder after pass-holder cut ahead and never reaches the clerk. Adding a waiting rule fixes that unfairness: for every interval the regular traveler stays unserved, their effective priority climbs by 1 until they tie the top tier and win on wait time.
Priority scheduling always dispatches the ready job with the highest priority level. Its core hazard is starvation: a low-priority job remains Ready forever while higher-priority work keeps arriving. Aging prevents starvation by steadily increasing a waiting job's effective priority over time so every runnable job eventually reaches the front.
Walk through the trace where priorities run from 1 (lowest) to 5 (urgent), and waiting gains +1 level per interval. When Export enters the queue, it starts at priority 1 while Urgent sits at 5, so Urgent wins immediately. After three intervals pass, Export climbs to 4, still behind Urgent (5). After four intervals pass, Export reaches 5, matching Urgent; a FIFO tie-break ("who waited longer?") now selects Export ahead of a newly arriving priority-5 job.
Do not confuse starvation with priority inversion. Priority inversion happens when a high-priority task blocks on a lock currently held by a low-priority task, often worsened when a medium-priority task preempts the lock holder. Aging cures starvation over time; priority inheritance (temporarily lending the high task's priority to the lock holder) fixes priority inversion.
! Check Your Prediction | If Export started at priority 2 instead of 1 (with +1 aging per interval against Urgent at 5), after how many intervals would Export tie Urgent? Three intervals (2 + 3 = 5).
@ trace | A waiting job gains one level per interval | Event | Export Priority | Urgent Priority | Eligible First Choice
Export enters queue | 1 | 5 | Urgent
Three intervals pass | 4 | 5 | Urgent
Four intervals pass | 5 | 5 | Export wins age tie
### multilevel-feedback-queue | Multilevel Feedback Queue
A hospital triage desk runs an express lane for quick checks and a standard lane for long treatments. Every walk-in starts in the express lane so urgent, brief visits get instant attention. Someone needing a quick stitch finishes right there; someone clearly needing a long procedure moves to the standard lane so the express lane stays fast for new arrivals.
A Multilevel Feedback Queue (MLFQ) maintains multiple priority queues stacked from highest to lowest and learns job behavior dynamically without asking for burst lengths upfront. Interactive jobs that yield quickly (waiting for keystrokes or network I/O) stay in higher queues with fast response times. CPU-heavy jobs that consume their full CPU allotment (total time budget at that level) drop to lower queues with longer slices. A periodic priority boost lifts waiting jobs back to the top queue so none starve.
Trace the two-queue example where the High Queue grants a 2-tick allotment. First, Editor and Build both arrive in the High Queue, and Editor runs first. Next, Editor blocks on input before using up its allotment, keeping High priority while Build takes the core. When Build burns its full 2-tick allotment, the scheduler demotes it to the Low Queue. Later, when Editor wakes from input, it returns to the High Queue and preempts Build immediately so typing stays responsive. Finally, the Periodic boost lifts Build (and other eligible waiting jobs) back to the High Queue for a fresh chance.
Watch for the classic "gaming the scheduler" attack: if a sneaky CPU-heavy program deliberately yields just before each single time slice ends, a naive MLFQ would keep it in the High Queue forever. Production MLFQs prevent that by summing total CPU allotment across the entire level rather than resetting the counter after every voluntary yield.
! Check Your Prediction | Suppose Build runs 1 tick, voluntarily yields briefly, then runs 1 more tick in the High Queue (allotment = 2 ticks). With cumulative allotment accounting, does Build stay High or drop to Low? It drops to Low because 1 + 1 = 2 hits its level budget.
@ trace | Two queues with high-priority allotment of 2 ticks | Event | High Queue | Low Queue | CPU
New jobs arrive | Editor → Build | Empty | Editor
Editor blocks on input | Build | Empty | Build
Build uses full allotment | Empty | Build | Build from low queue
Editor wakes | Editor | Build | Editor
Periodic boost | Build and eligible jobs | Empty | Highest ready job

# Concurrency & Deadlocks
## Synchronization Primitives
? How can two increments produce only one increase? | Both read the same old value before either stores | The CPU must use one thread | Both writes are serialized under one lock | A read-modify-write can interleave.
? Why recheck a predicate after a condition-variable wait? | A wakeup does not reserve the condition for that waiter | It recreates a destroyed mutex | The predicate automatically becomes false | Another thread can consume the condition first.
? When is a spinlock a poor fit? | When the owner can hold the lock for a long time | When there are no shared data | When the critical section is tiny and bounded | Spinning consumes CPU during the wait.
### race-conditions | Race Conditions & Critical Sections
Two clerks at a kirana shop share one paper tally sheet reading 10. Clerk A checks 10 and turns for a pen; before A writes back, Clerk B also checks 10. Both add 1 mentally, cross out 10, and write 11. Two sales happened, yet the tally moved up by only 1 because nobody held exclusive access while reading, adding, and writing.
A race condition occurs when a program's final result depends on the unpredictable interleaving of threads. A critical section is any code block touching shared state where overlapping execution breaks correctness. Even a single line like count++ compiles into three separate CPU steps (load, add 1, store back), called a read-modify-write sequence, leaving a gap where another thread can sneak in.
Toggle between "No Lock (Lost Update)" and "With Mutex (Safe)" above with shared count = 10. Without a lock: A loads 10 into its register, then B also loads stale 10 before A writes back. A stores 11, then B overwrites 11 right on top of A. Final count is 11 instead of 12, with zero errors or crashes. With a mutex: A locks, loads 10, writes 11, and unlocks while B waits; B then locks, loads fresh 11, and stores 12.
A common beginner mistake is locking only the final write (count = next). That still fails because both threads read stale 10 before either grabs the lock. Always guard the entire read-modify-write invariant, or use a single hardware atomic increment when updating just one counter.
! Check Your Prediction | In the unlocked trace, right after Step 3 (A writes 11), what number sits in B's private register and what sits in shared RAM? B still holds stale 10 in its register while RAM holds 11, so Step 4 overwrites 11 with 11.
@ trace | Two unsynchronized increments of count = 10 | Event | A Register | B Register | Shared Count
A loads count | 10 | Empty | 10
B loads count | 10 | 10 | 10
A writes its result | 11 | 10 | 11
B writes its result | 11 | 11 | 11
### locks-atomics | Mutexes, Spinlocks & Atomic Operations
When two people need one single-occupancy restroom, the right waiting strategy depends on wait time. If the occupant might take minutes, you sit down until called (a mutex). If the occupant is grabbing a towel for two microseconds on another room, checking the door handle right outside avoids walking back and forth to a chair (a spinlock). If you only need to flip one hallway switch indivisibly, one crisp hardware click handles it (an atomic operation).
A mutex (mutual exclusion lock) lets only one thread enter a critical section at a time and puts waiting threads to sleep so they do not burn CPU. A spinlock keeps waiters looping actively in place checking the lock, saving sleep/wake overhead only when the hold time is tiny on another CPU core. An atomic operation (such as compare-and-swap, CAS) updates one word as a single indivisible hardware step.
Trace one mutex guarding both a queue's head pointer and its count (starting at Head X, count 2). First, A acquires the lock. Next, B tries the lock and immediately sleeps in Waiting because A owns it. While B sleeps, A removes X and updates both fields together to Head Y, count 1. B never sees a half-updated state where Head changed while count stayed 2. Finally, A releases the lock, waking B into Running with the completely consistent view Head Y, count 1.
Watch two classic traps. First, spinlocks waste 100% CPU for long waits and can freeze progress on a single-core CPU if a waiter spins while starving the lock holder. Second, making head atomic and count atomic separately does NOT make updating both together safe: multi-field invariants still need a mutex or careful lock-free algorithm.
! Check Your Prediction | If Worker B checks the queue immediately after A releases the lock, can B ever observe Head Y with count 2? No. Both updates happened inside the same mutex-protected critical section before release.
@ trace | Queue lock protects both head and count | Event | Owner | Worker B | Queue State
A acquires lock | A | Runnable | Head X, count 2
B tries lock | A | Waiting | Head X, count 2
A removes X | A | Waiting | Head Y, count 1
A releases, B acquires | B | Running | Head Y, count 1
### semaphores-condition-variables | Semaphores & Condition Variables
A coat-check rack with exactly two hooks cannot accept a third coat until someone picks one up. Tracking permits with two counters handles that cleanly: one counter tracks free hooks (empty slots) and the other tracks stored coats (filled slots). When a worker waits for a custom condition such as "queue is non-empty," a condition variable acts like a counter bell paired with a lock: sleep until rung, then recheck the sign.
A counting semaphore is a thread-safe integer counting available permits: wait() decrements and blocks at zero, while signal() increments and wakes a waiter. A condition variable lets a thread sleep until a shared predicate becomes true; it always pairs with a mutex, atomically releasing the mutex as the thread sleeps and reacquiring it before returning so checking and sleeping cannot race.
Follow the two-slot buffer trace tracked by Empty Permits (starting at 2) and Item Permits (starting at 0). At Start, the buffer is Empty (2 free, 0 filled). Producer adds A, consuming 1 Empty permit (1 left) and posting 1 Item permit (1 ready). Producer adds B, leaving 0 Empty and 2 Item permits; a third producer now blocks until space opens. Consumer takes A, spending 1 Item permit (1 left) and restoring 1 Empty permit (1 free).
Always wrap condition-variable waits in a while loop (\`while (!ready) cond.wait()\`), never an \`if\`. Another thread can steal the item between wakeup and lock reacquisition, and OSes permit spurious wakeups. Unlike condition variables, semaphores remember past signals in their integer count even if nobody was waiting when signal() ran.
! Check Your Prediction | At the row where the buffer holds A, B (Empty Permits = 0, Item Permits = 2), what happens if a second producer calls wait() on Empty Permits? It blocks until a consumer takes an item and signals Empty Permits back to 1.
@ trace | Two-slot buffer controlled by permits | Event | Queue | Empty Permits | Item Permits
Start | Empty | 2 | 0
Producer adds A | A | 1 | 1
Producer adds B | A, B | 0 | 2
Consumer takes A | B | 1 | 1

## Classic Problems & Deadlocks
? What breaks circular wait when all code follows the rule? | Acquire resources in one global order | Hold every lock for longer | Let each task choose its own order | A strictly increasing acquisition order prevents a cycle.
? What makes a Banker-style state safe? | At least one order can let every process finish under its declared maximum | Every process has zero remaining need | All resources are currently free | A safe sequence can release resources as processes finish.
? Why can dining philosophers deadlock with one fork each? | Each holds a fork and waits for the next fork in a cycle | Forks are never mutually exclusive | The philosopher with the last fork always releases it | Each wait depends on a neighbor in a closed cycle.
### producer-consumer-philosophers | Producer–Consumer & Dining Philosophers
Two classic puzzles teach almost every real-world locking mistake. In a bakery cooling rack with fixed trays, bakers must pause when the rack is full and counter staff must pause when it is empty without corrupting the tray count. Around a round dinner table with one fork between every two plates, if everyone grabs their left fork at once and waits for their right fork, nobody eats.
Producer–consumer coordinates threads around a shared bounded buffer using mutual exclusion (to keep buffer pointers valid) plus blocking signals (semaphores or condition variables) for full and empty slots. Dining philosophers models threads needing multiple exclusive locks at the same time; its signature failure is circular wait, where each diner holds one resource while waiting on a neighbor in a closed loop.
Follow the trace with diners P and Q sharing forks 1 and 2 under one strict rule: always grab the lower-numbered fork first. Both request fork 1: P wins fork 1 while Q waits immediately instead of grabbing fork 2. P then picks up free fork 2 and eats. Once P finishes and releases both forks, Q acquires fork 1 and then fork 2, eating without deadlock.
Two practical lessons stand out. First, producer–consumer needs BOTH a mutex (data integrity) and condition variables or counting semaphores (sleeping when full/empty); one alone cannot solve it. Second, ordering forks eliminates deadlock, yet does not guarantee strict fairness: a slow diner could still starve if faster neighbors keep winning the fork race.
! Check Your Prediction | What happens if Q broke the rule and grabbed fork 2 first while P held fork 1? P would wait for fork 2 and Q would wait for fork 1, creating an instant deadlock cycle.
@ trace | Two diners acquire forks in a fixed order | Event | P | Q | Forks 1 and 2
Both request fork 1 | Acquires 1 | Waits | 1 held by P
P takes fork 2 | Eats | Waits | Both held by P
P releases both | Done | Acquires 1 | 2 available
Q takes fork 2 | Done | Eats | Both held by Q
### deadlock-conditions | Deadlock & Coffman Conditions
Four autos pull into a narrow college-gate crossing at the same moment, each blocked by the auto immediately to its right. Nobody can move forward, nobody can reverse, and honking changes nothing because every driver waits for someone else to clear the exact spot they occupy.
A deadlock is a permanent standstill where a set of threads or processes are all blocked waiting for resources held by one another. All four Coffman conditions must hold together for a classic resource deadlock: Mutual exclusion (one owner per resource), Hold-and-wait (holding one resource while requesting another), No preemption (locks cannot be forcibly yanked away), and Circular wait (a closed waiting cycle).
Toggle between "Opposite Order (Deadlock)" and "Global Order (Safe)" in the wait-for graph above. Opposite order creates a cycle step by step: A holds X, B holds Y, A waits for Y (edge A → B), and B waits for X (edge B → A). Neither thread can reach its unlock call. Switching both threads to request X before Y forces B to wait for A before grabbing Y, keeping the graph acyclic (B → A only).
Interviews often contrast three stuck states: deadlock (nobody in the cycle can progress without external intervention), starvation (one task loses repeatedly while other tasks make progress), and livelock (tasks actively keep retrying or yielding to each other, burning CPU while making zero forward progress).
! Check Your Prediction | Which single Coffman condition disappears when every thread agrees to lock X before lock Y? Circular wait. Because arrows can only point from lower-numbered locks to higher-numbered locks, no loop can close.
@ trace | A and B acquire the same locks in opposite orders | Event | A | B | Wait-for Edges
A takes X | Holds X | Runnable | None
B takes Y | Holds X | Holds Y | None
A asks for Y | Blocked on Y | Holds Y | A → B
B asks for X | Blocked on Y | Blocked on X | A → B and B → A
### deadlock-strategies | Prevention, Avoidance & Detection
A bank lending cash from a 5-unit vault can guard against getting stuck in three ways. Prevention sets an upfront rule (like acquiring locks in fixed order) so a cycle cannot form. Avoidance checks every loan request against each borrower's declared worst-case maximum before approving it. Detection grants freely, scans later for a stuck cycle, and cancels a victim job to break the tie.
Deadlock prevention breaks at least one Coffman condition by design (usually circular wait via lock ordering). Deadlock avoidance, such as Dijkstra's Banker's Algorithm, grants a request only if the resulting state stays safe: meaning at least one finish order (safe sequence) lets every job reach its declared max, finish, and return held units. Detection and recovery lets deadlocks occur, scans the wait-for graph for cycles, and rolls back or terminates a victim.
Compare both scenarios in the Banker's visual above (5 total identical units). In the safe state, Free is 2, A holds 2 (max 4, needs 2), and B holds 1 (max 3, needs 2). Giving A its remaining 2 leaves Free = 0; A finishes and releases 4 (Free = 4); B takes 2, finishes, and releases 3 (Free = 5). Safe sequence: A → B. Now switch to the unsafe case where B has max 4 and asks for 1 extra unit: granting it leaves Free = 1 while both A and B still need 2, so the allocator defers B's request.
An unsafe state is NOT already deadlocked; it simply means the allocator can no longer guarantee a deadlock-free finish if every job suddenly demands its worst-case maximum at once. Most general-purpose OSes rely on lock ordering and timeouts rather than Banker's Algorithm because real programs rarely declare accurate max resource needs upfront.
! Banker’s Algorithm, With a Rejected Request | Grant a request tentatively and simulate completion using available resources plus allocations freed by finished jobs. In the unsafe case (5 units total), A holds 2 with max 4, and B holds 1 with max 4 instead of 3. Before granting B a second unit, A needs 2 and can finish with the 2 free units. If B takes 1 more now, each job still needs 2 while only 1 is free. That grant is unsafe, so the allocator defers it.
@ trace | Safe sequence with five total units | Event | Free | A Need | B Need
Initial | 2 | 2 | 2
Give A its remaining need | 0 | 0 | 2
A finishes and releases four | 4 | Done | 2
B finishes and releases three | 5 | Done | Done

# Memory Management
## Contiguous Allocation
? What changes at address translation? | A virtual address is resolved to backing memory | The source program is recompiled for each load | A process ID turns into an instruction | Translation maps the address in the current context.
? How can 12 free units fail a request for 9? | The largest contiguous hole is smaller than 9 | Free space only exists inside registers | The allocation ignores all freed holes | External fragmentation splits total capacity.
? Why might best fit leave unusable holes? | The smallest suitable hole can leave tiny remainders | Best fit always rounds the allocation to a whole disk | The algorithm merges live objects | Tight fits can accumulate small separate gaps.
### address-spaces-binding | Address Spaces & Address Binding
Two flats in the same hostel block (flat 10,000 and flat 20,000) share an identical floor plan where "room 1200" means the study desk. When Asha says "look at room 1200," she checks her own desk; when Ravi says "room 1200," he checks his. The building adds each resident's starting flat offset silently so identical room numbers never collide.
A virtual address space is the clean private range of addresses a process uses. Address binding resolves those program addresses to real physical RAM, either at compile time, load time, or dynamically at run time using CPU hardware. In the classic base-and-limit model, hardware checks that \`virtual offset < limit\` (catching out-of-bounds bugs) and then computes \`physical = base + offset\`.
Trace the base-and-limit table with limit 2,000. Process A (base 10,000) reads virtual offset 1200: 1200 < 2000 passes, yielding physical 11,200. Process B (base 20,000) reads the exact same offset 1200: 1200 < 2000 passes, yielding physical 21,200. Then Process A requests offset 2200: hardware checks 2200 >= 2000 and raises an invalid offset protection fault before touching neighboring memory.
Modern OSes rarely place a whole process into one single contiguous block using just base and limit; they use paging instead so memory can scatter across frames. Still, the core contract never changes: hardware checks bounds and translates addresses on every memory access using tables configured by the kernel.
! Check Your Prediction | What if Process A accesses virtual offset 2000 when its limit is 2,000? Because valid offsets are 0 through 1999 (strictly less than limit), offset 2000 is rejected as out of bounds.
@ trace | Base-and-limit example with limit 2,000 | Context | Virtual Offset | Outcome
A, base 10,000 | 1200 | physical 11,200
B, base 20,000 | 1200 | physical 21,200
A, base 10,000 | 2200 | invalid offset
### allocation-fragmentation | Fragmentation & Contiguous Fit Policies
Along a hostel parking lane, three empty curb gaps measure 7, 12, and 9 units wide. A car needing 8 units pulls in. You can park it in the first gap wide enough (12), the tightest gap wide enough (9), or the widest gap (12). Whichever gap you pick shapes the leftover slivers and decides whether the next longer car can park at all.
Contiguous allocation suffers from two kinds of waste. Internal fragmentation is unused space inside an allocated block (rounding a 6 KiB request up to an 8 KiB chunk wastes 2 KiB inside). External fragmentation happens when enough total free space exists, yet it sits split across disconnected holes too small for a single contiguous request. Three common fit rules pick a hole: First Fit (first hole big enough), Best Fit (smallest hole big enough), and Worst Fit (largest hole available).
Compare all three rules independently when a request of 8 arrives with holes 7, 12, and 9. First Fit skips 7, picks 12, and leaves 7, 4, 9. Best Fit scans all three, picks 9, and leaves 7, 12, 1 (creating a tiny sliver of 1). Worst Fit picks 12 (the largest here), leaving 7, 4, 9. Notice a surprise: if a request for 10 arrives immediately next, First Fit and Worst Fit both fail (20 total free, largest hole only 9), whereas Best Fit still fits 10 inside its untouched hole of 12!
Coalescing merges adjacent free holes back together when neighbors are freed, reducing external fragmentation. Still, no single fit policy wins across every request sequence, which is why modern OS memory managers replace pure contiguous allocation with fixed-size paging.
! Which Space Is Wasted? | A 6 KiB allocation rounded up to an 8 KiB unit leaves 2 KiB inside the allocated unit: that is internal fragmentation. Free holes of 4 KiB and 7 KiB total 11 KiB, yet cannot satisfy a contiguous 8 KiB request: that is external fragmentation.
@ table | Independent choices for request 8 and holes 7, 12, 9 | Policy | Hole Chosen | Holes After
First fit | 12 | 7, 4, 9
Best fit | 9 | 7, 12, 1
Worst fit | 12 | 7, 4, 9

## Paging & TLB
? What remains unchanged during a normal page translation? | The offset within the page | The page-table entry | The physical frame number | Translation replaces the page number and keeps the offset.
? Does a TLB miss imply a page fault? | No, the page table may already contain a valid translation | Yes, the page is always on disk | Yes, every miss deletes the mapping | The TLB caches translations.
? Why use multiple page-table levels for sparse allocations? | Unused virtual regions can omit lower-level tables | Every process uses the same physical frames | The offset is no longer needed | Sparse branches can be left absent.
### paging-page-tables | Paging & Page Tables
Instead of demanding consecutive blank sheets in a physical notebook for every long essay, you could number each sheet of your essay (page 0, page 1, page 2, page 3), drop sheet 3 into any open binder slot (say frame 9), and keep a tiny lookup index noting "page 3 is in slot 9." Each sheet holds 4,096 byte boxes, so box 52 stays box 52 wherever the sheet moves.
Paging eliminates external fragmentation by splitting virtual memory into fixed-size pages (commonly 4 KiB, or 4,096 bytes) and physical RAM into equal-size frames. A page table stores one page-table entry (PTE) per virtual page containing its physical frame number plus permission bits (Present, Readable, Writable, Executable). On every memory access, the CPU's MMU (Memory Management Unit) splits the virtual address into Virtual Page Number (VPN) and byte offset, looks up the PTE, and joins the frame number with the unchanged offset.
Click "TLB Miss (Resident)" in the translator above to trace 4 KiB translation for VPN 3, offset 52 (0x034). The MMU inspects the PTE for page 3, sees Present=1, Frame 9, readable, and replaces VPN 3 with Frame 9 while keeping offset 52 untouched. The final physical byte address is 9 × 4096 + 52 = 36,916.
Valid PTEs still enforce permissions: a read-only code page rejects writes with a protection fault. Also remember that aliasing is intentional and useful: two different virtual pages (even in two separate processes) can map to the same physical frame to implement shared libraries or shared memory.
! Check Your Prediction | Using 4 KiB (4,096-byte) pages, if VPN 3 maps to Frame 9, what is the physical address of VPN 3, offset 80? 9 × 4096 + 80 = 36,944 (exactly 28 bytes past 36,916).
@ trace | Read virtual page 3 at offset 52 with 4 KiB pages | Event | Virtual Address | Mapping | Physical Address
CPU issues load | Page 3, offset 52 | Await lookup | Pending
MMU reads PTE | Page 3, offset 52 | Frame 9, readable | Frame 9 chosen
Offset is preserved | Page 3, offset 52 | Frame 9 | 36,916
### translation-lookaside-buffer | Translation Lookaside Buffer
Walking a page table in RAM on every single memory instruction would double or triple memory latency. If you just looked up "VPN 3 lives in Frame 9" moments ago, jotting P3 → F9 on a tiny fast scratchpad inside the CPU lets the very next instruction on page 3 skip the RAM table walk altogether.
The Translation Lookaside Buffer (TLB) is a small, ultra-fast hardware cache inside the CPU next to the MMU that stores recent virtual-page-to-physical-frame mappings and permission bits. On a TLB hit, hardware produces the physical address immediately (~1 ns) without walking RAM. On a TLB miss, hardware walks the page table in RAM (~100 ns) and caches the result in the TLB.
Trace two reads from VPN 3 in the same process using the translator above. On the first load (offset 52), the TLB misses, so the MMU walks the RAM page table, finds Present=1, Frame 9, refills the TLB with P3 → F9, and reads Frame 9 + 52 = 36,916. On the second load (offset 80), the TLB hits immediately on P3 → F9, skips the RAM page table completely, and reads Frame 9 + 80 = 36,944.
The single most tested distinction in virtual memory interviews: a TLB miss does NOT mean a page fault! A TLB miss just means the fast shortcut cache did not hold P3 → F9; the page table in RAM still holds the valid mapping, so disk stays idle. A page fault happens only when the PTE itself says Present=0 or forbids the access. Also note that the TLB caches address mappings, while L1/L2 caches hold the actual data bytes.
! Check Your Prediction | Compare "TLB Hit" vs "TLB Miss (Resident)" in the visual above. How many times does the backing SSD run in either case? Zero times. Only "Page Fault (On Disk)" touches storage.
@ trace | Two reads of page 3 in the same address space | Event | TLB | Offset | Outcome
First load | Miss | 52 | Walk finds frame 9
Fill translation | P3 → F9 | 52 | First byte read (36,916)
Second load | Hit P3 → F9 | 80 | Frame 9 plus 80 (36,944)
### multilevel-inverted-page-tables | Multi-Level & Inverted Page Tables
Keeping one flat array slot for every possible virtual page in a 64-bit address space would require petabytes of RAM just for empty slots covering unused regions. How do real OSes keep page tables tiny for sparse processes while still translating addresses fast?
A multi-level page table breaks the VPN into index fields forming a tree; any upper directory entry pointing to an unused address range stays empty, so lower-level tables are never allocated. An inverted page table flips the design around: it allocates one entry per physical RAM frame system-wide, storing which (PID, VPN) currently occupies that frame (typically located via hashing).
Compare all three designs in the table below. A flat table gives one direct slot per virtual page: simple one-step indexing, huge wasted RAM for sparse gaps. A multi-level table allocates lower tables only for used branches, saving massive RAM on sparse workloads, at the cost of extra memory hops (walk depth) on a TLB miss. An inverted table sizes itself strictly by physical RAM frames, saving space even with thousands of processes, at the cost of hash lookup complexity and extra bookkeeping for shared pages (aliases).
Modern x86-64 and ARM CPUs favor multi-level page tables (often 4 or 5 levels) because they handle indexing and shared pages cleanly, while large TLBs hide walk depth on almost every memory reference. Inverted tables fit systems with tightly constrained RAM relative to giant virtual address spaces.
! Follow Two Index Levels | Split VPN 3 into outer index 0 and inner index 3 (with offset 52 unchanged). Directory entry 0 points to the lower table holding slot 3 → Frame 9. If directory entry 2 is marked absent, the MMU stops immediately without allocating or walking a lower table for that entire range.
@ table | Translation structures and their dominant trade-offs | Structure | Organization | Cost to Inspect
Flat | One slot per virtual page in the range | Space for unused virtual pages
Multi-level | Branches for ranges | Walk depth and allocation of lower levels
Inverted | Entries centered on physical frames | Search and handling of aliases

## Virtual Memory
? What happens after a valid page is brought in for a faulting load? | The instruction can be retried | Every process restarts | The CPU changes the load to a store | The mapping is installed and execution can retry.
? Which replacement policy requires future knowledge? | OPT | FIFO | Clock | OPT evicts the page needed furthest in the future.
? What causes thrashing in this model? | Active page demand exceeds resident capacity and pages keep evicting one another | The CPU never changes page tables | All pages fit and stay resident | The workload spends most of its time paging.
### demand-paging | Demand Paging & Page Faults
Moving into a hostel room goes much faster if you only unpack the box you actually need tonight instead of emptying every suitcase on day one. You pay a short pause the first time you open a packed box; afterward it stays right on your shelf for instant access.
Demand paging loads a virtual page into physical RAM (or assigns a fresh zeroed frame) only when a program actually touches it. If the PTE says Present=0, the MMU triggers a page fault, a controlled CPU trap into the kernel. The OS checks whether the access is legal, fixes the mapping (loading bytes from storage into a free frame if needed), and resumes the exact instruction that faulted.
Click "Page Fault (On Disk)" in the translator above to trace the first valid read of VPN 3, offset 52 (0x034). At Load faults, VPN 3's PTE is Not present (Present=0), so the thread traps into the kernel while Frame 12 is still Free. At I/O starts, the kernel reserves Frame 12, starts an SSD read for Page 3, and moves the thread to Waiting. When Page read completes, Frame 12 holds Page 3, the kernel updates the PTE to map VPN 3 → Frame 12 (Present=1) and refills the TLB, and the thread turns Ready. On Load retries, the CPU re-executes the exact same load instruction and reads 12 × 4096 + 52 = 49,204.
Do not assume every page fault hits the slow SSD. Fetching from storage is a major fault, while resolving purely inside RAM (lazy zero pages, copy-on-write forks, or pages already sitting in the page cache) is a much faster minor fault. Only an invalid, unmapped access turns into a crash (segmentation fault).
! Check Your Prediction | Once Page 3 finishes loading into Frame 12 and the thread retries its load instruction, what happens if the thread immediately reads offset 53? Because the PTE and TLB now hold 3 → Frame 12, it succeeds directly in RAM with zero fault.
@ trace | First valid read of mapped page 3 at offset 52 | Event | Page 3 PTE | Thread | Frame 12
Load faults | Not present | Enters kernel | Free
I/O starts | Not present | Waiting | Reserved
Page read completes | Maps to 12 | Ready | Holds page 3
Load retries | Present | Running | Read 49,204 succeeds
### page-replacement | FIFO, OPT, LRU & Clock
Your study shelf fits only three textbooks, currently holding volumes 1, 2, and 3. When volume 4 arrives, you have to move one book back to the trunk. Picking which book leaves mirrors the exact decision an OS makes when all physical RAM frames are full and a page fault needs space.
When RAM is full, a page replacement policy picks a victim page to evict. FIFO (First-In, First-Out) drops the page loaded earliest. LRU (Least Recently Used) drops the page untouched for the longest time. OPT (Optimal / Belady's algorithm) drops the page whose next use is furthest in the future. Clock (Second Chance) approximates LRU cheaply using a circular hand and a 1-bit reference flag per frame: clear 1 → 0 and move on, or evict the first frame found with bit 0.
Click through all four policies in the frame strip above for incoming Page 4 against full frames [1, 2, 3]. With arrival order 1, 2, 3, FIFO evicts Page 1. With recency order 2, 3, 1 (oldest untouched first), LRU evicts Page 2. With future next-use order 1, 2, 3 (soonest to furthest), OPT evicts Page 3. With the Clock hand starting at Page 1 and reference bits 1/0/1, Clock clears Page 1's bit from 1 → 0, advances to Page 2 (bit 0), and evicts Page 2.
No real OS can implement OPT because it cannot see future memory accesses; OPT serves strictly as a benchmark ceiling to score practical policies like LRU or Clock. Also note that if the chosen victim page is dirty (modified in RAM), the OS must write it back to storage before reusing its frame, making clean pages cheaper to evict.
! Check Your Prediction | In the Clock example above, suppose Page 2's reference bit started at 1 instead of 0 (bits 1/1/1, hand at Page 1). What happens? The hand sweeps through all three clearing 1 → 0, wraps back to Page 1 (now 0), and evicts Page 1.
@ table | Independent decisions when page 4 needs a frame | Policy | Rule Used | Victim
FIFO | Earliest loaded | Page 1
LRU | Least recently accessed | Page 2
OPT | Furthest next use | Page 3
Clock | Hand starts at page 1, bits 1/0/1 | Page 2
### thrashing-working-set | Thrashing & Working Set
A student prepping four open notebooks (A, B, C, D) on a tiny hostel desk that holds only three runs nonstop back and forth to the bookshelf: fetch D, put away A; fetch A, put away B; fetch B, put away C. Almost all her time disappears into walking to the shelf, with zero studying done.
A process's working set is the active group of pages it touches repeatedly during the current execution phase. Thrashing occurs when combined working sets exceed available physical frames, causing constant page faults, evictions, and disk waits while CPU utilization collapses.
Follow the three-frame LRU trace looping endlessly through A → B → C → D (frames listed oldest first). Starting with A, B, C resident, requesting D faults and evicts A (frames become B, C, D). Requesting A immediately faults and evicts B (C, D, A). Requesting B faults and evicts C (D, A, B). Requesting C faults and evicts D (A, B, C). Every single access faults!
Giving this loop just one extra frame (4 frames instead of 3) drops the fault rate to zero after warm-up. On a real system already thrashing, adding more runnable jobs makes collapse even worse; the kernel has to pause (swap out) a process or add frames so active working sets actually fit in RAM.
! Try a Second Case | Compare 3 frames vs 4 frames on the loop A → B → C → D after warm-up. With 3 frames: 100% fault rate (every single access evicts the page needed next). With 4 frames: 0% fault rate because all four pages stay resident together.
@ trace | LRU with three frames, oldest first | Event | Request | Frames | Fault
Four-page loop starts | D | B, C, D | Yes
Next access | A | C, D, A | Yes
Next access | B | D, A, B | Yes
Next access | C | A, B, C | Yes

# Storage, I/O & File Systems
## I/O & Disks
? Which component typically moves a prepared DMA payload? | The device or DMA engine | An application thread copying every byte | The file path resolver | The CPU configures DMA and handles completion.
? What does SSTF prioritize? | The closest pending cylinder | The oldest request in all cases | Equal delay for all requests | It minimizes the immediate seek distance.
? Which listed layout retains data after one drive fails? | RAID 1 | RAID 0 | Unreplicated striping | RAID 1 holds mirrored copies.
### drivers-and-dma | Device Drivers & DMA
If a hostel warden wants 4,000 parcels moved from the gate to the storeroom, carrying boxes one by one personally stops all office work. Handing the trolley crew a slip saying "put all 4,000 boxes in Room 12 and ring the bell when done" frees the warden to answer calls until the job finishes.
A device driver is the kernel module that speaks a specific hardware device's command language. Direct Memory Access (DMA) lets the device (or DMA engine) copy large blocks straight between storage or network hardware and physical RAM without the CPU looping over every byte. When finished, the device notifies the CPU with a hardware interrupt (or the driver polls).
Trace reading a 4 KiB block into a prepared RAM buffer. First, Driver submits request: the CPU configures the DMA target address and queues the command while the Buffer is Reserved. Next, Transfer begins: the CPU runs other apps freely while the device writes bytes straight into RAM via DMA (Buffer is Filling). Finally, Device completes: hardware raises a completion signal, and the driver hands the ready 4 KiB buffer upward.
DMA offloads byte copying, not control or safety. The CPU still programs transfers, enforces permissions, and handles completions. In low-level code, watch buffer lifetime and cache coherency: never free or reuse a buffer while a device is still DMA-writing into it, and keep CPU caches synchronized with DMA memory on platforms requiring explicit maintenance.
! Check Your Prediction | During the "Transfer begins" row, is the CPU stalled waiting for the 4 KiB payload to copy? No. The device writes straight into RAM over DMA while the CPU executes other runnable work.
@ trace | Read into a prepared 4 KiB buffer | Event | CPU / Driver | Device | Buffer
Driver submits request | Sets up DMA | Command queued | Reserved
Transfer begins | Runs other work | Writes via DMA | Filling
Device completes | Handles completion | Command done | 4 KiB ready
### disk-scheduling | FCFS, SSTF, SCAN & C-SCAN
An elevator rests at floor 50 heading upward across floors 0 to 99, with call buttons lit on floors 10, 34, and 82. Serving buttons in press order wastes trips zigzagging up and down; rushing to the nearest lit floor helps immediately yet can ignore far floors; sweeping cleanly up to the top and back keeps traffic orderly.
On spinning mechanical hard drives, physically moving the read/write head to the target cylinder (seek time) dominates delay. Disk scheduling orders pending requests to trade seek distance against fairness: FCFS uses arrival order; SSTF (Shortest Seek Time First) picks the closest cylinder next; SCAN (elevator) sweeps to one disk edge (99 or 0) and reverses; C-SCAN (Circular SCAN) sweeps one way to 99, wraps to 0 without serving on the return trip, and sweeps upward again for uniform wait times.
Compare all policies in the DiskTrack visual above starting at cylinder 50 moving upward with pending requests 10, 34, 82. FCFS visits 10 → 34 → 82 (40 + 24 + 48 = 112 cylinders). SSTF jumps only 16 first to 34, visiting 34 → 10 → 82 (16 + 24 + 72 = 112 cylinders, tying FCFS total on this tiny queue). SCAN sweeps up to 82, reaches edge 99, then reverses to 34 and 10 (32 + 17 + 65 + 24 = 138). C-SCAN sweeps to 99, wraps to 0, and serves 10 then 34 (32 + 17 + 99 + 10 + 24 = 182).
Always clarify edge rules on exams: SCAN goes all the way to cylinder 99 before reversing, whereas LOOK (also clickable in the visual above) reverses right at the last pending request 82, cutting total seek to 32 + 48 + 24 = 104 cylinders! Also remember SSTF can starve distant tracks under heavy nearby requests, and SSDs have no moving arm at all (though flash queue scheduling still matters).
! Check Your Prediction | Compare SCAN and LOOK in the visual above. Both visit the exact same requests in order (82 → 34 → 10), yet LOOK saves 34 cylinders of travel (104 vs 138). Why? It skips the wasted 17-cylinder trip up to 99 and 17-cylinder trip back down to 82.
@ table | Cylinder order from head 50 moving upward (pending: 10, 34, 82) | Policy | Service Order | First Jump | Total Seek
FCFS | 10 → 34 → 82 | 40 | 112
SSTF | 34 → 10 → 82 | 16 | 112
SCAN | 82 → 99 → 34 → 10 | 32 | 138
C-SCAN | 82 → 99 → 0 → 10 → 34 | 32 | 182
### raid-levels | RAID 0, 1, 5 & 10
Storing a four-volume family album across four cabinets lets you pick between speed, safety, and usable space. Split pages evenly for speed with zero backup (RAID 0), copy the full album into every cabinet (RAID 1), keep one cabinet's worth of math summaries to rebuild any single lost cabinet (RAID 5), or pair cabinets into mirrored couples and split pages across pairs (RAID 10).
RAID (Redundant Array of Independent Disks) combines multiple physical drives into one logical volume using three techniques: striping (splitting data across drives for throughput), mirroring (writing identical copies for redundancy), and parity (storing checksum math that reconstructs a missing drive).
Compare all four layouts using four 1 TB drives (4 TB raw). RAID 0 stripes everything: 4 TB usable, zero fault tolerance (any single dead drive loses the array). RAID 1 (four-way mirror) keeps four identical copies: 1 TB usable, surviving as long as one copy stays healthy. RAID 5 distributes single parity: 3 TB usable, surviving any one drive failure. RAID 10 stripes across two mirrored pairs: 2 TB usable, surviving one dead drive per mirrored pair.
Never forget: RAID is NOT a backup! It protects availability against hardware drive failures within its tolerance. If someone runs \`rm -rf\`, hits ransomware, or corrupts a table, RAID mirrors or stripes that damage across every drive instantly. Also note RAID 10 with two failed drives depends on which pair breaks: losing one from each pair survives, losing both from one pair loses everything.
! Check Your Prediction | Using four 1 TB drives in RAID 10 (two mirrored pairs), drives 1 and 2 fail together. Does the data survive? If drives 1 and 2 were in different pairs, yes; if both formed the same mirrored pair, no.
@ table | Four drives of 1 TB under representative layouts | Level | Usable | Drive Failure Behavior
0 | 4 TB | Any failure loses array data
1, four-way mirror | 1 TB | Survives while one copy remains
5 | 3 TB | One drive can fail
10 | 2 TB | One failure per mirrored pair

## File Systems
? What does a directory entry commonly map? | A name to an inode number | Every file block to a CPU core | A file mode to a disk head | The entry names the inode.
? What is the cost of linked allocation for random access? | Following block pointers to reach a distant offset | Needing no metadata anywhere | Reading an entire directory first | Earlier links identify later blocks.
? Why record transaction data before updating home blocks in a journal? | Recovery needs information durable before those updates | To avoid ever writing the data blocks | It removes every need for ordering | Journal ordering makes recovery possible.
### files-directories-inodes | Files, Directories & Inodes
Every hostel locker has a permanent engraved plate (say #42) recording who owns it, its permissions, and where the backpack sits inside. A whiteboard entry reading "report.txt → #42" is just a nickname. Erase "report.txt" and write "agenda.txt → #42," and the locker itself never moves an inch.
On Unix-like filesystems, filenames do NOT live inside the file. A directory is simply a table mapping names to inode numbers. An inode (index node) stores metadata: size, owner, permissions, timestamps, link count (how many directory names point to it), and pointers to the actual data blocks. A hard link creates another directory name pointing to that exact same inode number.
Walk through renaming and unlinking an open file in the trace. First, Open report.txt: the directory maps report.txt → 42, Inode 42 has Link count 1, and the process holds open file descriptor fd 3 → 42. Rename changes only the directory label to agenda.txt → 42; data blocks never move and fd 3 stays open. Unlink removes the directory name so Link count hits 0, yet fd 3 stays completely readable because an open descriptor still keeps Inode 42 alive! Only when the last descriptor closes does the kernel reclaim Inode 42 and free its data blocks.
Know hard links vs symbolic links (symlinks). A hard link points straight to an inode number inside the same filesystem partition, so deleting the original name leaves data intact. A symlink is its own tiny file storing a text path string: it can cross filesystems, yet breaks into a dangling link if the target name disappears or moves.
! Check Your Prediction | After unlinking agenda.txt while the process still keeps fd 3 open, can the process keep reading the file? Yes. Disk space is only freed once both link count reaches 0 AND all open file descriptors close.
@ trace | Rename and unlink an open file | Event | Directory Entry | Inode 42 | Open Descriptor
Open report.txt | report.txt → 42 | Link count 1 | fd 3 → 42
Rename file | agenda.txt → 42 | Link count 1 | fd 3 → 42
Unlink agenda.txt | No name | Link count 0 | fd 3 usable
Close last descriptor | No name | Eligible for reclaim | Closed
### file-block-allocation | Contiguous, Linked & Indexed Allocation
Suppose a 4-block file sits on numbered disk blocks, and your program jumps straight to zero-based logical block 2 (the third block). How quickly you reach it depends entirely on whether the filesystem kept all 4 blocks side by side, chained them with pointers, or wrote down their addresses in one contents card.
Contiguous allocation stores only (start block, length) for adjacent blocks. Linked allocation scatters blocks anywhere on disk and hides a "next block" pointer inside each block. Indexed allocation puts all block pointers together inside a dedicated index block (similar to inode pointers), enabling direct random jumps even when data blocks sit scattered.
Check accessing zero-based logical block 2 in the table. With Contiguous (start 40, count 4), arithmetic jumps straight to block 40 + 2 = 42. With Linked (40 → 75 → 120 → 52), there is no shortcut: you read block 40 to discover 75, then read 75 to reach 120 (following two links). With Indexed ([40, 75, 120, 52]), you look up slot 2 in the index block and jump straight to block 120 without touching blocks 0 or 1.
Each design trades speed against growth flexibility. Contiguous extents shine for sequential reads with tiny metadata, yet growing files causes external fragmentation. Linked allocation handles growth cleanly without gaps, yet random seeking crawls. Indexed allocation balances random access and scattered growth, paying small metadata reads (and indirect blocks for huge files).
! Check Your Prediction | To read logical block 3 (the fourth block) under Linked allocation (40 → 75 → 120 → 52), how many earlier blocks must you follow from block 40? Three links (40 → 75 → 120 → 52). Indexed allocation still reads slot 3 directly.
@ table | Access the zero-based logical block 2 | Scheme | Metadata | Access
Contiguous | Start 40, count 4 | Block 42
Linked | 40 → 75 → 120 → 52 | Follow two links to 120
Indexed | [40, 75, 120, 52] | Index entry 2 gives 120
### journaling-wal | Crash Consistency & Journaling
A bank clerk transferring ₹500 must edit two separate ledgers: subtract ₹500 from account A and add ₹500 to account B. If power cuts right between the two edits, ₹500 disappears. Writing the full planned transfer into a scratchpad log first, marking it "COMMITTED," and only then editing the real ledgers lets tomorrow's clerk finish the swap cleanly after any sudden outage.
Adding or updating a file edits multiple disk structures together (directory entry, inode, free-block bitmap). Crash consistency ensures a power cut never leaves those structures disagreeing. Journaling uses Write-Ahead Logging (WAL): write planned updates into a sequential journal first, flush a durable commit record, and only then apply updates to their real home blocks on disk.
Click all four crash points in the Journaling visual above. Crash after Log write: Journal is Uncommitted and Home blocks are Original, so reboot ignores the partial entry. Crash after Commit durable: Journal is Committed while Home blocks are still Original, so reboot replays the journal to finish the change. Crash after Home blocks written: Home blocks are New and Journal is Committed, so replaying again is safe (idempotent). Crash after Checkpoint complete: Journal slot is Reclaimable and Home blocks are New, needing zero recovery.
Watch a crucial real-world caveat: metadata journaling protects filesystem structure, NOT every byte of your application's file data! When an app needs true crash-proof durability (such as a database commit), it must call an explicit sync primitive like \`fsync()\` to flush both data and metadata to stable storage.
! Check Your Prediction | If power dies right between "Commit durable" and "Home blocks written," is the new directory entry lost? No. Because the commit record hit the journal first, reboot replays it onto the home blocks automatically.
@ trace | A metadata transaction creates a directory entry | Event | Journal | Home Blocks | Recovery After Crash
Log records written | Uncommitted | Original | Ignore incomplete update
Commit durable | Committed | Original | Replay journal
Home blocks written | Committed | New | Replay safely if needed
Checkpoint complete | Reclaimable | New | Already applied

# Virtualization & Containers
## Modern Isolation
? What does a virtual machine typically run? | A guest OS kernel | Only a user-space file descriptor | The same kernel entry code as a container | A VM presents virtual hardware to a guest.
? What do Linux namespaces isolate? | A process's view of selected resources | CPU budgets by themselves | Every timing effect between processes | Namespaces create separate views.
? How would you cap a container's accounted memory use? | Configure its memory cgroup | Create a PID namespace alone | Rename the host's process IDs | Cgroups account for and limit resource usage.
### virtual-machines-hypervisors | Virtual Machines & Hypervisors
Running two different operating systems (say Windows and Linux) safely on one physical server means giving each guest its own simulated CPU, memory, disk, and network card so neither knows it shares hardware. Separate software walls alone cannot isolate two different kernels; you need a layer underneath that speaks directly to hardware.
A Virtual Machine (VM) presents virtualized hardware so a complete guest OS kernel runs untouched inside it. The hypervisor sits beneath VMs and slices physical CPU, RAM, and I/O across them. A Type 1 (bare-metal) hypervisor runs directly on hardware, while a Type 2 (hosted) hypervisor runs atop a regular host OS.
Under hardware virtualization, ordinary guest code runs at near-native speed. When the guest executes a sensitive instruction or accesses emulated hardware, the CPU triggers a VM Exit to hand control briefly to the hypervisor, which handles it safely and resumes the guest. Memory translation adds nested page translation (guest-virtual → guest-physical → host-physical). Check the table: Type 1 runs guest kernels on a bare-metal hypervisor; Type 2 layers host kernel + virtualization software + guest kernels; Container omits guest kernels completely and shares one host kernel.
Remember that "Type 1 vs Type 2" names where the hypervisor runs, not a guarantee of absolute speed or security. Linux KVM, for instance, turns the Linux host kernel itself into a hypervisor, blurring the textbook line. Pick VMs when you need strong kernel-level isolation or different guest operating systems on one machine.
! Check Your Prediction | When a guest OS inside a VM runs a normal arithmetic loop in user mode, does every instruction trigger a VM Exit? No. Hardware virtualization lets ordinary instructions run directly on the CPU; VM Exits happen on sensitive or emulated operations.
@ table | Compare guest execution environments | Setup | Kernels | Resource Mediator
Type 1 VM | Guest kernels | Hypervisor on hardware
Type 2 VM | Host kernel plus guest kernels | Virtualization layer with host OS
Container | Shared host kernel | OS isolation and accounting
### containers-isolation | Containers, Namespaces & Cgroups
Shipping a Node or Python web app with full virtual-machine guest kernels wastes gigabytes of RAM and adds slow boot times when every app runs on Linux anyway. Containers let isolated groups of normal processes share one running host kernel while still seeing private process lists, folders, and network interfaces.
A container is an isolated group of processes sharing the host OS kernel (no guest kernel inside). On Linux, two distinct kernel features do the heavy lifting: namespaces restrict what a process can see (private PIDs, mount trees, networks, hostnames), while cgroups (control groups) account for and cap how much hardware a group can consume (RAM limits, CPU shares, I/O bandwidth).
Inspect the exact same worker process from two viewpoints in the trace. Inside the container, its PID namespace reports PID 1; on the host, its real ID is PID 8123. Inside, its mount namespace reveals only the Container mount tree; on the host, you see the full Host mount tree. For memory accounting, both views reference the exact same cgroup tracked by the host kernel. Both run directly against the exact same host kernel.
Memorize the crisp split for interviews: namespaces control visibility; cgroups enforce resource limits. Creating a PID namespace alone will NOT stop a buggy container from consuming all host RAM; you must attach a memory cgroup for that. And because all containers share one host kernel, a kernel vulnerability or unsafe host mount can weaken isolation more easily than separate hardware VMs.
! Check Your Prediction | A container has a PID namespace and mount namespace, but zero memory cgroup configured. If a bug inside allocates RAM in a loop, what happens? It can eat the entire host's free memory because namespaces only isolate what the process sees, not how much RAM it consumes.
@ trace | The same worker from two viewpoints | Property | Inside Container | Host
PID | 1 | 8123
Filesystem view | Container mount tree | Host mount tree
Memory accounting | Assigned cgroup | Same cgroup recorded by host
Kernel | Host kernel interfaces | Same kernel
`)
