import type { FlowStep } from './flowchart'

export const starts: Record<string, readonly [string, string]> = {
  'os/what-is-an-os': ['Start With a Running Program', 'Apps use the same processor, memory, and devices. Follow one request to see why an operating system sits between the app and the hardware.'],
  'os/process-memory-layout': ['From Program to Process', 'A program file stores instructions. A process is what the OS creates when those instructions run with their own memory and open resources.'],
  'os/scheduling-metrics': ['One Core, Several Ready Jobs', 'A core can execute one instruction stream at a time in this model. A scheduler chooses who runs, and the timing measures tell you how each job experiences that choice.'],
  'os/race-conditions': ['Two Threads, One Shared Value', 'Each thread can make progress on its own. Problems start when a decision made by one thread depends on a value another thread can change.'],
  'os/address-spaces-binding': ['An Address Has a Context', 'The number used by a program is a virtual address. This chapter starts with simple address translation and then shows how paging handles more flexible layouts.'],
  'os/drivers-and-dma': ['Follow One Request to a Device', 'An app asks the OS for data. A driver turns the request into a command for a particular device, and the device later reports completion.'],
  'os/virtual-machines-hypervisors': ['Decide What Gets Its Own Boundary', 'A VM gives a guest operating system virtual hardware. A container gives a process an isolated view while sharing the host kernel.'],

  'cn/topologies-edge-core': ['From One Link to a Network', 'A link connects adjacent devices. To reach a device farther away, several links and forwarding devices can form a path.'],
  'cn/framing-error-detection': ['What Arrives on the Wire', 'A signal becomes bits at the next device. Framing tells it which bits belong together, and an error check helps it decide whether to accept the frame.'],
  'cn/ipv4-cidr': ['A Destination Is More Than the Next Link', 'Ethernet can deliver a frame across one local network. IP names the final destination so routers can choose one next hop at a time.'],
  'cn/ports-demultiplexing': ['From the Right Host to the Right Program', 'IP gets traffic to a host. Transport adds information that lets the host give that traffic to the correct application socket.'],
  'cn/dns-resolution': ['From a Name to a Connection', 'You usually start with a name such as example.com. DNS supplies the information needed to choose an address before an application connects.'],

  'dbms/files-vs-dbms': ['Start With One Fact', 'A file can record how many seats remain. The database problem starts when multiple people need to read, change, and recover that fact correctly.'],
  'dbms/entities-relationships': ['Model the Things First', 'Name the things the application tracks and decide what distinguishes one instance from another. Then decide where to store their attributes and relationships.'],
  'dbms/functional-dependencies': ['Which Value Determines Which Fact?', 'If knowing one attribute fixes another, the same fact may be repeated in several rows. Start with those dependencies before splitting a table.'],
  'dbms/slotted-pages-heap': ['Rows Have a Physical Home', 'Queries talk about named rows and columns. The storage engine needs a place to put the corresponding bytes and a reliable way to find them again.'],
  'dbms/acid': ['Treat Related Writes as One Operation', 'A transfer has two balance changes. A transaction gives the database a boundary for deciding what to commit, hide from other readers, or undo.'],
  'dbms/steal-no-force-wal': ['After a Crash, Memory Is Gone', 'Recovery starts with whatever made it to durable storage. Track the saved log and saved data page separately to see what can be recovered.'],

  'sql/ddl-dml-dcl-tcl': ['Start With One Table', 'A table has named columns and individual rows. SQL can define that shape, read its values, change them, or decide whether a set of changes takes effect.'],
  'sql/select-distinct-where': ['Decide Which Rows and Columns You Want', 'Start from a source table. WHERE decides which rows survive, SELECT decides which values to show, and DISTINCT can remove repeated results.'],
  'sql/inner-cross-join': ['Match Rows by a Common Value', 'One employee row stores a department ID. A join can look up the department with that ID and return columns from both tables.'],
  'sql/aggregate-functions': ['Change the Unit of a Result', 'A list of orders has one row per order. An aggregate can turn those rows into a total, and grouping can produce a separate total for each employee.'],
  'sql/scalar-multi-correlated': ['Use One Query to Answer Part of Another', 'An inner query can supply a salary threshold, a list of IDs, or a yes-or-no answer for an outer row. Its output shape determines where it fits.'],
  'sql/indexes-explain': ['Same Answer, Different Work', 'SQL describes the result you need. The database can scan all rows or consult an index, and a query plan shows which route it chose.'],

  'dsa/big-o': ['Start by Counting One Operation', 'Pick what matters, such as comparisons. Double the input size and compare how much extra work the algorithm does before naming its growth rate.'],
  'dsa/arrays-dynamic-arrays': ['Start With Numbered Slots', 'An array keeps items in indexed slots. Think about finding, appending, and removing an item before comparing arrays with other collections.'],
  'dsa/hash-tables': ['Look Up by Key', 'A key such as an employee ID names the item you want. Hash tables, trees, and heaps organize stored items for different kinds of lookup and ordering.'],
  'dsa/graph-representations-traversals': ['Draw the Connections Before Traversing', 'Mark each item as a vertex and each connection as an edge. Whether edges have direction or weight determines which traversal can answer the question.'],
  'dsa/binary-search-answer': ['Know Why Half Can Be Discarded', 'A sorted list has a predictable boundary between smaller and larger values. A comparison can remove half the candidates only because that ordering holds.'],
  'dsa/greedy-intervals': ['A Choice Changes What Remains', 'For each algorithm, ask what one choice fixes, which choices remain, and why the algorithm can discard some of them.'],
}

