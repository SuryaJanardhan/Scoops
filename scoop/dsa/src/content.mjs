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
Suppose you are counting books on a shelf, then checking which two books share the same cover color. When the shelf doubles from 100 books to 200, a single walk down the aisle takes twice as long, but comparing every pair of books jumps from 4,950 checks to nearly 20,000, four times the work.
Time complexity measures how the number of steps grows as the input gets bigger, written with Big-O notation (an upper bound on the growth rate as n climbs). Space complexity measures how much memory grows, and auxiliary space is the extra working memory your code creates beyond the input itself. Amortized cost is the average cost per step spread across a long sequence of operations, rather than judging one rare slow step in isolation.
On 100 items, a full single scan does 100 checks, and at 200 items it doubles to 200, that linear growth is O(n). Checking every unordered pair uses n(n−1)/2 comparisons, jumping from 4,950 pairs at n=100 to 19,900 pairs at n=200 (roughly four times more work), which is quadratic growth O(n²). Binary search on a sorted list throws away half the remaining range each step, so the worst-case comparisons only tick up from 7 at n=100 to 8 at n=200, logarithmic growth O(log n).
In interviews, always state what n represents, which operation you are counting, and whether you mean worst-case, average-case, or amortized cost. Saying "hash lookup is O(1)" without noting it assumes a good hash function and controlled load (or forgetting that auxiliary space does not always mean total memory) is a classic trap.
@ table | Growth compared at 100 and 200 items | Operation | n=100 | n=200
Full scan | 100 | 200
Unordered pairs | 4,950 | 19,900
Binary search maximum comparisons | 7 | 8
### recursion-call-stack | Recursion & The Call Stack
Picture a stack of sticky notes on your desk when you calculate factorial(4) by hand. You cannot finish "4 × ?" until you know "3 × ?", so you leave a note waiting for 3, another waiting for 2, and finally reach 1, then you cross off the notes from top to bottom as the answers come back.
Recursion solves a problem by having a function call itself on a smaller version of the same input until it hits a base case (the simplest input answered directly without another call). Each unfinished call sits on the call stack (a stack of active snapshots called stack frames) that remembers its local variables, arguments, and the exact line to return to.
When factorial(4) starts, calls descend with pending multipliers 4, 3, and 2 stacked up while waiting for a value. The base case factorial(1) returns 1. That unblocks the frame holding 2, which multiplies 2 × 1 = 2; then 3 multiplies 3 × 2 = 6; finally 4 multiplies 4 × 6 = 24, emptying the stack.
Every recursive path must shrink toward a reachable base case, or the stack fills up and crashes with a stack overflow. Also separate call-stack depth (the space used) from total calls (the time used): a deep linear recursion still uses O(n) stack memory even if you never allocate an array, so switch to a plain loop when depth could grow huge.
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
Imagine three numbered storage lockers holding A, B, and C side by side, and you suddenly need to add D right next to them. Because lockers are bolted together in a row, you have to rent a bigger row of six lockers, carry A, B, and C across, and finally place D in the fourth slot.
An array stores fixed-size elements in side-by-side (contiguous) memory slots, which lets the computer jump straight to any index with one math step (base address + index × item size). A dynamic array wraps that fixed block, tracking how many items are stored (length) and how many slots exist (capacity). When full, it doubles capacity; because those rare copies are spread across many cheap single-slot writes, appending has O(1) amortized cost (average time per append).
Starting with A, B, and C in a capacity-3 array, the array is full before adding D. Next, it allocates a new backing array of capacity 6 and copies all 3 existing values (A, B, and C). Finally, it writes D into slot 3, leaving logical values A, B, C, D with two spare slots ready for fast O(1) appends.
Appending at the end is fast on average, but inserting or deleting in the middle forces every later element to shift over in O(n) time. If you already know the final size, pre-reserve capacity to skip resize copies, and remember that resizing moves memory, which invalidates old pointers or references to the previous backing array.
@ trace | Append D to a full capacity-three array | Event | Logical Values | Capacity | Work
Before append | A, B, C | 3 | Array full
Reallocate | A, B, C | 6 | Copy 3 values
Append D | A, B, C, D | 6 | Write slot 3
### two-pointers-dutch-flag | Two Pointers & Dutch National Flag
Imagine sorting a row of red, white, and blue jerseys (coded 0, 1, and 2) in one single pass by keeping three hands on the rack: one marking where red ends, one checking the next jersey, and one marking where blue begins. Each decision shrinks the unknown region. A jersey swapped in from the far end still needs inspection.
Two-pointer algorithms move indices through a sequence while protecting a loop invariant (a simple rule about what is guaranteed in each section before and after every step). The Dutch National Flag pattern uses three pointers (low, scan, and high) to keep zeros before low, ones between low and scan, unknown items from scan to high, and twos after high.
Trace [2, 0, 1] starting with low=0, scan=0, high=2. The item at scan is 2, so swap it with high (moving 2 to the suffix) to get [1, 0, 2] and shrink high to 1, crucially leaving scan at 0 so the newly arrived 1 gets inspected. Next, scan sees 1, which belongs in the middle, so just advance scan to 1. Finally, scan sees 0, swaps it with low (giving [0, 1, 2]), and advances both low to 1 and scan to 2, ending the pass since scan > high.
The single easiest bug in Dutch National Flag is advancing scan right after swapping with high: the element brought back from the unknown right end has not been checked yet. In sorted two-sum, remember the mirror mistake, moving the wrong pointer when a sum is too large throws away valid answers.
@ trace | Partition [2, 0, 1] by low, scan, high | Event | Array | low / scan / high
Start | 2, 0, 1 | 0 / 0 / 2
Move 2 to suffix | 1, 0, 2 | 0 / 0 / 1
Skip known 1 | 1, 0, 2 | 0 / 1 / 1
Move 0 to prefix | 0, 1, 2 | 1 / 2 / 1
### sliding-window | Sliding Window
Picture reading a long receipt with a cardboard frame cut out around consecutive items, looking for the shortest stretch whose total hits at least $7. Instead of re-adding the whole stretch from scratch every time you slide forward, you add the new price entering on the right and subtract the old price leaving on the left.
A sliding window tracks a statistic (like a running sum or character count) over a contiguous subarray bounded by left and right pointers. It works best when validity is monotonic, meaning expanding the window only pushes the measure in one direction and shrinking pushes it strictly back, so you never need to rewind the right pointer.
On [2, 3, 1, 2, 4, 3] with target sum ≥ 7, expand right until the first valid window [2, 3, 1, 2] reaches sum 8 (best length 4). As the window keeps shifting and shrinking while valid, [1, 2, 4] hits sum 7 and lowers the best length to 3. Near the end, shrinking down to [4, 3] still sums to 7 and sets the final best length to 2.
Negative numbers shatter this shrinking logic because dropping a negative value actually makes the sum go up instead of down. When negatives are possible, switch to prefix sums with a hash map; when you need the max or min inside a fixed window, use a monotonic deque instead of a running sum.
@ trace | Selected windows in the positive-number example | Event | Window | Sum | Best Length
First valid window | 2,3,1,2 | 8 | 4
Later valid window | 1,2,4 | 7 | 3
Final shrink | 4,3 | 7 | 2
### prefix-sums-kadane | Prefix Sums & Kadane's Algorithm
Imagine checking your bank balance after every daily deposit and withdrawal, including a bad day where you lose $2 and a great day where you earn $4. With that running balance written down, finding your net change over any week is just one subtraction, and tracking your best streak ending today tells you whether to keep yesterday's streak or start fresh.
A prefix sum stores the running cumulative total up to each index, turning any range sum into one subtraction: prefix[right+1] − prefix[left]. Kadane's algorithm solves the maximum contiguous subarray sum in one pass by keeping two numbers at each position: the best nonempty sum ending right here (either start fresh at the current value or extend the previous ending) and the best sum seen overall.
On [−2, 3, −1, 4], start at −2: both best-ending-here and best-overall are −2. Reading 3, starting fresh (3) beats extending (−2 + 3 = 1), so both update to 3. Reading −1, extending gives 2, which beats starting fresh (−1), while best-overall stays 3. Reading 4, extending gives 2 + 4 = 6, raising both best-ending-here and best-overall to 6.
For an all-negative array where the subarray must be nonempty, initialize both trackers to the first element rather than 0. Starting at 0 quietly allows an empty subarray and returns the wrong answer instead of the least negative number.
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
Think of a scavenger hunt where each clue envelope holds a note pointing only to the next envelope. To skip envelope B and go straight from A to C, you erase B's address on A's note and write C, unless every envelope also lists the previous one, letting you step backward without starting over at the beginning.
A linked list chains separate nodes in memory using references (pointers) instead of packing them side by side. A singly linked node stores one link forward (next), while a doubly linked node stores both a forward link (next) and a backward link (prev) so it knows both neighbors on its own.
To delete B from A → B → C in a singly linked list, you must already have a handle to the previous node A so you can rewire A.next = C. In a doubly linked list, B itself points to both neighbors, so you update A.next = C and C.prev = A directly. Removing the first or last node also means updating the head or tail pointer.
Linked lists skip shifting elements on local inserts or deletes, but you lose O(1) random indexing, reaching the 100th item means walking through the first 99. A doubly linked list trades a little extra pointer memory and one more update per edit for effortless backward traversal and O(1) deletion when you already hold the node.
@ table | Remove B between A and C | Structure | Updates | Needed Information
Singly linked | A.next = C | Previous node A
Doubly linked | A.next = C, C.prev = A | Neighbors via B
### floyd-reversal | Floyd's Cycle Detection & Reversal
Picture two runners on a track: if the track loops back into itself, a runner moving twice as fast as a jogger is guaranteed to lap and meet them inside the loop. Now imagine flipping a line of domino arrows backward one by one, you have to remember the next domino before you turn the current arrow around, or you lose the rest of the line.
Floyd's cycle detection moves a slow pointer one step at a time and a fast pointer two steps at a time; inside any cycle, their gap shrinks by 1 step per turn, so they must collide. Iterative list reversal walks through a list with three pointers (prev, curr, next), saving curr.next before pointing curr.next backward to prev.
Trace reversing the finite list A → B → C starting with an empty reversed prefix and unprocessed suffix A → B → C. Save B, redirect A.next to null: reversed is A, suffix is B → C. Save C, redirect B.next to A: reversed is B → A, suffix is C. Redirect C.next to B: reversed is C → B → A and suffix is empty, done!
In Floyd's algorithm, always check that both fast and fast.next are non-null before jumping two steps, or you will hit a null-pointer crash on short or acyclic lists. And never run a plain reversal on a list that might contain a cycle unless you detect and break the loop first.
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
Think of three everyday waiting rules: your browser's Back button pulls off the very last page you opened (like a stack of plates), a coffee-shop ticket line serves the first customer who walked in (a queue), and a VIP task board lets you add or pull jobs from either the front or the back (a deque).
A stack is LIFO (Last-In, First-Out), items leave from the same top end where they enter. A queue is FIFO (First-In, First-Out), items enter at the back and leave from the front. A deque (double-ended queue) supports fast insertion and removal at both the front and the back.
After adding A, then B, then C in that order, the three structures behave differently on the very first removal. A stack pops C, the newest item on top. A queue dequeues A, the oldest item waiting at the front. A deque lets you choose: pop the front to get A, or pop the back to get C.
Never build a queue by calling "remove first element" on a plain dynamic array, that shifts every remaining item down in O(n) time. Use a circular buffer (ring array) or a doubly linked list so front and back removals stay genuinely O(1).
@ table | Remove one element after adding A, B, C | Structure | Operation | First Returned
Stack | Pop | C
Queue | Dequeue | A
Deque | Pop front or back | A or C
### monotonic-stack-queue | Monotonic Stack & Monotonic Queue
Suppose you keep sticky notes of daily temperatures (70, 72, 71, 75) waiting for a warmer day. The moment a 72° day arrives, it immediately answers the 70° note, so you cross it off and toss it; when a 75° day finally rolls in, it knocks off both the 71° and 72° notes waiting on top.
A monotonic stack keeps unresolved candidates ordered strictly ascending or descending so the moment a stronger element arrives, you pop every weaker one it beats. A monotonic queue (usually a deque) keeps candidates in both arrival order and sorted value order, dropping expired indices from the front and dominated smaller values from the back to answer sliding-window extremes in O(1) time.
On temperatures [70, 72, 71, 75], store indices of unresolved days. Day 0 (70°) enters pending: [0]. Day 1 (72°) is warmer than 70°, so pop day 0 (it waited 1 day) and push day 1: [1]. Day 2 (71°) is cooler than 72°, so nothing resolves and pending becomes [1, 2]. Day 3 (75°) pops day 2 (waits 1 day) and day 1 (waits 2 days), leaving only [3].
Store indices (not raw values) whenever you need wait distances or window expiration checks. Even though there is a while loop inside a for loop, each index is pushed once and popped at most once, so the total runtime is O(n), not O(n²).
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
Picture a coat-check desk with ten hooks numbered 0 through 9, using the last digit of a ticket number to pick the hook. Guest 12 hangs their coat on hook 2; when guest 22 shows up and also maps to hook 2, the attendant either hangs both coats on the same hook (chaining) or slides guest 22 over to the next empty hook 3 (linear probing).
A hash table uses a hash function to turn keys into bucket indices for fast expected O(1) lookup, checking exact key equality to confirm a match. A collision happens when two distinct keys land on the same bucket. Chaining puts colliding items into a list at that bucket, while open addressing searches nearby empty slots. Load factor (stored items divided by total buckets) measures how full the table is.
Using linear probing with index = key mod 10, inserting 12 places it cleanly in empty slot 2. Inserting 22 hashes to slot 2, hits a collision, probes one slot forward, and stores 22 in slot 3. Later, searching for 22 starts at slot 2, sees 12 (key differs), steps to slot 3, sees 22 (key matches), and returns its value.
If the load factor creeps too close to 1, open-addressing probe chains stretch toward O(n) and lookups slow to a crawl, resize and rehash early. Also never erase a probed slot by setting it straight back to "empty," because that breaks the chain for keys parked further down; leave a special tombstone marker instead.
@ trace | Linear probing with index key mod 10 | Event | Slot 2 | Slot 3 | Outcome
Insert 12 | 12 | Empty | First slot available
Insert 22 | 12 | 22 | Collision and one probe
Find 22 | Key differs | Key matches | Value returned
### frequency-two-sum | Frequency Maps & Two Sum
Imagine walking down a grocery aisle with a $9 voucher, scanning one price tag at a time. Instead of checking every future item to see if it pairs with the current one, you keep a notepad of prices you already passed, so the instant you pick up a $7 item, you glance at your notes and immediately see "$2 was back at spot 0."
A frequency map counts how many times each key appears. A complement map stores each previously seen value mapped to its index so you can check whether the missing partner (target − current) already appeared in O(1) expected time instead of running a nested O(n²) loop.
Trace Two Sum on [2, 7, 11, 15] with target 9. At index 0, value is 2, so its complement is 9 − 2 = 7; 7 is missing from the earlier map, so record 2 → 0. At index 1, value is 7, so its complement is 9 − 7 = 2; 2 is already found at index 0, so return indices 0 and 1 immediately.
Always check for the complement before inserting the current item into the map. If you insert first, a number equal to half the target (like 4 when target is 8) will falsely pair with itself at the very same index.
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
Think of exploring a family tree starting from the root ancestor A, who has children B and C, while B has child D. Depth-first search (DFS) follows one branch all the way down like reading a chapter before moving to the next, whereas breadth-first search (BFS) visits every relative one generation at a time using a waiting line.
A binary tree is a branching structure where each node has at most two children (left and right). DFS explores down to a leaf before backtracking (using recursion or a stack). BFS explores level by level in order of distance from the root using a queue (a FIFO waiting line called the frontier).
Trace BFS with A → B, C and B → D. Start with queue [A]; visit A and enqueue its children B and C, leaving queue [B, C]. Next, pop and visit B and enqueue its child D, leaving queue [C, D]. Pop and visit C (no children), leaving [D]. Finally, pop and visit D, emptying the queue, producing level order A, B, C, D.
Remember the memory trade-off tied to tree shape: DFS uses stack space equal to the tree's height (worst case O(n) for a skinny chain), while BFS holds an entire level in its queue (worst case O(n) for a wide balanced tree). Never confuse preorder, inorder, and postorder with level-order BFS.
@ trace | BFS with A → B,C and B → D | Event | Queue Before | Visit | Queue After
Start at A | A | A | B, C
Expand B | B, C | B | C, D
Expand C | C, D | C | D
Expand D | D | D | Empty
### binary-search-trees | BSTs & Balanced Search
Picture looking up a word in a paper dictionary opened to the middle page: if your word comes earlier in the alphabet you ignore the entire right half, and if it comes later you ignore the entire left half. A binary search tree stores that exact divide-and-conquer choice right inside its branches.
A binary search tree (BST) keeps a global ordering rule at every node: every key in its left subtree is smaller, and every key in its right subtree is larger (with an explicit rule if duplicates are allowed). An inorder traversal walks left → node → right and visits keys in sorted order. A balanced BST keeps the tree's height near O(log n) using local rotations.
Trace searching for key 6 in a BST rooted at 8, with left child 4 and 4's right child 6. Start at 8: since 6 < 8, go left to 4. At 4: since 6 > 4, go right to 6. At 6: exact match, return the node after just three comparisons.
The classic interview trap when validating a BST is checking only a node against its immediate left and right children. That misses a sneaky violation deeper down, like a node inside the left subtree that is larger than the root above it. Always pass down allowed (min, max) ancestor bounds as you recurse.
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
Suppose you want the top 2 highest scores out of a stream of players ([7, 2, 9, 5]) without keeping the entire leaderboard sorted. You hire a tiny VIP booth with only 2 seats and keep the weakest current winner sitting right by the door: any newcomer who beats the door score kicks them out and takes their seat.
A binary heap is a complete binary tree (packed tightly into an array) that keeps one local rule: in a min-heap, every parent is smaller than or equal to its children, so the global minimum always sits at the root. Building a heap bottom-up (heapify) takes O(n) time, while pushing or popping an element takes O(log n).
To keep the k = 2 largest values from [7, 2, 9, 5], put the first two values into a min-heap: [2, 7], with cutoff (root) = 2. Next comes 9, which beats 2, so evict 2 and insert 9, the heap becomes [7, 9], raising the cutoff to 7. Finally, 5 arrives, falls below the cutoff 7, and is ignored. The two winners remain 7 and 9.
Use a min-heap (not a max-heap) to track the k largest items, because the minimum of your kept group is the exact cutoff you need to compare against. Also remember a heap only guarantees the root is extreme; the rest of the array is not fully sorted.
@ trace | Keep k=2 largest values | Event | Value | Kept Heap Contents | Cutoff
First two values | 7, 2 | 2, 7 | 2
Next value | 9 | 7, 9 | 7
Final value | 5 | 7, 9 | 7
### tries | Tries & Prefix Trees
Imagine your phone's autocomplete menu as you type "c", then "a", then "r": it does not re-scan every contact in your phone from scratch on each letter. It simply steps one branch deeper down a shared letter tree, where "cat", "car", and "care" share the exact same "c → a" stem before splitting apart.
A trie (prefix tree) stores strings character by character along edges from the root, so words sharing a prefix reuse the same path. Each node stores a map or array of child letters plus a boolean end-of-word marker that flags whether a complete stored word ends right there.
After inserting cat, car, and care, check four queries. Query "ca" follows c → a, so the path exists, but it has no end-of-word marker (whole word = No). Query "car" exists and hits a marked node (whole word = Yes). Query "care" continues one edge past "car" and is marked (whole word = Yes). Query "cab" breaks at 'b', so neither the path nor the word exists.
Never confuse "prefix exists" with "whole word exists", forgetting the end-of-word flag makes "ca" look like a saved word just because "car" passes through it. Also watch memory usage: a fixed 26-slot child array at every node is fast for lowercase English, while a hash map saves space when alphabets are large or sparse.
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
Think of a subway map with stations A, B, C, and D connected by lines A–B, A–C, and B–D. If you want the fewest stops from A to D, you expand outward ring by ring (first all stations 1 stop away, then all stations 2 stops away) so the first time you reach D, you know no shorter route exists.
A graph connects vertices (nodes) with edges (links). An adjacency list stores each vertex's direct neighbors (best for sparse graphs with few edges), while an adjacency matrix stores a V×V grid of edge presence (fast O(1) edge check, O(V²) space). BFS uses a queue to find shortest edge-count paths in unweighted graphs; DFS uses recursion or a stack to explore full branches. Both take O(V+E) time with adjacency lists.
Run BFS from A: discover A at distance 0 (frontier [A]). Expand A to enqueue neighbors B and C, assigning B:1 and C:1 (frontier [B, C]). Expand B to discover D, assigning D:2 while C waits ahead of it (frontier [C, D]). Finally expand C and D; no new stations remain, the frontier empties, and we proved D is 2 edges from A.
Mark a vertex as visited the moment you enqueue it (not when you pop it) or the same node gets added repeatedly by multiple neighbors. Also wrap your traversal in an outer loop over every vertex when a graph might be disconnected, so isolated islands do not get skipped.
@ trace | BFS from A over an unweighted graph | Event | Frontier | Newly Assigned Distance
Discover A | A | A:0
Expand A | B, C | B:1, C:1
Expand B | C, D | D:2
Expand C and D | Empty | —
### kahn-topological-order | Cycle Detection & Kahn's Algorithm
Picture college courses where Course A unlocks B and C, and you must finish both B and C before taking D. You start by enrolling in any class with zero unmet prerequisites; every time you finish one, you cross it off your friends' prerequisite lists until new classes open up.
A topological order lines up the nodes of a directed acyclic graph (DAG, a one-way graph with no cycles) so every arrow points forward. Kahn's algorithm tracks each node's indegree (number of incoming prerequisite edges), queues every node with indegree 0, and repeatedly removes one while decrementing its neighbors' indegrees.
With edges A→B, A→C, B→D, and C→D, start with A ready and D's indegree at 2. Remove A (emit A): B and C drop to indegree 0 and enter the ready queue, while D stays at 2. Remove B (emit A, B): D drops to 1 and only C is ready. Remove C (emit A, B, C): D hits 0 and becomes ready, letting you emit D last.
If the ready queue runs empty before every vertex has been emitted, the leftover nodes are locked in a cycle, that is how Kahn's algorithm detects impossible schedules. If you detect cycles with DFS instead, remember to distinguish nodes currently on the active recursion stack from nodes already finished earlier.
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
Imagine driving from city A to city C: the direct highway costs 5, but detouring through city B costs 2 + 1 = 3. Whenever you check whether taking a known route to B plus the road B→C beats your best known ticket to C, you are trying to find a cheaper shortcut.
Edge relaxation is that exact check: if dist[u] + weight(u,v) < dist[v], update dist[v] to the cheaper value. Dijkstra's algorithm uses a min-heap to greedily settle the closest unvisited node, safe only when all edge weights are nonnegative. Bellman–Ford handles negative edge weights by relaxing every edge across V−1 full passes.
Trace Dijkstra from A with A→B=2, A→C=5, and B→C=1. Read A's edges first: settled is {A}, tentative dist[B] = 2, and dist[C] = 5. Since B is closer (2 < 5), settle B next and relax its edge B→C: 2 + 1 = 3 beats 5, updating dist[C] to 3 via B. Finally settle C; its final distance is 3.
Dijkstra's biggest trap is negative edge weights: once a node is settled, Dijkstra assumes no future path can ever shrink it, a negative edge breaks that promise silently. Also, if a problem limits the number of stops (like "cheapest flight within K stops"), track stop count explicitly or use layered Bellman–Ford passes rather than greedy Dijkstra.
! An Edge Dijkstra Cannot Settle Safely | With edges A→B=2, A→C=5, and C→B=−4, the shortest A→B distance is 1 via C. Dijkstra can settle B too early. Bellman–Ford checks edge improvements across repeated passes, so B can change from 2 to 1. If a reachable edge can still improve a distance after V−1 passes, a reachable negative cycle exists.
@ trace | Dijkstra from A | Event | Settled Nodes | Distance B | Distance C
Read A's edges | A | 2 | 5
Settle B and relax C | A, B | 2 | 3 via B
Settle C | A, B, C | 2 | 3 final
### dsu-mst | Union-Find, Kruskal & Prim
Suppose four remote cabins (A, B, C, and D) need fiber cable laid between them at the lowest total bill, without wasting money on a redundant loop. You can either sort every possible cable by price and add the cheapest ones that join two separate islands, or start at one cabin and keep pulling in the cheapest cable crossing out to a new cabin.
Disjoint-set union (DSU / Union-Find) tracks which items share the same connected component using parent pointers, supporting near-O(1) find and union with path compression and union by size. A minimum spanning tree (MST) connects every vertex at the smallest total edge weight without cycles. Kruskal's algorithm sorts all edges globally and uses DSU to skip cycle-forming edges; Prim's algorithm grows one tree outward from a start node using a min-heap.
Trace Kruskal on AB=1, BC=2, AC=3, and CD=4. Add cheapest edge AB=1 (components: AB / C / D; total 1). Add BC=2 to connect C (components: ABC / D; total 3). Consider AC=3: A and C are already in component ABC, so skip it to avoid a cycle (total stays 3). Finally add CD=4 to connect D (components: ABCD; total 7).
Do not confuse an MST with a shortest-path tree: an MST minimizes the sum of all edge weights across the whole network, while Dijkstra minimizes the path distance from one single source to each node. And remember to pair path compression with union by size/rank so Union-Find stays practically constant-time.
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
Picture guessing a page number in a sorted textbook, or finding the slowest eating speed that still finishes a pile of bananas before dinner. As long as every guess splits the possibilities cleanly into "definitely too small" on the left and "big enough" on the right, you can throw away half the search space every single question.
Binary search halves a candidate range repeatedly whenever the answer obeys monotonicity (once a yes/no condition turns true, it stays true for every larger value). lower_bound returns the first index whose value is at least the target. A half-open interval [low, high) includes low and excludes high, terminating cleanly when low == high.
Trace lower_bound for 6 in [1, 3, 5, 7, 9], starting with [0, 5). Check mid = 2 (value 5 < 6): discard the left side including mid, moving to [3, 5). Check mid = 4 (value 9 ≥ 6): keep 4 as a candidate and move high to 4, giving [3, 4). Check mid = 3 (value 7 ≥ 6): move high to 3, giving [3, 3), the loop ends and returns index 3 (value 7).
Off-by-one infinite loops happen when low/high updates do not match whether your interval is closed [low, high] or half-open [low, high). Return n when every element is below the target, and when searching over possible answers (not an array), always prove the feasibility helper is monotone before writing the binary search.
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
Think of organizing a messy pile of exam papers [7, 2, 9, 4], or just pulling out the single second-highest score without bothering to alphabetize the rest. Choosing the right algorithm avoids sorting the whole deck when you only care about one rank.
Merge sort splits the array in half, sorts both halves recursively, and merges them back in guaranteed O(n log n) time (using extra space). Quicksort partitions items around a pivot (smaller left, equal middle, larger right) and sorts both sides. Quickselect uses the exact same partition step but only recurses into the one side that holds your target rank, giving expected O(n) time.
On [7, 2, 9, 4] looking for the second-largest value, partition around pivot 7. Smaller items [2, 4] go to Lower, [7] stays in Equal, and [9] goes to Higher. Since only one item (9) is larger than 7, rank check shows Lower is too low, Higher holds only the largest, and Equal (7) is the exact second-largest, so Quickselect stops immediately without sorting [2, 4].
Merge sort is always O(n log n) and stable (equal keys keep their original order), while Quicksort and Quickselect can degrade to O(n²) with consistently unlucky pivots, so randomize the pivot! When inputs contain many duplicate values, use a three-way partition (like Dutch National Flag) so equal keys do not get re-sorted repeatedly.
@ trace | Quickselect for second-largest with pivot 7 | Event | Lower | Equal | Higher
Partition completed | 2, 4 | 7 | 9
Check desired rank | Too low | Answer 7 | Only largest
### counting-radix | Counting Sort & Radix Sort
Imagine sorting a stack of quiz scores that can only be 1, 2, or 3. You do not need to compare papers against each other at all, just drop each score into its labeled tally bucket and read the buckets back out in order.
Counting sort tallies how many times each integer key appears and uses those counts (or their prefix sums for a stable version) to place every item straight into its output slot in O(n + k) time, where k is the range of keys. LSD radix sort handles multi-digit numbers by running a stable counting pass one digit at a time from least significant (ones) to most significant.
Trace counting sort on [3, 1, 2, 1]. Tally each key: 1 appears 2 times, 2 appears 1 time, and 3 appears 1 time. Turning those counts into output positions puts the two 1s in slots 0 and 1, the 2 in slot 2, and the 3 in slot 3, yielding [1, 1, 2, 3] with zero pairwise comparisons.
Counting sort explodes in memory when the key range k is huge compared to n (like sorting three numbers between 1 and a billion). In LSD radix sort, every single digit pass must be stable, if a later pass scrambles ties on the tens digit, it destroys the sorted units-digit order built by the earlier pass.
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
Imagine booking one conference room for as many meetings as possible from [1,4), [2,3), and [3,5). Instead of grabbing the meeting that starts earliest (which might hog the room all afternoon), grabbing the one that finishes earliest frees up the room as soon as humanly possible for everyone else.
A greedy algorithm makes the best-looking local choice at each step without backtracking, relying on an exchange argument (a proof that swapping a choice in any optimal solution for the greedy choice never makes the answer worse). For maximizing nonoverlapping intervals, sorting by finish time guarantees the earliest-ending interval leaves the maximum remaining room.
With half-open intervals [1,4), [2,3), and [3,5), sort by finish time so [2,3) comes first. Select [2,3); last end is now 3. Next, [1,4) starts at 1 < 3, so it overlaps the chosen meeting and is skipped (last end stays 3). Finally, [3,5) starts at 3, right when [2,3) finishes, so it is compatible and selected, giving 2 meetings total with last end 5.
The #1 interview trap is reusing "pick earliest finish time" on the wrong problem: if meetings have dollar weights (weighted scheduling), one long high-paying meeting beats two short cheap ones, so you need DP instead. And when merging overlapping intervals rather than selecting nonoverlapping ones, sort by start time instead.
@ trace | Maximize number of half-open intervals | Event | Candidate | Last End | Selected
First by finish time | [2,3) | 3 | [2,3)
Overlaps current choice | [1,4) | 3 | Skip
Starts at last end | [3,5) | 5 | [2,3), [3,5)
### backtracking | Backtracking Decision Trees
Picture exploring a maze with a piece of chalk: at every fork you walk down one hallway, mark the wall, and when you hit a dead end (or finish recording a valid exit) you step back to the fork, erase your last mark, and try the other hallway. That "choose, explore, undo" loop is backtracking.
Backtracking searches a decision tree step by step while building a single mutable partial solution. It uses pruning (stopping a branch the instant it violates a constraint) to skip dead ends early, and always undoes the latest choice before moving to a sibling branch so shared state stays clean.
Trace generating all subsets of [A, B] where each item is either Included or Skipped. Take Include A, Include B to reach the first leaf and emit [A, B]. Undo B and take Skip B to emit [A]. Undo A, switch to Skip A, and take Include B to emit [B]. Finally take Skip B to emit the Empty subset, visiting all 2² = 4 leaves cleanly.
Two classic bugs ruin backtracking code: pushing a reference to the mutable path array directly into the results list (always save a copy so later undos do not erase your saved answers!), and forgetting to undo a change on one branch. Remember that pruning saves time on constrained puzzles like N-Queens, though generating all subsets still inherently takes exponential output time.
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
Imagine a burglar walking down a block of houses with cash values [2, 7, 9, 3, 1] and one rule: you cannot rob two houses side by side. At each house you face one tiny question, skip it and keep the best loot from the previous block, or rob it and add its cash to the best loot ending two houses back.
Dynamic programming (DP) solves problems by saving and reusing answers to overlapping subproblems instead of recomputing them. Memoization is top-down (recursion plus a cache storing results you already solved). Tabulation is bottom-up (filling an array iteratively from the smallest base cases up in dependency order).
Let best(i) be the max loot through house i. House 1 (value 2): take it for best 2. House 2 (value 7): take 7 instead of 2 for best 7. House 3 (value 9): take 9 + best(i-2) (House 1 = 2) = 11, beating best(i-1) (House 2 = 7). House 4 (value 3): skipping keeps best(i-1) (House 3 = 11), beating 3 + best(i-2) (House 2 = 7) = 10. House 5 (value 1): taking gives best(i-2) (House 3 = 11) + House 5 (1) = 12, beating best(i-1) (House 4 = 11), so the final answer is 12.
Define your state meaning, impossible states (like ∞ for minimum coin count), and base cases clearly before writing a single loop. In rolling 1D DP you only need the last two values instead of a full array, just make sure your update order never overwrites a previous state you still need to read.
! Compare Three 1D State Choices | For Fibonacci, store F(n−1)+F(n−2) with F(0)=0 and F(1)=1; F(5)=5. For minimum coin count with coins 1, 3, and 4, amount 6 can reuse coin 3, so two coins beat taking 4 followed by two ones. For LIS on [3,1,2,5], the best increasing subsequence ending at each index has length [1,1,2,3], so the answer is 3.
@ trace | House Robber on [2,7,9,3,1] | Event | House Value | Best Prefix | Best Choice
House 1 | 2 | 2 | Take
House 2 | 7 | 7 | Replace previous choice
House 3 | 9 | 11 | Take 9 with first 2
House 4 | 3 | 11 | Skip
House 5 | 1 | 12 | Take 1 with prefix best 11
### two-dimensional-dp | 2D DP, Knapsack, LCS, Edit Distance & Grids
Picture filling out a crossword-style scoreboard comparing two words ("AC" down the side and "ABC" across the top) where every square stores the best match using only the letters up to that row and column. One row alone cannot remember both words at once, so you need a 2D grid.
Two-dimensional DP tracks states with two indices, such as two string prefix lengths (LCS and Edit Distance), item count vs remaining capacity (0/1 Knapsack), or row vs column on a grid. Every cell is computed solely from already-finished neighbor cells (above, left, or diagonal up-left).
Trace Longest Common Subsequence (LCS) for "AC" vs "ABC". Row 0 and column 0 (Empty prefixes) are all 0s because matching against nothing yields length 0. For row "A": column "A" matches ('A'=='A'), taking diagonal 0 + 1 = 1; columns "AB" and "ABC" do not match 'A' with 'B' or 'C', so they carry forward the best of above/left = 1. For row "AC": column "A" stays 1 (from above), column "AB" stays 1 (max of above 1 and left 1), and column "ABC" matches ('C'=='C'), extending the diagonal cell ("A","AB" = 1) + 1 = 2.
Watch the loop direction if you compress a 2D 0/1 Knapsack table down to a single 1D row: iterate capacity from high to low so you do not accidentally reuse the same item twice inside the same pass. Also double-check base rows and columns, one wrong empty-string or zero-capacity cell silently poisons the entire table.
! Three More Tables You Can Build | For zero-one knapsack with capacity 4 and items (weight 3, value 4) and (weight 2, value 3), the best value is 4 because both items cannot fit. For edit distance from A to AC, the final cell is 1 because inserting C suffices. A 2×3 grid with only right and down movement has 3 paths, with each interior cell adding the counts immediately above and to its left.
@ table | LCS lengths for prefixes of AC and ABC | Left Prefix | Empty | A | AB | ABC
Empty | 0 | 0 | 0 | 0
A | 0 | 1 | 1 | 1
AC | 0 | 1 | 1 | 2
`)
