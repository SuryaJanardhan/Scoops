import { readCourse } from '../../packages/core/src/course-data.mjs'

export const osGroups = readCourse(`
# Processes & Threads
## Process Internals
? What makes two launches of the same executable two processes? | Each has its own execution context and address space | Each must execute a different file | Both share one instruction pointer | A process is an executing instance, with its own state.
? What can make a running thread become blocked? | Waiting for a storage read | Using its entire time slice | Waking another thread | A blocked thread cannot proceed until an event occurs.
? Why save registers on a context switch? | The old thread must resume with its prior execution state | The kernel must flush the thread's heap allocations | The OS must copy the whole address space | The register values and instruction pointer describe where execution left off.
### process-memory-layout | Processes & Memory Layout
Run the same editor twice. One window opens notes.txt and the other opens draft.txt. Each program instance needs independent execution state.
A process combines an address space, OS-managed resources, and at least one thread of execution. Executable code, globals, heap allocations, and thread stacks occupy regions of its virtual address space.
The loader maps executable segments and libraries. A call frame stores local execution state on the thread stack. A heap allocator can reserve or reuse memory for objects that outlive a particular call. Virtual addresses let both processes refer to the same numeric address while the OS can map it to different physical backing.
Read a process memory map as a description of ranges and permissions. Exact addresses and growth directions depend on platform and loader choices. Shared libraries can share read-only physical pages while writable state remains private.
@ table | Two editor processes using the same executable | Region | PID 201 | PID 207
Code | editor code pages | editor code pages
Heap | Document: notes.txt | Document: draft.txt
Stack | save() on thread A | render() on thread B
### process-control-block | Process Control Block
Imagine suspending an editor and resuming it seconds later. The kernel must retain enough information to find and run it again.
A process control block is the conceptual record an OS keeps about a process. Implementations can spread the information across process and thread objects.
The kernel retains an identifier, address-space reference, open resources, and scheduling/accounting information. Each thread needs its own saved execution context. On a switch, the scheduler selects an eligible thread and restores its saved registers, with an address-space switch when needed.
A PCB is kernel bookkeeping. The process's application objects remain in its address space, and the layout and names of kernel fields vary by OS.
@ table | Selected kernel state for two processes | Field | Editor | Terminal
PID | 201 | 207
Run state | Sleeping on I/O | Runnable
Address-space record | MM for editor | MM for terminal
Saved instruction pointer | read return path | parse command
### process-states-context-switch | Process States & Context Switching
A single core runs A. A requests disk data, so B gets a turn while the device works.
A runnable thread is eligible for CPU time. A running thread owns a core, and a blocked thread awaits an event. A context switch changes the thread executing on a core.
When A blocks, the kernel saves A's registers, chooses runnable B, and restores B. When I/O completes, A moves back to the run queue. A may only run again after a later scheduling decision, including a preemption or a block by B.
A transition into kernel mode can occur in the same thread. A switch between threads sharing an address space still needs register and stack changes, with fewer address-space operations than switching across processes.
@ trace | A waits for storage while B runs on the only core | Event | CPU | A | B
A starts | A | Running | Ready
A blocks on read | B | Waiting | Running
I/O completes | B | Ready | Running
Scheduler selects A | A | Running | Ready

## Process Lifecycle & IPC
? What keeps its PID after a successful exec? | The calling process | Its old code image | The parent process inherits that PID | Exec replaces the image of the same process.
? Which IPC mechanism gives both processes access to the same mapped bytes? | Shared memory | An ordinary pipe | A per-process stack | Shared memory maps common physical backing.
? Why can a terminated child still appear as a zombie? | The parent has yet to collect its exit status | It is sleeping on I/O | It has inherited its parent's address space | The kernel retains exit information until reaped.
### fork-exec-wait | Fork, Exec, Wait & Exit
A shell runs wc for a file. The shell waits while its child replaces its image with the wc program.
On Unix-like systems, fork creates a child process, exec loads a new image into the caller, and wait collects child status. A zombie has exited with its status retained. An orphan has lost its parent while still alive or awaiting reaping.
The shell branches on fork's return value. The child can arrange file descriptors before exec, and the parent can wait for the child by PID. Copy-on-write lets parent and child initially share read-only mappings for private memory and copy a page on its first write.
Successful exec does not return to the old program. A child may start running before or after its parent, and the OS reparents or otherwise arranges reaping for children whose parent terminates.
! Exit Before Wait | If child 411 exits before shell 410 calls wait, the kernel retains its exit status and PID entry. When the shell waits successfully, that entry is reaped. If the shell exits first, the still-running child is an orphan. A subreaper or the init process can adopt it and collect its status later.
@ trace | One shell command using PID 410 and child PID 411 | Event | Shell 410 | Child 411
Shell calls fork | fork returns 411 | fork returns 0
Child calls exec | Waiting for child | Image becomes wc
wc exits | Wait can complete | Exit status 0 retained
Shell reaps child | Returns to prompt | PID entry released
### interprocess-communication | Pipes, Shared Memory & Message Queues
One process counts log events while another produces them. The choice of IPC determines how those events cross the process boundary.
Interprocess communication transfers data or coordinates independently running processes. Pipes carry a stream, queues carry messages, and shared memory gives processes common mapped bytes.
A pipe's writer deposits bytes in a kernel buffer, and its reader drains them. A message queue preserves message boundaries according to its API. A producer can write directly into mapped shared memory, after which it needs a synchronization protocol so consumers see complete data.
A pipe read can return part of a logical record, so text lines or length prefixes may need explicit parsing. Shared memory trades copying for ownership, synchronization, and cleanup responsibilities.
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
A browser uses a UI thread and a worker thread. The UI stays responsive while the worker decodes an image.
A thread is a schedulable execution stream with its own registers and stack. Threads in a process share that process's address space and generally its open resources.
Each thread can run at a different point in the program. Passing an in-memory pointer between threads can be cheap, while passing data to another process needs explicitly shared storage or IPC. Shared memory within a process also makes races possible.
A process boundary provides default memory isolation. A thread boundary creates a separate execution stream. A crash or unsafe write in a thread can still affect its entire process.
@ table | State in a browser process with UI and decode threads | Resource | UI Thread | Decode Thread
Stack | eventLoop frame | decodeImage frame
Instruction pointer | next event | process pixel
Heap | shared image object | same image object
Files | open image descriptor | same descriptor table
### kernel-user-threads-pools | User Threads, Kernel Threads & Pools
A web server has two workers and three requests. Two requests start, while the third waits in a queue.
Kernel threads are visible to the OS scheduler. User-level tasks are scheduled by a runtime and may map many-to-one, one-to-one, or many-to-many onto kernel threads. A pool reuses a bounded set of workers.
The pool hands each idle worker the next request. When Worker 1 finishes A, it can start C without creating a new thread. A runtime can also park a user task during asynchronous I/O and run another task on the same underlying thread.
Choose pool size according to CPU demand and blocking behavior. More workers can increase contention, and a queue without a limit can turn sustained overload into rising latency and memory use.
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
A arrives at 0, first runs at 2, uses three CPU ticks, and finishes at 7 after one additional wait interval. Its experience has three different time measurements.
Turnaround is finish minus arrival. Response is first run minus arrival. In a CPU-only example, waiting is total time ready on the queue, which equals turnaround minus CPU burst.
A first waits from 0 to 2, runs one tick, waits from 3 to 5, then runs two more ticks. Its response is 2, its waiting is 4, and its turnaround is 7. With blocked I/O, separate waiting-for-CPU time from waiting for the device.
An early first slice improves response without guaranteeing early completion. Compare schedules with the same arrivals, bursts, and overhead assumptions.
@ table | CPU-only timings for A | Metric | Calculation | Value
Response | 2 − 0 | 2 ticks
Waiting | 2 + 2 | 4 ticks
Turnaround | 7 − 0 | 7 ticks
### fcfs-convoy | FCFS & The Convoy Effect
A six-tick job arrives first. Two one-tick jobs arrive while it runs and cannot start until it finishes.
First-come, first-served is a non-preemptive FIFO scheduling policy. The convoy effect describes short jobs waiting behind a long job and the downstream delays this can cause.
A runs from time 0 to 6. B arrives at 1 and starts at 6. C arrives at 2 and starts at 7. B and C each need one tick of CPU, yet each spends five ticks waiting on the ready queue.
FCFS is easy to implement and transparent. Its response time can swing with the order of arrivals. Compare it with Round Robin using the same workload.
@ trace | A needs 6 ticks, B needs 1, C needs 1 | Event | Time | CPU | Ready Queue
A arrives | 0 | A | Empty
B arrives | 1 | A | B
C arrives | 2 | A | B → C
A completes | 6 | B | C
B completes | 7 | C | Empty
### sjf-srtf | SJF & Shortest Remaining Time
A starts with eight ticks of work. At time two, B arrives with two ticks. The shortest remaining time policy gives B the CPU immediately.
Shortest Job First picks the ready job with the smallest predicted burst each time the CPU becomes free. Shortest Remaining Time First can also preempt when new work has a shorter remaining burst.
At time two A has six ticks left. SRTF runs B from 2 to 4, then finishes A from 4 to 10. Non-preemptive SJF leaves A on the core until 8 and runs B from 8 to 10.
These textbook schedules assume known bursts and negligible switching overhead. A real scheduler can estimate bursts, and an ongoing supply of short work can delay a long job.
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
Three jobs arrive at time zero needing A=5, B=3, C=1 ticks. A two-tick quantum gives each job an early turn.
Round Robin takes the head of the ready queue and runs it for at most one time quantum. An unfinished runnable job goes back to the tail.
A runs 0–2, B 2–4, and C 4–5. A takes 5–7, B finishes 7–8, and A finishes 8–9. The arrival order breaks ties at time zero, and this calculation ignores switch overhead.
A shorter quantum can improve response but raises the frequency of context switches. A quantum longer than every burst makes this workload behave like FCFS.
@ trace | Quantum 2, initial queue A → B → C | Event | Interval | CPU | Ready Queue After Dispatch
A first slice | 0–2 | A, 3 left after slice | B → C
B first slice | 2–4 | B, 1 left after slice | C → A
C finishes | 4–5 | C, done | A → B
A runs again | 5–7 | A, 1 left after slice | B
B finishes | 7–8 | B, done | A
A finishes | 8–9 | A, done | Empty
### priority-aging | Priority Scheduling, Starvation & Aging
An export is ready at low priority, but urgent jobs keep arriving. A priority rule can favor urgent work indefinitely unless it makes room for older jobs.
Priority scheduling picks according to an ordered priority value. Starvation is indefinite postponement despite eligibility. Aging raises a waiting job's effective priority with time.
Assume priorities from 1 to 5, larger meaning more urgent. Export starts at 1 and gains one point for every wait interval. After four intervals it reaches 5, and a FIFO tie-break can place it ahead of a newly arriving priority-5 task.
Aging addresses long-term waiting. Priority inversion is a separate case in which a high-priority task waits for a lock held by a lower-priority task. Priority inheritance addresses that dependency.
@ trace | A waiting job gains one level per interval | Event | Export Priority | Urgent Priority | Eligible First Choice
Export enters queue | 1 | 5 | Urgent
Three intervals pass | 4 | 5 | Urgent
Four intervals pass | 5 | 5 | Export wins age tie
### multilevel-feedback-queue | Multilevel Feedback Queue
An editor uses short bursts while a compiler uses full slices. Feedback from their CPU use separates their queue positions.
An MLFQ scheduler keeps several priority queues and changes a task's priority based on observed behavior. Within each queue it can use a policy such as round robin.
New jobs start at high priority. A compiler that consumes its high-priority allotment moves down. The interactive editor blocks before consuming much CPU and can remain higher. A periodic boost gives low-priority runnable jobs a fresh opportunity.
The number of queues, time slices, demotion rules, and boost interval are policy choices. Track accumulated charge across voluntary yields to avoid rewarding strategic timing.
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
Two threads both increment a counter whose initial value is 10. The final value can be 11 although both threads finish.
A race condition is behavior that depends on the relative timing of operations. A critical section is a region that accesses shared state and needs a coordination rule.
A reads 10. B also reads 10. Each computes 11 locally and writes 11. Lock the entire read-modify-write sequence, or use an atomic increment when the counter is the only state involved.
A lock around only the store still permits both reads to see the same old value. Protect the full invariant, including any related fields that must change together.
@ trace | Two unsynchronized increments of count = 10 | Event | A Register | B Register | Shared Count
A loads count | 10 | Empty | 10
B loads count | 10 | 10 | 10
A writes its result | 11 | 10 | 11
B writes its result | 11 | 11 | 11
### locks-atomics | Mutexes, Spinlocks & Atomic Operations
Two workers want to update the same queue. The second can sleep, spin briefly, or use a carefully designed atomic operation.
A mutex provides mutual exclusion, often sleeping under contention. A spinlock waits actively. An atomic operation exposes an indivisible update with memory-ordering guarantees defined by its API.
A worker acquires the queue mutex, changes the head and length, and releases it. A waiter can proceed once it acquires ownership. Compare-and-swap lets a caller replace a single value only if it still equals the expected value, allowing some lock-free algorithms.
Individual atomic fields do not automatically preserve a multi-field invariant. The appropriate lock strategy depends on hold time, contention, and whether the surrounding execution context can block.
@ trace | Queue lock protects both head and count | Event | Owner | Worker B | Queue State
A acquires lock | A | Runnable | Head X, count 2
B tries lock | A | Waiting | Head X, count 2
A removes X | A | Waiting | Head Y, count 1
A releases, B acquires | B | Running | Head Y, count 1
### semaphores-condition-variables | Semaphores & Condition Variables
A bounded queue has two slots. A producer must wait when both are occupied, and a consumer must wait when no item is present.
A counting semaphore represents available permits. A condition variable lets threads wait for a shared predicate, with a mutex released while waiting and reacquired before returning.
An empty-slots semaphore starts at two. A producer takes a permit before adding an item and signals an item permit afterward. With a condition variable, the producer waits in a loop while the queue is full and rechecks the predicate under the mutex on waking.
Semaphore counts can remember permits posted earlier. A condition-variable notification is a hint to recheck shared state. Protect the predicate with its associated mutex to coordinate checks and updates.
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
A producer fills a bounded buffer while consumers drain it. At a dining table, each philosopher needs two adjacent forks at once.
Producer–consumer coordinates item availability and free capacity. Dining philosophers models tasks competing for exclusive resources whose acquisition dependencies can form a cycle.
For a bounded buffer, protect each enqueue or dequeue while enforcing capacity and item counts separately. At the table, numbering forks and acquiring the lower number first removes the cycle of resource dependencies.
Making the buffer thread-safe requires both mutual exclusion for its structure and blocking conditions for full and empty. Removing a cycle can solve deadlock without guaranteeing equal service.
@ trace | Two diners acquire forks in a fixed order | Event | P | Q | Forks 1 and 2
Both request fork 1 | Acquires 1 | Waits | 1 held by P
P takes fork 2 | Eats | Waits | Both held by P
P releases both | Done | Acquires 1 | 2 available
Q takes fork 2 | Done | Eats | Both held by Q
### deadlock-conditions | Deadlock & Coffman Conditions
A holds lock X and wants Y. B holds Y and wants X. Each is waiting for the other to release a lock it cannot reach.
A deadlock is a set of participants that cannot progress because each depends on an event another participant in the set must cause. Classical resource deadlocks require mutual exclusion, hold-and-wait, no preemption, and circular wait.
Represent waiting as edges between tasks. A waits for B's lock and B waits for A's, so the wait-for graph has a cycle for these single-instance locks.
A task that waits a long time can still proceed later. Deadlock differs from starvation, where the system continues serving other tasks, and livelock, where participants keep reacting without making useful progress.
@ trace | A and B acquire the same locks in opposite orders | Event | A | B | Wait-for Edges
A takes X | Holds X | Runnable | None
B takes Y | Holds X | Holds Y | None
A asks for Y | Blocked on Y | Holds Y | A → B
B asks for X | Blocked on Y | Blocked on X | A → B and B → A
### deadlock-strategies | Prevention, Avoidance & Detection
An allocator can either enforce an acquisition rule ahead of time, check a proposed allocation against maximum claims, or let allocations happen and investigate waits.
Prevention removes a necessary deadlock condition. Avoidance grants requests only when the resulting state remains safe. Detection looks for already-stalled resource dependencies, then recovery frees some resources.
Consider five identical units. A holds two and can need up to four. B holds one and can need up to three. With two available, A can finish, return its allocation, and leave enough for B. Granting one extra unit to B would still allow B to finish first.
An unsafe state need not already be deadlocked. It means some allowed future demand pattern may prevent completion. Avoidance needs maximum demand information that many systems lack.
! Banker’s Algorithm, With a Rejected Request | Grant a request tentatively and simulate completion using available resources plus allocations freed by finished jobs. In a separate unsafe case (five units total), suppose A holds two with maximum four, and B holds one with maximum four instead of three. Before granting B a second unit, A needs two and can finish with the two free units. If B takes one more now, each job still needs two but only one is free. That grant is unsafe, so the allocator defers it.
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
Two processes both use virtual address 1200. Each can see a different byte at that address.
An address space is the set of addresses available in an execution context. Binding maps program references to locations at compile, load, or run time depending on the system.
In a simple base-and-limit model, the hardware validates the offset against the limit and adds the process's base. Base 10,000 plus offset 1200 resolves to 11,200. A different base yields another physical byte for the same offset.
Modern paging usually uses page tables instead of one contiguous base. The address-space boundary is still enforced by hardware configured by the OS.
@ trace | Base-and-limit example with limit 2,000 | Context | Virtual Offset | Outcome
A, base 10,000 | 1200 | physical 11,200
B, base 20,000 | 1200 | physical 21,200
A, base 10,000 | 2200 | invalid offset
### allocation-fragmentation | Fragmentation & Contiguous Fit Policies
Free holes are 7, 12, and 9 units. A request for 8 units can fit in two holes, and the policy decides which remainder to leave.
Internal fragmentation wastes capacity inside an allocation. External fragmentation occurs when free capacity is separated into holes. First fit takes the first suitable hole, best fit the smallest suitable hole, and worst fit the largest.
First fit chooses the 12-unit hole and leaves 4. Best fit chooses the 9-unit hole and leaves 1. Worst fit also chooses 12 in this case. If a later request exceeds every remaining hole, it fails despite enough total space.
Splitting and coalescing free space affect later outcomes. One small trace cannot decide which policy is best for all workloads.
! Which Space Is Wasted? | A 6 KiB allocation rounded up to an 8 KiB unit leaves 2 KiB inside the allocated unit. That is internal fragmentation. Free holes of 4 KiB and 7 KiB total 11 KiB, yet cannot satisfy a contiguous 8 KiB request. That is external fragmentation. Neighboring free holes can be coalesced when they become adjacent.
@ table | Independent choices for request 8 and holes 7, 12, 9 | Policy | Hole Chosen | Holes After
First fit | 12 | 7, 4, 9
Best fit | 9 | 7, 12, 1
Worst fit | 12 | 7, 4, 9

## Paging & TLB
? What remains unchanged during a normal page translation? | The offset within the page | The page-table entry | The physical frame number | Translation replaces the page number and keeps the offset.
? Does a TLB miss imply a page fault? | No, the page table may already contain a valid translation | Yes, the page is always on disk | Yes, every miss deletes the mapping | The TLB caches translations.
? Why use multiple page-table levels for sparse allocations? | Unused virtual regions can omit lower-level tables | Every process uses the same physical frames | The offset is no longer needed | Sparse branches can be left absent.
### paging-page-tables | Paging & Page Tables
A 4 KiB virtual page is mapped to physical frame 9. A load 52 bytes into that page reads 52 bytes into frame 9.
Paging divides virtual memory into fixed-size pages and physical memory into frames. A page-table entry records a mapping with flags such as validity and access rights.
The MMU splits the virtual address into its page number and offset. It looks up the frame and checks access. For frame 9 and offset 52, physical byte address is 9 × 4096 + 52 = 36,916.
An invalid mapping or permission violation takes an exception path. A valid mapping does not imply every access type is allowed, and aliases can map distinct virtual pages to the same physical frame.
@ trace | Read virtual page 3 at offset 52 with 4 KiB pages | Event | Virtual Address | Mapping | Physical Address
CPU issues load | Page 3, offset 52 | Await lookup | —
MMU reads PTE | Page 3, offset 52 | Frame 9, readable | Frame 9 chosen
Offset is preserved | Page 3, offset 52 | Frame 9 | 36,916
### translation-lookaside-buffer | Translation Lookaside Buffer
A loop reads two addresses in virtual page 3. Its first access can walk the page table, and the second can use the cached translation.
A TLB caches recent virtual-to-physical translations and their access attributes. A miss requires a translation via a page-table walk or a software refill, depending on the architecture.
The first load of page 3 misses, so translation finds frame 9 and fills the TLB. The second load keeps its own byte offset but reuses the page-to-frame mapping. Address-space identifiers can distinguish mappings for different processes.
The TLB caches mappings, while the data cache caches bytes. A TLB miss can be resolved entirely from page tables in memory. A missing or disallowed page-table entry takes a fault path.
@ trace | Two reads of page 3 in the same address space | Event | TLB | Offset | Outcome
First load | Miss | 52 | Walk finds frame 9
Fill translation | P3 → F9 | 52 | First byte read
Second load | Hit P3 → F9 | 80 | Frame 9 plus 80
### multilevel-inverted-page-tables | Multi-Level & Inverted Page Tables
A process uses a few virtual regions spread far apart. A flat table would reserve entries for the large unused gaps.
A multi-level page table indexes a hierarchy through pieces of the virtual page number. An inverted table holds entries keyed around the physical frames in the system, with metadata identifying mapped virtual pages.
A hierarchy can skip whole absent branches. A walker follows only the levels needed to reach the requested mapping. An inverted design uses lookup machinery such as hashing to find a frame from an address-space identifier plus a virtual page.
Sparse address spaces and physical memory size drive different trade-offs. Multi-level page tables introduce extra walk accesses, and inverted designs must account for shared pages and lookup costs.
! Follow Two Index Levels | For a virtual page number split into outer index 2 and inner index 5, directory entry 2 identifies the lower-level table, and slot 5 identifies the physical frame. An absent directory entry stops the walk for the entire range under that entry. The byte offset is unchanged by the lookup.
@ table | Translation structures and their dominant trade-offs | Structure | Organization | Cost to Inspect
Flat | One slot per virtual page in the range | Space for unused virtual pages
Multi-level | Branches for ranges | Walk depth and allocation of lower levels
Inverted | Entries centered on physical frames | Search and handling of aliases

## Virtual Memory
? What happens after a valid page is brought in for a faulting load? | The instruction can be retried | Every process restarts | The CPU changes the load to a store | The mapping is installed and execution can retry.
? Which replacement policy requires future knowledge? | OPT | FIFO | Clock | OPT evicts the page needed furthest in the future.
? What causes thrashing in this model? | Active page demand exceeds resident capacity and pages keep evicting one another | The CPU never changes page tables | All pages fit and stay resident | The workload spends most of its time paging.
### demand-paging | Demand Paging & Page Faults
A process first reads a mapped file page that has no resident frame. The CPU faults and the kernel obtains the page.
Demand paging brings in or creates a page when an access needs it. A page fault transfers control to the kernel when translation or permissions require intervention.
The kernel checks the access against the process's allowed mappings. For a valid file-backed page, it can find an existing cached frame or start disk I/O. It installs the PTE, invalidates stale translation state as needed, and retries the instruction when the thread resumes.
A fault can mean lazy allocation, copy-on-write, swapped or file-backed content, or an illegal access. Some faults can complete without storage.
@ trace | First valid read of mapped page 5 | Event | Page 5 PTE | Thread | Frame 12
Load faults | Not present | Enters kernel | Free
I/O starts | Not present | Waiting | Reserved
Page read completes | Maps to 12 | Ready | Holds page 5
Load retries | Present | Running | Read succeeds
### page-replacement | FIFO, OPT, LRU & Clock
Three occupied frames hold pages 1, 2, and 3. Page 4 arrives. Choose which page gives up its frame under each policy.
A replacement policy selects a resident page to evict when a new page needs a frame. FIFO chooses the oldest arrival, LRU the least recent access, OPT the furthest next use, and Clock approximates recency with reference bits.
Assume arrival order 1, 2, 3, recent access order 2, 3, 1 from oldest to newest, and future use 1, 2, 3. Then FIFO evicts 1, LRU evicts 2, and OPT evicts 3. Clock follows a hand around frames, clearing set bits and selecting an eligible clear bit.
OPT is a benchmark because future accesses are unknown online. Dirty victims may need writing. A policy that reduces fault count can still pay significant write or bookkeeping costs.
@ table | Independent decisions when page 4 needs a frame | Policy | Rule Used | Victim
FIFO | Earliest loaded | Page 1
LRU | Least recently accessed | Page 2
OPT | Furthest next use | Page 3
Clock | Hand starts at page 1, bits 1/0/1 | Page 2
### thrashing-working-set | Thrashing & Working Set
A loop cycles through pages A, B, C, and D. With three frames and LRU, each new request kicks out the page the loop will soon need.
A working set is the set of pages touched within a recent reference window. Thrashing occurs when high fault activity overwhelms useful execution.
Starting with A, B, C resident in recency order, D evicts A. A then evicts B, B evicts C, and C evicts D. A fourth frame for this loop can keep all four resident after warm-up.
Working sets change between execution phases. An OS can adjust allocation or reduce the number of active processes when combined demands exceed available memory.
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
A driver sets up a storage read into a memory buffer. The CPU can continue scheduling other work during the transfer.
A device driver configures and controls hardware on behalf of the OS. Direct memory access (DMA) lets a device or engine transfer data to or from memory after setup.
The driver provides buffer information and submits a command. The device accesses the mapped buffer and records completion. An interrupt or polling loop tells the driver when it can hand the result to higher layers.
The CPU still manages submission, synchronization, and completion. Drivers must respect buffer lifetime, DMA mapping, and cache-coherency rules on their platform.
@ trace | Read into a prepared 4 KiB buffer | Event | CPU / Driver | Device | Buffer
Driver submits request | Sets up DMA | Command queued | Reserved
Transfer begins | Runs other work | Writes via DMA | Filling
Device completes | Handles completion | Command done | 4 KiB ready
### disk-scheduling | FCFS, SSTF, SCAN & C-SCAN
A mechanical disk head is at cylinder 50, moving upward. Pending requests are 10, 34, and 82.
Disk scheduling arranges pending requests to trade off seek cost, waiting time, and fairness. SCAN services requests in one direction then reverses; C-SCAN services in one direction and wraps back.
FCFS follows arrival order. SSTF first picks 34 because it is 16 cylinders away. SCAN and C-SCAN first serve 82 while moving upward. With cylinders 0–99, SCAN goes to 99, reverses toward 34 and 10, while C-SCAN wraps from 99 to 0 and serves 10 before 34.
Clarify whether an exercise uses SCAN versus LOOK, which reverses at the last pending request. SSDs have no moving head, although I/O ordering and queueing still affect them.
@ table | Cylinder order from head 50 moving upward | Policy | Service Order | First Distance
FCFS | 10 → 34 → 82 | 40
SSTF | 34 → 10 → 82 | 16
SCAN | 82 → 34 → 10 | 32
C-SCAN | 82 → 10 → 34 | 32
### raid-levels | RAID 0, 1, 5 & 10
A storage server has four equal one-terabyte drives. Its usable space and failure tolerance depend on where copies or parity are placed.
RAID combines physical drives into a logical storage layout. Striping distributes blocks, mirroring duplicates blocks, and parity enables reconstruction under a specified failure limit.
RAID 0 stripes across all drives. RAID 1 can mirror the same data across the drives, and common two-way mirrors retain one copy when one member fails. RAID 5 uses distributed single parity. RAID 10 stripes across mirrored pairs.
RAID can preserve availability when a drive fails within the design's tolerance. Deletions and many data-corruption events still require backups. RAID 10 survival under two failures depends on which pair they affect.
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
Rename report.txt to agenda.txt in the same directory. The file contents can stay in the same data blocks.
A directory maps names to filesystem objects such as inodes. An inode contains metadata and information for finding file data. The filename belongs to a directory entry.
Path traversal finds a directory and looks up the leaf name. A rename updates directory entries and required metadata. Two hard links can name the same inode. An open descriptor can keep an object alive after its last directory entry is removed until the open reference is released.
A symbolic link stores a path-like target and has its own object. A hard link refers to the target inode and typically cannot cross filesystem boundaries.
@ trace | Rename and unlink an open file | Event | Directory Entry | Inode 42 | Open Descriptor
Open report.txt | report.txt → 42 | Link count 1 | fd 3 → 42
Rename file | agenda.txt → 42 | Link count 1 | fd 3 → 42
Unlink agenda.txt | No name | Link count 0 | fd 3 usable
Close last descriptor | No name | Eligible for reclaim | Closed
### file-block-allocation | Contiguous, Linked & Indexed Allocation
A four-block file needs its third logical block. The allocation scheme determines how the filesystem finds its physical location.
Contiguous allocation records adjacent ranges. Linked allocation stores a chain of blocks. Indexed allocation stores references in an index that can locate file blocks independently.
For contiguous blocks 40–43, logical block 2 is physical 42, counting from zero. A linked file must follow its chain from the start. An index can address entry 2 directly to learn the corresponding block number.
Contiguous extents improve locality but may need fragmentation-aware growth. Indirection can add metadata I/O and enable sparse or noncontiguous files.
@ table | Access the zero-based logical block 2 | Scheme | Metadata | Access
Contiguous | Start 40, count 4 | Block 42
Linked | 40 → 75 → 120 → 52 | Follow two links to 120
Indexed | [40, 75, 120, 52] | Index entry 2 gives 120
### journaling-wal | Crash Consistency & Journaling
Creating a file can change a directory and inode. A power failure between updates can leave metadata that disagrees unless recovery has a record.
Journaling groups selected filesystem changes into recoverable transactions. Write-ahead logging requires relevant log records to become durable before updates whose recovery depends on them.
The filesystem writes journal records, commits the transaction durably, and later checkpoints the updates to home locations. A crash after the durable commit can replay the committed updates. An incomplete transaction is handled according to the journal design.
Journaling modes protect different data. Metadata journaling alone does not imply every application write reached durable storage. Applications needing durability must use the filesystem and storage synchronization interfaces appropriately.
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
One physical server runs two guest OSes. Each guest sees memory, CPUs, and devices of its own while the host hardware is shared.
A hypervisor manages virtual hardware and mediates access to physical resources. A Type 1 hypervisor runs directly on the platform; a Type 2 product relies on a host OS.
A guest kernel executes ordinary instructions using hardware virtualization. Selected operations can trigger exits that let the hypervisor handle events or emulate device behavior. Nested page translation lets guest-physical addresses map to host-physical pages.
Virtual hardware and scheduling choices affect performance. The Type 1 versus Type 2 distinction describes deployment architecture and does not alone predict every performance or isolation outcome.
@ table | Compare guest execution environments | Setup | Kernels | Resource Mediator
Type 1 VM | Guest kernels | Hypervisor on hardware
Type 2 VM | Host kernel plus guest kernels | Virtualization layer with host OS
Container | Shared host kernel | OS isolation and accounting
### containers-isolation | Containers, Namespaces & Cgroups
A process reports PID 1 inside a container and PID 8123 on the host. Its memory limit comes from a separate mechanism.
A container is an isolated execution environment sharing a host OS kernel. Linux namespaces scope what processes can see, while cgroups account for and control resources.
A PID namespace defines a PID view. A mount namespace can expose a distinct filesystem layout. A cgroup can account for memory used by the processes and enforce a configured limit. Container runtimes combine these tools with filesystem and permissions policies.
Namespace isolation and resource accounting solve different problems. Sharing a kernel is a major difference from a VM, and device access and permissions still depend on configuration.
@ trace | The same worker from two viewpoints | Property | Inside Container | Host
PID | 1 | 8123
Filesystem view | Container mount tree | Host mount tree
Memory accounting | Assigned cgroup | Same cgroup recorded by host
Kernel | Host kernel interfaces | Same kernel
`)