const paths: Record<string, readonly [string, ...string[]]> = {
  'process-memory-layout': ['Four Regions of One Process', 'Code|The editor instructions are mapped into memory.', 'Globals|Long-lived program variables have storage.', 'Heap|Opening a document can allocate an object.', 'Thread stack|A call to save() adds a frame.'],
  'address-spaces-binding': ['Translate an Address With Base and Limit', 'Virtual offset 1200|The process requests an address relative to its region.', 'Limit check|1200 is below the limit of 2000.', 'Add the base|With base 10,000, the physical address is 11,200.'],
  'demand-paging': ['Why a Valid Memory Read Can Pause', 'Load page 5|The mapping exists, but the page is not resident.', 'Kernel handles fault|Locate or load the page into a frame.', 'Update the mapping|Page 5 now points to frame 12.', 'Retry the load|The same instruction can finish.'],
  'deadlock-conditions': ['Read the Wait Cycle', 'Thread A holds X|A cannot advance until it gets Y.', 'Thread B holds Y|B cannot advance until it gets X.', 'loop:Waits A → B → A|Neither blocked thread can reach its release.'],
  'drivers-and-dma': ['Show Who Does the Work', 'Driver|Submits a read with the destination buffer.', 'Device|Writes the received data into RAM using DMA.', 'CPU|Runs other work while bytes move and handles completion.'],
  'disk-scheduling': ['Follow the Disk Head Under SCAN', 'At cylinder 50|Start moving up toward the pending request at 82.', 'At cylinder 82|Serve the request, then continue up to 99.', 'At cylinder 99|Reverse direction and serve 34, then 10.'],
  'journaling-wal': ['What Recovery Can Trust', 'Write journal changes|The directory update is recorded.', 'Make the commit durable|Recovery can replay the transaction.', 'Write home blocks|The normal filesystem locations receive the update.'],
  'mac-learning': ['Why the First and Second Frames Differ', 'A to unknown B|Switch learns A on port 1 and floods the first frame.', 'B replies|Switch learns B on port 2 and sends toward A.', 'A to known B|Switch forwards directly to port 2.'],
  'encapsulation': ['Inside a Frame', 'HTTP bytes|Application data starts the exchange.', 'TCP segment|Adds ports and sequence information.', 'IP packet|Adds end-to-end address information.', 'Ethernet frame|Adds addresses for this link only.'],
  'ipv4-cidr': ['Which Route Matches 192.0.2.140?', '192.0.2.0/24|Covers .0 through .255. Matches.', '192.0.2.128/25|Covers .128 through .255. Also matches.', 'Choose /25|The longer prefix is the more specific match.'],
  'sliding-window': ['An ACK Makes Room in a 3,000-Byte Window', 'Send 2,000 bytes|2,000 in flight, 1,000 left to send.', 'ACK the first 1,000|1,000 remain in flight.', 'Send another 2,000|3,000 are now outstanding.'],
  'tls-https': ['When a Browser Can Start Sending HTTP', 'Client offers parameters|Starts the TLS handshake.', 'Server proves its identity|Browser validates the server certificate and proof.', 'Finished messages|Confirm the handshake so the connection can carry protected data.'],
  'cardinality-er-mapping': ['An Order and Its Line Items', 'Order 72|The parent key identifies one order.', 'Line 1 and line 2|Each line number is unique within this order.', 'Foreign key|Both lines refer to order 72.'],
  'slotted-pages-heap': ['Find a Row After Its Bytes Move', 'Record ID (17, 2)|Find page 17 and slot 2.', 'Slot 2 → 670|Read the offset from the slot directory.', 'Row bytes|Read the row at offset 670. The record ID stayed the same.'],
  'isolation-mvcc': ['One Update, Two Possible Reader Views', 'Old committed value|The row initially contains 10.', 'A writer commits 9|A second version becomes available.', 'Reader’s snapshot|An existing snapshot can see 10 while a newer one sees 9.'],
  'functional-dependencies': ['Find What the Enrollment Key Determines', 'Student, Course|Start with the two key attributes.', 'Student → Department|Add the student’s department.', 'Student + Course → Grade|Add the grade. The closure now has all four attributes.'],
  'keyset-pagination': ['Ask for Rows After a Known Sort Key', 'Last row on current page|Chi, hired_on 2024-02-15, ID 3.', 'Apply cursor|Keep keys greater than (2024-02-15, 3).', 'Sort and limit|The next two rows are Dee and Eli.'],
  'ctes-recursion': ['Follow One Manager Edge at a Time', 'Anchor row|Chi, manager ID 1.', 'Recursive lookup|ID 1 belongs to Ada.', 'Stop|Ada’s manager ID is NULL, so no row matches.'],
  'group-by-having': ['Two Filters at Different Stages', 'WHERE|Keep individual orders of at least 100.', 'GROUP BY|Sum the kept order amounts per employee.', 'HAVING|Keep only employee totals of at least 250.'],
  'recursion-call-stack': ['What the Stack Holds for factorial(4)', 'Call 4, then 3, then 2|Each frame waits with its own multiplier.', 'Base case returns 1|No smaller call is needed.', 'Return through the stack|Multiply by 2, then 3, then 4 to reach 24.'],
  'floyd-reversal': ['Reverse One Pointer Without Losing the List', 'Save B|B is the current successor of A.', 'Redirect A.next|Point to the reversed prefix, empty on this step.', 'Advance to B|The saved reference still reaches the unread suffix.'],
  'kahn-topological-order': ['Release Vertices Only When Ready', 'A starts ready|It has no unmet prerequisites.', 'loop:Pop & decrement|Remove outgoing edges and enqueue new indegree-0 nodes.', 'decision:Queue empty|If emitted < V, a cycle blocks the remaining nodes.'],
  'two-dimensional-dp': ['Fill Part of an LCS Table', 'Base row and column|An empty prefix shares subsequence length zero.', 'Matching last characters|Extend the diagonal cell by one.', 'Different last characters|Take the larger value from the row above or the column to the left.'],
  'process-control-block': ['What the Kernel Needs to Resume a Thread', 'Running thread|Registers hold its current position.', 'Saved context|Kernel records the instruction pointer and stack pointer.', 'Resumed thread|Restored registers let the next instruction continue.'],
  'scheduling-metrics': ['Which Time Are You Measuring?', 'Arrival · 0|The job becomes eligible.', 'First run · 2|Response is 2 ticks.', 'Completion · 7|Turnaround is 7 ticks. The job used 3 CPU ticks and waited for 4.'],
  'translation-lookaside-buffer': ['Which Path a Translation Takes', 'Virtual address|Split into page number and byte offset.', 'decision:TLB lookup|Hit → reuse cached frame. Miss → walk page table & fill TLB.', 'Physical address|Combine frame number with the original offset.'],
  'files-directories-inodes': ['Resolve report.txt', 'Directory entry|The name points to inode 42.', 'Inode 42|The metadata locates the file’s data blocks.', 'Data blocks|Read the bytes and return them through the open descriptor.'],
  'topologies-edge-core': ['Compare Access Star and Core Mesh', 'Access star|Each host links to one shared switch (single point of failure).', 'Edge router|Connects the local access network to external links.', 'Core mesh|Multiple redundant links between routers preserve paths if one link fails.'],
  'arp': ['Find the Gateway Before Sending the Packet', 'Route lookup|Destination is remote. Choose gateway 192.0.2.1.', 'ARP request|Ask for the gateway’s MAC on the local network.', 'ARP reply|Record the gateway IP-to-MAC mapping.', 'Ethernet frame|Send to the gateway MAC while keeping the remote IP destination.'],
  'dns-resolution': ['From Hostname to Address', 'Browser|Asks its recursive resolver for an address.', 'Root and TLD|Point the resolver toward the authoritative server.', 'Authoritative server|Returns the address record.', 'Resolver|Caches the record and answers the browser.'],
  'files-vs-dbms': ['What Happens When Two Buyers Want One Seat', 'Check availability|The reservation updates the row only if seats remain.', 'First buyer|One row updates and the count becomes 0.', 'Second buyer|No row qualifies. The application can show sold out.'],
  'query-lifecycle': ['How SQL Becomes a Plan', 'Parse and bind|Recognize clauses and resolve table and column names.', 'Choose a plan|Compare an index lookup with a table scan.', 'Execute|Read rows and return those that satisfy the query.'],
  'checkpoints-aries': ['What Each Recovery Pass Does', 'Analysis|Find unfinished transactions and pages that may need recovery.', 'Redo|Repeat relevant logged history.', 'Undo|Roll back transactions without a valid commit.'],
  'sql-logical-order': ['Follow Rows Through the Query', 'FROM → WHERE|Start with six orders and keep four above 100.', 'GROUP BY → HAVING|Create three employee groups and keep the one with more than one order.', 'SELECT → ORDER BY|Return employee 3 with count 2 and sort the results.'],
  'outer-joins': ['What a LEFT JOIN Does for Each Employee', 'Read the employee|Gia has a missing department ID.', 'Look for a match|No department row matches.', 'Emit the result|Keep Gia’s row with NULL in the department columns.'],
  'indexes-explain': ['Two Ways to Find Employee 3’s Orders', 'Without a usable index|Read order rows and test each employee ID.', 'With a suitable index|Find entries for ID 3, then fetch any needed base rows.', 'Compare with EXPLAIN|Look for SCAN versus SEARCH in the resulting plan.'],
  'arrays-dynamic-arrays': ['Append to a Full Array', 'Before|Three slots contain A, B, C.', 'Grow|Allocate six slots and copy A, B, C.', 'Append|Write D into the newly available fourth slot.'],
  'tree-traversals': ['Breadth-First Search by Level', 'Root|Start the queue with A.', 'Children|Visit A and enqueue B and C.', 'Next level|Visit B, then C, then D after both earlier children.'],
  'binary-search-answer': ['How a Comparison Narrows the Search', 'loop:Read midpoint|While lo < hi, compare nums[mid] with target.', 'decision:nums[mid] < target?|Yes → lo = mid + 1. No → hi = mid (keep candidate).', 'Return lo|When lo == hi, the shared index is the lower bound.'],
  'fork-exec-wait': ['Spawn and Reap a Child Process', 'fork()|Kernel duplicates the parent descriptor table and creates a child.', 'exec()|Child replaces its address space with the new program.', 'wait()|Parent collects exit status so the child does not linger as a zombie.'],
  'threads-vs-processes': ['Share the House, Keep Separate Desks', 'One process|Owns virtual address space, files, and permissions.', 'Multiple threads|Share heap and globals inside that process.', 'Per-thread state|Each thread keeps its own stack and CPU registers.'],
  'priority-aging': ['Stop Starvation With Aging', 'High-priority stream|Keeps picking newer urgent jobs first.', 'Waiting job ages|Kernel bumps effective priority as wait time grows.', 'Eventually scheduled|The older job rises to the front and runs.'],
  'locks-atomics': ['How a Mutex Guards a Critical Section', 'Acquire attempt|Thread executes an atomic compare-and-swap.', 'Critical section|Only the lock owner reads and updates shared state.', 'Release|Owner clears the lock and wakes one waiting thread.'],
  'containers-isolation': ['Same Kernel, Scoped View', 'Namespaces|Give the worker its own PID, mount, and network views.', 'Cgroups|Limit how much CPU and memory the group may use.', 'Host kernel|Executes syscalls for both host and container processes.'],
  'framing-error-detection': ['Turn Raw Bits Into a Checked Frame', 'Frame delimiters|Mark where the frame starts and ends on the wire.', 'Payload bytes|Carry the upper-layer packet inside.', 'CRC check|Receiver recomputes the remainder and drops corrupted frames.'],
  'link-state-routing': ['Build a Shortest-Path Map', 'Flood link states|Each router shares its direct neighbor costs.', 'Assemble graph|Every router builds the same network topology.', 'Run Dijkstra|Compute the lowest-cost next hop to each subnet.'],
  'ports-demultiplexing': ['Hand Bytes to the Right Socket', 'IP delivers to host|Matches the destination IP address.', 'Read port numbers|Transport checks protocol and destination port.', 'Socket buffer|Delivers bytes to the matching listening program.'],
  'keys-constraints': ['Guarantee Valid References', 'Candidate key|Uniquely identifies each row with no extra columns.', 'Primary key|Chosen identifier enforced to be unique and non-null.', 'Foreign key|Ensures child rows point to an existing parent row.'],
  'first-second-normal-form': ['Remove Repeating Groups and Partial Dependencies', 'Unnormalized sheet|One cell holds multiple course names.', '1NF|Split into atomic values: one row per student and course.', '2NF|Move attributes depending only on Student into their own table.'],
  'extendible-hashing': ['Grow the Directory Only When Needed', 'Hash suffix|Use the lowest d bits to index the directory.', 'Bucket full|Split only the overflowing bucket and increase local depth.', 'Directory doubles|Only when local depth would exceed global depth.'],
  'acid': ['From Two Updates to One Commit', 'BEGIN|Start a transaction boundary for debit and credit.', 'Log & validate|Record undo/redo intent and check constraints.', 'COMMIT or ROLLBACK|Either both changes survive or neither does.'],
  'select-distinct-where': ['Filter First, Shape Output Second', 'FROM table|Start with all candidate rows.', 'WHERE predicate|Drop rows that evaluate to false or unknown.', 'SELECT & DISTINCT|Compute requested columns and remove duplicate output rows.'],
  'union-union-all': ['Combine Two Result Sets', 'Align columns|Both queries must return the same column count and compatible types.', 'UNION ALL|Stack every row from both queries, keeping duplicates.', 'UNION|Deduplicate the combined rows into distinct results.'],
  'lag-lead-running-totals': ['Compute Values Across Ordered Neighbors', 'PARTITION & ORDER|Group employee rows and sort by date then ID.', 'LAG / LEAD|Peek at the previous or next row without collapsing rows.', 'Running SUM|Accumulate every amount from the first row up to the current row.'],
  'monotonic-stack-queue': ['Keep Candidates in Useful Order', 'New value arrives|Compare it against the top of the stack.', 'Pop dominated items|Discard earlier entries that can never be the answer.', 'Push current|Store index so future values can resolve against it.'],
  'hash-tables': ['Direct Lookup by Key', 'Hash function|Turn a key like "ada" into an integer.', 'Bucket index|Take the hash modulo the table size.', 'Collision probe|Follow the chain or next slot until the key matches.'],
  'binary-heaps': ['Maintain the Smallest or Largest at the Root', 'Insert at leaf|Place the new value at the next open array slot.', 'Sift up|Swap with its parent while heap order is violated.', 'Root ready|Minimum or maximum is always readable at index 0.'],
  'dijkstra-bellman-ford': ['Relax Edges Until Distances Settle', 'loop:Pop closest node|Pick smallest-distance entry; skip if stale.', 'decision:d + w < dist[v]?|Yes → update dist[v] and push to priority queue.', 'Repeat until empty|All reachable non-negative shortest paths are final.'],
  'compare-sort-select': ['Partition vs Merge Divide-and-Conquer', 'Merge Sort|Split in half, sort both halves, then merge in linear time.', 'Quick Sort|Partition around a pivot and recursively sort both sides.', 'Quickselect|Partition like Quick Sort, but recurse into only the side holding k.'],
  'greedy-intervals': ['Commit Early When Choice Is Safe', 'Sort by finish time|Put intervals that end soonest first.', 'Check overlap|Skip any interval starting before the last kept end.', 'Take compatible interval|Leaves the maximum remaining timeline for future choices.'],
}

export function lessonFlow(id: string): { title: string; steps: FlowStep[] } | undefined {
  const flow = paths[id]
  if (!flow) return
  return {
    title: flow[0],
    steps: flow.slice(1).map((entry) => {
      const [rawName, detail] = entry.split('|')
      if (rawName.startsWith('decision:')) return { name: rawName.slice(9), detail, kind: 'decision' as const }
      if (rawName.startsWith('loop:')) return { name: rawName.slice(5), detail, kind: 'loop' as const }
      return { name: rawName, detail, kind: 'step' as const }
    }),
  }
}
