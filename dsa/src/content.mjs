import { readCourse } from '../../packages/core/src/course-data.mjs'

export const dsaGroups = readCourse(`
# Foundations
## Complexity & Recursion
? What does O(n) describe? | An asymptotic upper bound that grows linearly | An exact count of n machine instructions | A guarantee of constant memory | Big-O bounds growth for sufficiently large n.
? What stops a recursive function? | A base case reachable from every recursive path | Saving the input twice | Calling itself with the original input forever | Recursive arguments must progress toward a base case.
? What space can a linear-depth recursive function use even with no arrays? | O(n) call stack | O(1) in every language | O(n²) by definition | Pending calls retain their frames.
+ Fibonacci Number | Easy | fibonacci-number
+ Pow(x, n) | Medium | powx-n
### big-o | Time & Space Complexity
Double a list from 100 to 200 items. A single scan does about twice the work, while checking all pairs does about four times the work.
Time complexity describes how work grows with input. Space complexity describes memory growth, with auxiliary space counting working memory beyond input and sometimes output as explicitly defined.
A scan uses O(n) comparisons and can keep O(1) working variables. Checking unordered pairs performs n(n−1)/2 comparisons. A binary search halves the remaining sorted range at each iteration, yielding O(log n) comparisons.
Name the input variables, operation, and case you are bounding. Average-case hashing depends on assumptions, and amortized analysis describes total cost across an operation sequence.
@ table | Growth compared at 100 and 200 items | Operation | n=100 | n=200
Full scan | 100 | 200
Unordered pairs | 4,950 | 19,900
Binary search maximum comparisons | 7 | 8
### recursion-call-stack | Recursion & The Call Stack
Compute factorial(4). Each call retains its multiplier until its smaller subproblem answers.
Recursion solves a problem by calling the same routine on smaller inputs. A call frame retains local state, arguments, and the place to return.
factorial(4) waits for factorial(3), which waits for factorial(2), which reaches factorial(1). Returning 1 lets callers multiply by 2, then 3, then 4 to obtain 24.
Prove the smaller input reaches a base case. Stack depth matters separately from total calls. An iterative loop can avoid deep stacks in languages without guaranteed tail-call optimization.
@ trace | Factorial of 4 with base case factorial(1)=1 | Event | Pending Multipliers | Returned Value
Calls descend | 4, 3, 2 | —
Base case returns | 4, 3, 2 | 1
Resolve factor 2 | 4, 3 | 2
Resolve factor 3 | 4 | 6
Resolve factor 4 | None | 24

# Linear Data Structures
## Arrays & Famous Array Algos
? What gives a fixed-width array constant-time indexing? | The address comes from base plus index times element size | It scans each earlier item first | Array elements are always indexed by hash | The formula identifies the location directly.
? When is a shrinking sliding window easiest to prove correct? | When validity changes monotonically with pointer movement | When expanding and shrinking change nothing | When every value is unknown | Monotonic behavior allows skipped candidates to stay invalid or dominated.
? Why can repeated append still be amortized O(1) after an expensive resize? | Capacity grows geometrically and total copies stay linear | Each resize costs zero | The array never copies existing values | Doubling spreads copy work over many appends.
+ Two Sum II | Medium | two-sum-ii-input-array-is-sorted
+ Sort Colors | Medium | sort-colors
+ Container With Most Water | Medium | container-with-most-water
+ Longest Substring Without Repeating Characters | Medium | longest-substring-without-repeating-characters
+ Minimum Size Subarray Sum | Medium | minimum-size-subarray-sum
+ Subarray Sum Equals K | Medium | subarray-sum-equals-k
+ Maximum Subarray | Medium | maximum-subarray
### arrays-dynamic-arrays | Arrays & Dynamic Arrays
Append D to an array with capacity three containing [A,B,C]. A growable array allocates a larger backing store.
An array stores fixed-width elements in indexed contiguous slots. A dynamic array tracks length and capacity and resizes the backing store when required.
At capacity three, allocate six slots, copy A, B, and C, then write D at index three. Most appends write just one slot, while doubling makes total copies across many appends proportional to the number of elements.
Insertion in the middle can require shifts. Reserving capacity helps when size is known, and raw references into the backing array may be invalidated by growth.
@ trace | Append D to a full capacity-three array | Event | Logical Values | Capacity | Work
Before append | A, B, C | 3 | Array full
Reallocate | A, B, C | 6 | Copy 3 values
Append D | A, B, C, D | 6 | Write slot 3
### two-pointers-dutch-flag | Two Pointers & Dutch National Flag
Find a target sum in a sorted array, or sort a list containing only 0, 1, and 2.
Two-pointer algorithms eliminate candidates by moving positions according to an invariant. Dutch National Flag keeps a prefix of zeros, a middle of ones, an unknown range, and a suffix of twos.
On [1,4,6,9] with target 10, endpoints 1 and 9 match. In flag sorting [2,0,1], exchange 2 with the rightmost unknown and shrink the right boundary. Inspect the swapped-in 1 before continuing. Swap the 0 into the low region.
Moving the low pointer after an oversized pair would discard the wrong side in sorted two-sum. In flag sorting, the item brought from the unknown right end still needs classification.
@ trace | Partition [2, 0, 1] by low, scan, high | Event | Array | low / scan / high
Start | 2, 0, 1 | 0 / 0 / 2
Move 2 to suffix | 1, 0, 2 | 0 / 0 / 1
Skip known 1 | 1, 0, 2 | 0 / 1 / 1
Move 0 to prefix | 0, 1, 2 | 1 / 2 / 1
### sliding-window | Sliding Window
Find the shortest contiguous segment summing to at least 7 in [2,3,1,2,4,3].
A sliding window maintains a condition or statistic over a contiguous range while its endpoints move.
Expand until the running sum reaches 7. Then shrink while valid, recording lengths. The last window [4,3] has sum 7 and length 2. With all values positive, removing a left value cannot increase the sum.
Negative values break the monotonic reasoning used here. Other window problems use a frequency map or monotonic deque to maintain their own invariants.
@ trace | Selected windows in the positive-number example | Event | Window | Sum | Best Length
First valid window | 2,3,1,2 | 8 | 4
Later valid window | 1,2,4 | 7 | 3
Final shrink | 4,3 | 7 | 2
### prefix-sums-kadane | Prefix Sums & Kadane's Algorithm
For [−2,3,−1,4], answer interval sums and find the maximum sum of any nonempty contiguous subarray.
Prefix sums cache cumulative totals, making a range sum the difference of two prefixes. Kadane tracks the best subarray ending at each position and the best over all endings.
The prefixes are [0,−2,1,0,4]. Subarray indices 1 through 3 sum to 4−(−2)=6. Kadane starts with −2, then chooses 3, extends to 2, and extends to 6.
For all-negative data in a nonempty variant, initialize from the first value. A zero initialization incorrectly permits an empty answer.
@ trace | Kadane on −2, 3, −1, 4 | Event | Current Value | Best Ending Here | Best Overall
Start | −2 | −2 | −2
Read 3 | 3 | 3 | 3
Read −1 | −1 | 2 | 3
Read 4 | 4 | 6 | 6

## Linked Lists
? What extra reference does a doubly linked node store? | A previous link | The full list array | A hash of its index | The previous link enables backward traversal.
? What must be saved before reversing the current next pointer? | The original successor | The total input size in bytes | A newly allocated duplicate list | Keep the successor so the unread suffix is reachable.
? Why do fast and slow pointers meet inside a cycle? | Their distance changes by one per step modulo the cycle length | They move at the same speed forever | The slow pointer skips every other node | A relative speed of one visits every relative position.
+ Reverse Linked List | Easy | reverse-linked-list
+ Linked List Cycle | Easy | linked-list-cycle
+ Merge Two Sorted Lists | Easy | merge-two-sorted-lists
### singly-doubly-linked | Singly & Doubly Linked Lists
Remove B from A → B → C. With a previous link, the node can help identify both sides to reconnect.
A linked list stores nodes joined by references. Singly linked nodes have a successor, and doubly linked nodes additionally have a predecessor.
In a singly linked list, given A, update A.next to C. In a doubly linked list, also set C.prev to A. Removing at a boundary updates head or tail as needed.
Linked lists avoid shifting later elements but generally require linear scanning for indexed access. A doubly linked list trades extra pointers and updates for local deletion and backward traversal.
@ table | Remove B between A and C | Structure | Updates | Needed Information
Singly linked | A.next = C | Previous node A
Doubly linked | A.next = C, C.prev = A | Neighbors via B
### floyd-reversal | Floyd's Cycle Detection & Reversal
One list links A → B → C → B. A second list ends at C and can be reversed by changing its next pointers.
Floyd's algorithm compares a slow one-step pointer with a fast two-step pointer. Iterative reversal redirects each next pointer toward the already processed prefix.
For the cycle example, the pointers first reach B and C, then C and C, proving a cycle. For the finite list, save each successor before rewiring. Move previous and current forward until current is null.
Check the fast pointer and its successor before advancing. Reversing a potentially cyclic list requires first deciding how the cycle should be handled.
@ trace | Reverse the finite list A → B → C | Event | Reversed Prefix | Unprocessed Suffix
Start | Empty | A → B → C
Redirect A.next | A | B → C
Redirect B.next | B → A | C
Redirect C.next | C → B → A | Empty

## Stacks & Queues
? What element leaves a stack first? | The most recently pushed item | The earliest pushed item | The smallest item | A stack is LIFO.
? What does a deque support? | Insert and remove at both ends | Removal only from the middle | Automatic sorting of every value | A deque has two accessible ends.
? Why can a sliding-window maximum remove a smaller older candidate? | The newer larger candidate dominates it and expires later | Removing it keeps the deque strictly sorted ascending | Only the most recently added item can ever be maximum | The smaller candidate cannot win while both are present.
+ Valid Parentheses | Easy | valid-parentheses
+ Daily Temperatures | Medium | daily-temperatures
+ Sliding Window Maximum | Hard | sliding-window-maximum
### stacks-queues-deques | Stack, Queue & Deque
A browser Back button, a print spool, and a task scheduler have different rules for which end of a collection receives work.
A stack is last-in, first-out. A queue is first-in, first-out. A deque allows insertion and removal at both ends.
Push A, B, and C onto a stack and pop C. Enqueue A, B, and C into a queue and remove A. A deque can also prioritize a retry by adding it to the front.
Choose a structure with efficient supported operations. Removing from the beginning of a simple contiguous array can shift subsequent values, unlike a circular buffer or linked queue.
@ table | Remove one element after adding A, B, C | Structure | Operation | First Returned
Stack | Pop | C
Queue | Dequeue | A
Deque | Pop front or back | A or C
### monotonic-stack-queue | Monotonic Stack & Monotonic Queue
For temperatures [70,72,71,75], find the next warmer day, then consider tracking a maximum over a sliding window.
A monotonic stack retains unresolved candidates in value order. A monotonic deque retains candidate extrema in both arrival order and monotone value order.
At 72, pop 70 and resolve its warmer day. At 75, pop 71 and 72. For a window maximum, remove expired indices from the front and dominated smaller values from the back before inserting a new index.
Store indices when you need distances or expiration. Each element enters and leaves at most once, so the nested-looking loop can perform O(n) total work.
@ trace | Resolve next warmer temperatures | Event | Pending Indices | Resolved
Read day 0 at 70 | 0 | —
Read day 1 at 72 | 1 | Day 0 waits 1
Read day 2 at 71 | 1, 2 | —
Read day 3 at 75 | 3 | Day 2 waits 1, day 1 waits 2

# Hashing, Trees & Heaps
## Hashing
? What is a hash collision? | Two keys map to the same location or hash value | A missing key is always an error | Equal keys must have different hashes | Collisions are possible even for distinct keys.
? Why check a complement before inserting the current item in Two Sum? | To avoid reusing the same index | To stop all collisions | To sort the output | Only earlier positions exist in the map.
? Why does high load matter for open addressing? | Probe sequences can grow longer | Hashing becomes a binary search | Empty buckets become permanent matches | More occupied slots make finding space harder.
+ Two Sum | Easy | two-sum
+ Group Anagrams | Medium | group-anagrams
+ Longest Consecutive Sequence | Medium | longest-consecutive-sequence
### hash-tables | Hash Tables & Collision Handling
Keys 12 and 22 both map to bucket 2 when the index is key mod 10. Store and retrieve both without confusing them.
A hash table maps keys to buckets using a hash function and tests equality during lookup. Chaining stores colliding keys per bucket, while open addressing searches alternative slots.
Insert 12 at bucket 2. A chained design places 22 in the same bucket. Linear probing puts 22 in the next suitable slot. A lookup for 22 begins at bucket 2 and verifies key equality.
Expected constant-time operations require suitable hashing and load control. Open addressing must handle deletion carefully because clearing a slot can break the probe path for another key.
@ trace | Linear probing with index key mod 10 | Event | Slot 2 | Slot 3 | Outcome
Insert 12 | 12 | Empty | First slot available
Insert 22 | 12 | 22 | Collision and one probe
Find 22 | Key differs | Key matches | Value returned
### frequency-two-sum | Frequency Maps & Two Sum
Find two distinct indices totaling 9 in [2,7,11,15]. At each value, ask whether its complement appeared earlier.
A frequency map records counts by key. A complement map stores earlier indices keyed by value so a pair can be found without scanning all pairs.
Read 2, look up 7, then store 2 → 0. Read 7, look up 2, and return indices 0 and 1. An anagram grouping can instead use normalized counts or a sorted signature as the map key.
Choose the stored value according to the task: index, count, or a list of positions. Duplicate values may be valid if they occupy distinct positions.
@ trace | Two Sum with target 9 | Event | Value | Complement | Earlier Map
Index 0 | 2 | 7 missing | Add 2 → 0
Index 1 | 7 | 2 found | Return 0, 1

## Trees
? Which structure supports breadth-first traversal? | Queue | Only a single running sum | An unordered set without a frontier | A queue processes parents before the next depth.
? Where do smaller keys normally go in a BST with unique keys? | Left subtree | Right subtree | Any subtree without constraints | The ordering guides search.
? Why can an unbalanced BST have O(n) lookup? | Its shape may become a chain | It hashes each edge | Its height is always log n | A chain forces one comparison per level.
+ Binary Tree Level Order Traversal | Medium | binary-tree-level-order-traversal
+ Maximum Depth of Binary Tree | Easy | maximum-depth-of-binary-tree
+ Invert Binary Tree | Easy | invert-binary-tree
+ Validate Binary Search Tree | Medium | validate-binary-search-tree
+ Lowest Common Ancestor of a Binary Search Tree | Medium | lowest-common-ancestor-of-a-binary-search-tree
+ Kth Smallest Element in a BST | Medium | kth-smallest-element-in-a-bst
### tree-traversals | Binary Trees, DFS & BFS
A root A has children B and C, and B has child D. Visit in depth-first order or process level by level.
A binary tree gives each node up to two children. Depth-first traversal explores a branch before peers. Breadth-first traversal expands nodes in increasing distance from the root.
Preorder emits A, B, D, C. Inorder emits D, B, A, C when D is B's left child. BFS emits A, B, C, D by maintaining a queue of discovered nodes.
DFS uses stack space proportional to tree height, while BFS can keep a full frontier. Check memory requirements against the tree's shape.
@ trace | BFS with A → B,C and B → D | Event | Queue Before | Visit | Queue After
Start at A | A | A | B, C
Expand B | B, C | B | C, D
Expand C | C, D | C | D
Expand D | D | D | Empty
### binary-search-trees | BSTs & Balanced Search
Search for 6 in a tree with root 8, left child 4, and 4's right child 6.
A binary search tree constrains keys in each subtree using a node's key. A balanced variant limits height to keep operations efficient as the set changes.
Compare 6 with 8 and go left, then compare with 4 and go right. Inorder traversal of a valid BST emits keys in sorted order. Balancing can rotate local branches while preserving their key order.
Validating only immediate child comparisons misses a descendant that violates an ancestor's bound. Carry lower and upper bounds, or check the inorder sequence with an explicit duplicate policy.
@ trace | Search for key 6 | Event | Current Node | Comparison | Next
Start | 8 | 6 < 8 | Left
Second lookup | 4 | 6 > 4 | Right
Found | 6 | Equal | Return node

## Heaps & Tries
? What does the root of a min-heap hold? | A minimum key | The median | A random leaf key | Every parent is at most its children.
? Why use a min-heap of size k for the k largest values? | Its root is the current cutoff | It keeps all n values ordered | It avoids comparisons altogether | Only a value above the minimum can improve the kept set.
? Why distinguish “a prefix exists” from “a word exists” in a trie? | An internal node may lack an end-of-word marker | A trie stores no letters | Every prefix ends a stored word automatically | The marker tracks which paths are complete keys.
+ Kth Largest Element in an Array | Medium | kth-largest-element-in-an-array
+ Top K Frequent Elements | Medium | top-k-frequent-elements
+ Find Median from Data Stream | Hard | find-median-from-data-stream
+ Implement Trie | Medium | implement-trie-prefix-tree
+ Design Add and Search Words Data Structure | Medium | design-add-and-search-words-data-structure
### binary-heaps | Heaps, Heapify & Top-K
Keep the two largest values while processing [7,2,9,5]. A two-element min-heap stores the current winners.
A binary heap stores a complete tree with a local ordering property. Bottom-up heapify builds a heap in linear time, and individual push or pop operations are logarithmic.
Insert 7 and 2. The cutoff is 2. Replace 2 with 9, making 7 the minimum of the kept values. Ignore 5 because it falls below 7. The two largest are 7 and 9.
A heap orders its root, rather than exposing a fully sorted traversal. If output order matters, extract in order or sort the retained values.
@ trace | Keep k=2 largest values | Event | Value | Kept Heap Contents | Cutoff
First two values | 7, 2 | 2, 7 | 2
Next value | 9 | 7, 9 | 7
Final value | 5 | 7, 9 | 7
### tries | Tries & Prefix Trees
Store cat, car, and care. The path c → a → r represents a word and also a prefix of another word.
A trie stores key prefixes along edges. Nodes can carry an end-of-key marker to distinguish full keys from intermediate prefixes.
cat and car share the c and a nodes. Their last letters branch. care continues beyond the terminal node for car. To find prefixes, traverse the query characters without requiring a terminal marker at the final node.
Time is proportional to traversed key length under efficient child lookup. Sparse child maps trade overhead and flexibility against fixed alphabet arrays.
@ table | Queries after inserting cat, car, care | Query | Path Exists | Whole Word
ca | Yes | No
car | Yes | Yes
care | Yes | Yes
cab | No | No

# Graphs
## Traversals & Ordering
? What does BFS find in an unweighted graph? | Minimum edge-count paths from its start | Maximum weighted paths | A minimum spanning tree in all weighted graphs | BFS discovers vertices by level.
? What is the initial Kahn frontier? | Vertices with indegree zero | The highest-numbered vertices | All vertices with no outgoing edges | They have no unmet prerequisites.
? How does Kahn's algorithm detect a cycle? | The queue empties before all vertices are emitted | Every vertex is emitted twice | Every edge becomes undirected | Remaining vertices still depend on one another.
+ Number of Islands | Medium | number-of-islands
+ Rotting Oranges | Medium | rotting-oranges
+ Course Schedule | Medium | course-schedule
+ Course Schedule II | Medium | course-schedule-ii
### graph-representations-traversals | Graph Representation, BFS & DFS
In A–B, A–C, and B–D, explore from A and count edges to D.
An adjacency list stores each vertex's neighbors. A matrix stores edge presence for each possible pair. BFS uses a queue, and DFS uses recursion or an explicit stack.
With adjacency lists, BFS and DFS run in O(V+E) when each vertex and edge is processed once. BFS discovers D at distance two. DFS can explore through B to D before returning to C.
Mark discovered vertices before enqueuing to avoid duplicate work. Add an outer loop to traverse disconnected graphs, and preserve directed-edge orientation when applicable.
@ trace | BFS from A over an unweighted graph | Event | Frontier | Newly Assigned Distance
Discover A | A | A:0
Expand A | B, C | B:1, C:1
Expand B | C, D | D:2
Expand C and D | Empty | —
### kahn-topological-order | Cycle Detection & Kahn's Algorithm
Course A unlocks B and C. B and C both precede D. Produce an order that satisfies every prerequisite.
A topological order lists a directed acyclic graph's vertices so each edge goes forward. Kahn repeatedly removes a vertex with zero remaining indegree.
Start with A. Removing its outgoing edges makes B and C available. Processing both lowers D's indegree to zero. A, B, C, D and A, C, B, D are both legal.
If the ready queue is empty while vertices remain, there is a cycle. In depth-first cycle detection, track nodes currently on the recursion stack to detect a back edge.
@ trace | Prerequisites A→B, A→C, B→D, C→D | Event | Ready | Emitted | Remaining D Indegree
Initialize | A | — | 2
Remove A | B, C | A | 2
Remove B | C | A, B | 1
Remove C | D | A, B, C | 0

## Shortest Paths & Connectivity
? Why does Dijkstra require nonnegative edge weights? | A settled distance cannot later improve through a negative edge | A priority queue cannot hold negative numbers | The graph must be undirected | Nonnegative weights make the settled frontier final.
? What does disjoint-set union track? | Which elements belong to the same component | The cheapest route to every vertex | A complete adjacency matrix | DSU merges and queries sets.
? What does Kruskal do when the lightest next edge connects vertices already in one component? | Skips it | Adds a duplicate component | Restarts with the heaviest edge | The edge would create a cycle.
+ Network Delay Time | Medium | network-delay-time
+ Cheapest Flights Within K Stops | Medium | cheapest-flights-within-k-stops
+ Redundant Connection | Medium | redundant-connection
+ Min Cost to Connect All Points | Medium | min-cost-to-connect-all-points
### dijkstra-bellman-ford | Dijkstra & Bellman–Ford
A→B costs 2, A→C costs 5, and B→C costs 1. The route through B improves C from 5 to 3.
Relaxing an edge checks whether a known path to its source plus the edge weight improves the destination. Dijkstra settles minimum tentative distances with nonnegative weights; Bellman–Ford repeatedly relaxes all edges.
Settle A, then B at cost 2. Its edge lowers C to 3 before C is settled. With negative edges, Bellman–Ford allows repeated improvements, and a reachable negative cycle can be detected with an extra pass.
Reconstruct the path using parents. A bounded number of edges, such as a flight-stop constraint, needs a state or worked passes that respect that bound.
! An Edge Dijkstra Cannot Settle Safely | With edges A→B=2, A→C=5, and C→B=−4, the shortest A→B distance is 1 via C. Dijkstra can settle B too early. Bellman–Ford checks edge improvements across repeated passes, so B can change from 2 to 1. If a reachable edge can still improve a distance after V−1 passes, a reachable negative cycle exists.
@ trace | Dijkstra from A | Event | Settled Nodes | Distance B | Distance C
Read A's edges | A | 2 | 5
Settle B and relax C | A, B | 2 | 3 via B
Settle C | A, B, C | 2 | 3 final
### dsu-mst | Union-Find, Kruskal & Prim
Connect four sites using cheapest links without forming a redundant loop. The graph carries weighted edges.
Disjoint-set union records components using parent representatives. Kruskal sorts edges and adds those connecting different components. Prim grows one tree by repeatedly selecting a light boundary edge.
For edges AB=1, BC=2, AC=3, CD=4, Kruskal adds AB and BC, skips AC because A and C already share a component, and adds CD. The resulting tree costs 7.
Path compression and union by size make DSU operations efficient. An MST minimizes total connection cost; a shortest-path tree minimizes distances from one source under its path criterion.
! Prim On the Same Four Sites | Starting at C, Prim adds BC=2, then AB=1 from the boundary of the current tree, then CD=4. The order differs from Kruskal’s, but the total is still 7. Prim evaluates edges crossing the current cut. Kruskal evaluates the global sorted edge list and uses connectivity to reject cycles.
@ trace | Kruskal on A, B, C, D | Event | Edge | Components | Total
Add cheapest | AB=1 | AB / C / D | 1
Connect C | BC=2 | ABC / D | 3
Skip cycle | AC=3 | ABC / D | 3
Connect D | CD=4 | ABCD | 7

# Searching & Sorting
## Searching
? What permits binary search on a feasibility function? | Its outcomes are monotone across the candidate range | The predicate is random | Every feasible point is an isolated island | Monotonicity permits discarding one half.
? What does lower_bound usually find? | First element at least the target | Last element strictly below it | An arbitrary equal element | It identifies the lower insertion position.
? In a rotated sorted array with unique values, what guides elimination? | At least one half is individually sorted | No half can be sorted | The maximum is always in the middle | A sorted half can be tested for target membership.
+ Binary Search | Easy | binary-search
+ Search in Rotated Sorted Array | Medium | search-in-rotated-sorted-array
+ Koko Eating Bananas | Medium | koko-eating-bananas
### binary-search-answer | Binary Search & Search on Answer
Find the first value at least 6 in [1,3,5,7,9]. The same pattern can find the lowest feasible time or capacity.
Binary search narrows an interval using a sorted ordering or monotone predicate. A lower-bound implementation can maintain a half-open interval of candidate indices.
Start with [0,5), test index 2 with value 5, and move low to 3. Test index 4 with value 9 and move high to 4. Test index 3 with value 7 and move high to 3. Both bounds then equal the answer 3.
Choose boundaries and loop updates together. Return the sentinel index n when all elements are below the target. When searching over answers, prove monotonicity before using the pattern.
@ trace | Lower bound of 6 in [1,3,5,7,9] | Event | Interval Before | Mid Value | Interval After
Mid 2 | [0,5) | 5 | [3,5)
Mid 4 | [3,5) | 9 | [3,4)
Mid 3 | [3,4) | 7 | [3,3)

## Sorting
? What distinguishes stable sorting? | Equal keys retain prior relative order | It always uses constant memory | It never compares keys | Stability matters when another attribute establishes prior order.
? Which partition algorithm finds a kth element without sorting both halves? | Quickselect | Merge sort | Counting sort of the whole range | Quickselect follows the relevant partition only.
? Why must each pass of LSD radix sort be stable? | Earlier processing of less significant digits must be preserved on ties | Unstable sorting would lose the maximum digit length | Stability reduces time complexity from O(nd) to O(n) | Later passes build on the earlier order when current digits match.
+ Sort an Array | Medium | sort-an-array
+ Kth Largest Element in an Array | Medium | kth-largest-element-in-an-array
### compare-sort-select | Merge Sort, Quick Sort & Quickselect
Sort [7,2,9,4] or find only its second-largest value. The target changes which work needs doing.
Merge sort recursively sorts halves then merges. Quicksort partitions around pivots and sorts both sides. Quickselect partitions and recurses or iterates only into the side that can contain the desired rank.
Merge [2,7] with [4,9] into [2,4,7,9]. With pivot 7, partition lower [2,4], equal [7], higher [9]. The second-largest rank is the pivot here, so quickselect can stop.
Merge sort is O(n log n), while quicksort and quickselect depend on pivot quality. Randomized quickselect has expected linear work but worst-case quadratic work. Duplicates favor a three-way partition.
@ trace | Quickselect for second-largest with pivot 7 | Event | Lower | Equal | Higher
Partition completed | 2, 4 | 7 | 9
Check desired rank | Too low | Answer 7 | Only largest
### counting-radix | Counting Sort & Radix Sort
The values [3,1,2,1] belong to a small integer range. Counting the values can replace comparisons.
Counting sort counts occurrences by key and can rebuild ordered output directly, with a stable variant using prefix positions. Radix sort processes fixed-size keys by digits.
Counts for 1, 2, and 3 are 2, 1, and 1. Emit 1 twice, then 2 and 3. LSD radix sort can use a stable counting pass per digit, preserving lower-digit order inside the current digit's ties.
Counting sort depends on the key range, which can be too large for sparse values. Radix sort depends on digit representation, base, and pass count.
! Two Stable Digit Passes | Sort [21,13,12] by units first to get [21,12,13]. Sort by tens next. The two values with tens digit 1 keep their order from the first pass, giving [12,13,21]. An unstable final pass might swap 12 and 13 and lose the units ordering.
@ table | Counts for [3,1,2,1] | Key | Count | Output Positions
1 | 2 | 0, 1
2 | 1 | 2
3 | 1 | 3

# Algorithmic Paradigms
## Greedy & Backtracking
? Why choose the earliest finishing compatible interval? | It leaves the most room for subsequent choices | It always starts earliest | It always has the greatest weight | For maximum count, the exchange argument supports this choice.
? What must backtracking restore after exploring a choice? | State used by other branches | The input file from disk | Every unrelated branch's output | Undo the local choice.
? Why can the same unweighted interval greedy rule fail for weighted intervals? | An early finish may sacrifice a much larger weight | Intervals no longer have endpoints | Sorting becomes impossible | The objective changes the exchange argument.
+ Merge Intervals | Medium | merge-intervals
+ Non-overlapping Intervals | Medium | non-overlapping-intervals
+ Jump Game | Medium | jump-game
+ Permutations | Medium | permutations
+ Subsets | Medium | subsets
+ Combination Sum | Medium | combination-sum
+ N-Queens | Hard | n-queens
### greedy-intervals | Greedy Interval & Choice Patterns
Select as many nonoverlapping meetings as possible from [1,4), [2,3), and [3,5).
A greedy algorithm makes a local choice that can be justified as compatible with an optimal solution. For unweighted interval selection, earliest finish gives a valid exchange argument.
Choose [2,3) first. Because it ends at 3, [3,5) is compatible, giving two meetings. If an optimal schedule has a different first interval, exchanging it for the earliest-finishing one preserves its later options.
Merging overlapping intervals solves a different task and usually sorts by start. Weighted scheduling may need DP instead of earliest-finish selection.
@ trace | Maximize number of half-open intervals | Event | Candidate | Last End | Selected
First by finish time | [2,3) | 3 | [2,3)
Overlaps current choice | [1,4) | 3 | Skip
Starts at last end | [3,5) | 5 | [2,3), [3,5)
### backtracking | Backtracking Decision Trees
Generate subsets of [A,B]. Each item has two choices, include or skip.
Backtracking explores a decision tree while maintaining a partial solution. It prunes impossible branches and restores mutable state before exploring a sibling branch.
Include A, then include B and emit [A,B]. Undo B and emit [A]. Undo A and explore [B] and the empty set. For constraints such as N-Queens, stop a branch when its partial placement creates an attack.
Separate an answer from the mutable path by copying it on output. Enumerating all subsets already needs exponential output; pruning helps only where it safely excludes work.
@ trace | Traverse selected subset leaves | Event | Choice A | Choice B | Output
First leaf | Include | Include | A,B
Undo B | Include | Skip | A
Undo A and branch | Skip | Include | B
Final leaf | Skip | Skip | Empty

## Dynamic Programming
? What does a DP state represent? | A subproblem with enough information to determine valid transitions | A list of random guesses | A result that can never be reused | The state summarizes all needed context.
? In zero-one knapsack using a single array, why update capacity from high to low? | To prevent reusing the item during the same pass | To sort items by value automatically | To make all items weightless | Later reads must come from the previous item layer.
? What distinguishes LIS from a longest increasing contiguous segment? | LIS may skip elements | LIS requires adjacent elements | LIS ignores increasing order | A subsequence preserves order but can skip positions.
+ House Robber | Medium | house-robber
+ Coin Change | Medium | coin-change
+ Longest Increasing Subsequence | Medium | longest-increasing-subsequence
+ Unique Paths | Medium | unique-paths
+ Longest Common Subsequence | Medium | longest-common-subsequence
+ Edit Distance | Medium | edit-distance
### one-dimensional-dp | 1D DP, Memoization & Tabulation
A robber can take houses [2,7,9,3,1] but cannot take neighbors. Each prefix has a best total.
Dynamic programming reuses answers to overlapping subproblems. Memoization caches recursive calls; tabulation computes states in dependency order.
Let best(i) be the optimal value for the first i houses. Either skip the latest house for best(i−1) or take it and add its value to best(i−2). The totals become 2, 7, 11, 11, 12. Coin change and LIS have different states and allowable transitions.
Define impossible states and base cases before coding. Minimum coin count can use amount as state, and an LIS ending-at-index state depends on earlier smaller values.
! Compare Three 1D State Choices | For Fibonacci, store F(n−1)+F(n−2) with F(0)=0 and F(1)=1; F(5)=5. For minimum coin count with coins 1, 3, and 4, amount 6 can reuse coin 3, so two coins beat taking 4 followed by two ones. For LIS on [3,1,2,5], the best increasing subsequence ending at each index has length [1,1,2,3], so the answer is 3.
@ trace | House Robber on [2,7,9,3,1] | Event | House Value | Best Prefix | Best Choice
House 1 | 2 | 2 | Take
House 2 | 7 | 7 | Replace previous choice
House 3 | 9 | 11 | Take 9 with first 2
House 4 | 3 | 11 | Skip
House 5 | 1 | 12 | Take 1 with prefix best 11
### two-dimensional-dp | 2D DP, Knapsack, LCS, Edit Distance & Grids
Compare prefixes of two strings, or choose items under a capacity. Two changing dimensions are needed to describe these subproblems.
Two-dimensional DP indexes states by two variables, such as prefix lengths or item count and capacity. Each transition refers only to previously defined smaller states.
For LCS, equal final characters extend the diagonal answer by one; unequal characters take the better of dropping one character from either prefix. Edit distance instead minimizes insertion, deletion, or substitution cost. Zero-one knapsack checks taking versus skipping each item, and grid paths add predecessor counts.
Base rows and columns encode empty inputs or zero capacity. If reconstructing choices, retain enough decisions or recompute them even when rolling rows saves memory.
! Three More Tables You Can Build | For zero-one knapsack with capacity 4 and items (weight 3, value 4) and (weight 2, value 3), the best value is 4 because both items cannot fit. For edit distance from A to AC, the final cell is 1 because inserting C suffices. A 2×3 grid with only right and down movement has 3 paths, with each interior cell adding the counts immediately above and to its left.
@ table | LCS lengths for prefixes of AC and ABC | Left Prefix | Empty | A | AB | ABC
Empty | 0 | 0 | 0 | 0
A | 0 | 1 | 1 | 1
AC | 0 | 1 | 1 | 2
`)
