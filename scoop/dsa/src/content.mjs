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
You are verifying roll numbers on a college admissions list. When the list doubles from 100 applicants to 200 applicants, a line-by-line scan needs twice as many checks. Before writing a clever algorithm, you want a simple way to compare how fast the work grows as the list gets bigger.
Time complexity tracks how the number of basic operations grows with input size n, written in Big-O notation (an upper bound on growth once n is large). Space complexity tracks how memory grows, while auxiliary space counts only the extra working memory you allocate beyond the input itself. Amortized cost averages rare expensive steps across a long sequence of cheap ones. We will compare three searches at n=100 and n=200: a full scan, checking every unordered pair, and binary search on a sorted roll-number list.
On 100 items, a full scan performs 100 checks, and at 200 items it performs 200 checks. That proportional jump is linear growth, O(n). Checking every unordered pair takes n(n-1)/2 comparisons, jumping from 4,950 pairs at n=100 to 19,900 pairs at n=200 (about four times the work), which is quadratic growth, O(n²). Binary search on a sorted list discards half the remaining roll numbers after every comparison, so its worst-case count moves from just 7 checks at n=100 to 8 checks at n=200, logarithmic growth, O(log n).
Always state what n stands for, which operation you count, and whether the bound is worst-case, average-case, or amortized. Saying a hash lookup is O(1) without noting the load factor and hash quality, or mixing up total memory with auxiliary space, leaves an important assumption hidden.
! Check Your Prediction | If the admissions list doubles again from 200 to 400 sorted roll numbers, how many extra comparisons does binary search need in the worst case? Just 1 more (from 8 to 9), because one comparison cuts 400 candidates down to 200. A full scan adds 200 more checks, and checking every pair nearly quadruples from 19,900 to 79,800.
@ table | Growth compared at 100 and 200 items | Operation | n=100 | n=200
Full scan | 100 | 200
Unordered pairs | 4,950 | 19,900
Binary search maximum comparisons | 7 | 8
### recursion-call-stack | Recursion & The Call Stack
You want to compute factorial(4), which equals 4 × 3 × 2 × 1, by letting the same helper function solve one smaller step at a time. The catch is that the call for 4 cannot finish its multiplication until the call for 3 hands back a number. Without keeping track of those paused multiplications, the computer would lose its place.
Recursion solves a problem by calling the same function on a smaller input until it reaches a base case (an input simple enough to answer directly without another call). Each paused call lives inside a stack frame on the call stack (a last-in, first-out stack holding arguments, local variables, and where to resume). Below, start at factorial(4) with base case factorial(1) = 1 and watch the frames stack up on descent and clear out during return.
Calling factorial(4) pushes a frame waiting to multiply by 4, then factorial(3) waits to multiply by 3, and factorial(2) waits to multiply by 2. When factorial(1) runs, it hits the base case and immediately returns 1. Frame 2 resumes first and computes 2 × 1 = 2, popping off the stack. Frame 3 computes 3 × 2 = 6 and pops. Finally frame 4 computes 4 × 6 = 24, leaving the call stack empty.
Every recursive branch must move closer to a reachable base case, or the stack fills up and triggers a stack overflow. Also separate stack depth (memory) from total call count (time): a straight chain of n recursive calls uses O(n) stack space even when it creates zero arrays, so prefer a loop when n can be very large.
! Check Your Prediction | Before the base case returns 1, which pending multiplier gets resolved first? The top frame holding 2, not 4, because the call stack unwinds in reverse order (last pushed, first finished). If you changed the call to factorial(5), one extra frame (5) would sit at the bottom and wait longest.
@ trace | Factorial of 4 with base case factorial(1)=1 | Event | Pending Multipliers | Returned Value
Calls descend | 4, 3, 2 | Waiting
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
Suppose a row of three numbered lockers holds A, B, and C side by side, and a fourth item D arrives. Because those lockers sit in one unbroken block of memory, you cannot simply bolt a fourth locker onto an occupied neighbor. You need a larger row and a way to keep appends fast on average.
An array places equal-sized elements in contiguous (side-by-side) memory slots, so jumping to index i takes one arithmetic step: base address + i × element size. A dynamic array tracks two counts over that block: length (items currently stored) and capacity (total slots reserved). When length equals capacity, it allocates a bigger block (usually double the old capacity), copies existing items across, and appends the new value. Start with A, B, and C in a capacity-3 array and watch what happens when D is appended.
Before the append, indices 0, 1, and 2 hold A, B, and C, so the array is completely full. Next, the dynamic array reserves a new block of 6 slots and copies all 3 existing values across. Finally, it writes D into index 3, updating length to 4 and leaving indices 4 and 5 empty for immediate O(1) appends. Because doubling spreads those rare copies across many cheap writes, append runs in O(1) amortized time.
Fast appends at the end do not make middle edits fast: inserting or deleting at index 0 shifts every later item in O(n) time. Resizing also moves the underlying memory block, which invalidates references to old slots. If you know the approximate item count ahead of time, pre-allocating capacity avoids unnecessary copy waves.
! Check Your Prediction | After D is placed in the 6-slot array, how many empty slots remain before the next resize? Two slots (indices 4 and 5). Appending E and F takes 1 write each with zero copying, and appending G will trigger a grow to capacity 12.
@ trace | Append D to a full capacity-three array | Event | Logical Values | Capacity | Work
Before append | A, B, C | 3 | Array full
Reallocate | A, B, C | 6 | Copy 3 values
Append D | A, B, C, D | 6 | Write slot 3
### two-pointers-dutch-flag | Two Pointers & Dutch National Flag
You need to sort an array containing only 0, 1, and 2 in a single pass with no extra array. Counting them first takes two passes, so you want a boundary rule that puts every item into its final section on the fly without losing track of what has not been inspected yet.
Two-pointer algorithms sweep indices across an array while maintaining a loop invariant (a condition that stays true before and after every step). The Dutch National Flag partition uses three indices: low, scan, and high. Indices before low hold 0s, indices from low up to scan hold 1s, indices from scan through high are still unknown, and indices after high hold 2s. Below, trace [2, 0, 1] starting with low=0, scan=0, and high=2.
At index 0, scan sees 2. Swap it with high (index 2) to place 2 in the right suffix, giving [1, 0, 2], and decrement high to 1. Keep scan at 0 because the incoming 1 has never been inspected. Next, scan sees 1, which already belongs in the middle region, so simply advance scan to 1. Now scan sees 0, swaps it with low (index 0) to produce [0, 1, 2], and increments both low to 1 and scan to 2. Since scan has passed high, zero unknown positions remain.
The most common bug is incrementing scan immediately after swapping with high. That skips checking whatever unknown value came back from the right end, leaving a 0 or 2 trapped in the middle. In sorted two-sum, watch for the mirror bug: moving the wrong pointer when the sum misses the target can discard the only valid pair.
! Check Your Prediction | Why is it safe to increment scan after swapping a 0 with low, yet unsafe after swapping a 2 with high? Every value at index low has already been scanned and is guaranteed to be 1 (or low equals scan), so nothing uninspected moves forward. The value at index high came from the unknown region and still needs a check.
@ trace | Partition [2, 0, 1] by low, scan, high | Event | Array | low / scan / high
Start | 2, 0, 1 | 0 / 0 / 2
Move 2 to suffix | 1, 0, 2 | 0 / 0 / 1
Skip known 1 | 1, 0, 2 | 0 / 1 / 1
Move 0 to prefix | 0, 1, 2 | 1 / 2 / 1
### sliding-window | Sliding Window
You are checking a grocery bill list of item prices in rupees: [2, 3, 1, 2, 4, 3]. You want the shortest stretch of consecutive items whose total is at least ₹7. Re-summing every possible subarray from scratch repeats work over overlapping items in O(n²) time, so you need a way to reuse the running total as the range moves.
A sliding window maintains a running measure (such as a sum or character count) across a contiguous slice bounded by left (L) and right (R). It works when validity is monotonic: with all positive prices, adding an item on the right only increases the sum, and dropping an item on the left only decreases it. Keep two separate facts clear as you trace: the current window [L..R] and the best length found so far. Start on [2, 3, 1, 2, 4, 3] with target sum ≥ 7.
Expand R through index 3 so the current window [2, 3, 1, 2] reaches sum 8, giving best length 4. Dropping 2 drops the sum to 6 (invalid), so expand again to add 4 (sum 10) and shrink past 3 to get [1, 2, 4] with sum 7, lowering best length to 3. Dropping 1 leaves 6, so expand to index 5 (sum 9), shrink past 2, and reach [4, 3] with sum 7. Because no single item is at least 7, length 2 is the optimal answer.
Negative numbers break this shrinking rule because removing a negative item raises the sum instead of lowering it. When negatives are possible, switch to prefix sums with a hash map. When you need the maximum or minimum of a fixed-size window rather than its sum, use a monotonic deque.
! Check Your Prediction | When the window first hits [2, 3, 1, 2] with sum 8, what happens if you drop the leftmost item 2? The sum falls to 6, which is below 7, so shrinking stops right away and R must move right again. Changing the final item from 3 to 7 would let the single-item window [7] finish with best length 1.
@ trace | Selected windows in the positive-number example | Event | Window | Sum | Best Length
First valid window | 2,3,1,2 | 8 | 4
Later valid window | 1,2,4 | 7 | 3
Final shrink | 4,3 | 7 | 2
### prefix-sums-kadane | Prefix Sums & Kadane's Algorithm
A small shop logs daily net profit and loss in rupees as [-2, 3, -1, 4]. You want to answer two questions quickly: what was the net change over any range of days, and which single consecutive stretch of days earned the highest total? Adding days repeatedly wastes time when daily totals can be accumulated once.
A prefix sum array stores running totals from index 0, so the sum over [left..right] is one subtraction: prefix[right+1] - prefix[left]. Kadane's algorithm solves the maximum nonempty subarray sum in one pass using two numbers: best ending here (either start fresh at the current value or extend the previous streak) and best overall (the highest ending-here sum seen so far). Let us trace [-2, 3, -1, 4] one day at a time.
At index 0 (-2), both best ending here and best overall start at -2. Reading 3, starting fresh (3) beats extending (-2 + 3 = 1), so both update to 3. Reading -1, extending (3 + -1 = 2) beats starting fresh (-1), while best overall stays 3 because 2 is smaller. Reading 4, extending gives 2 + 4 = 6, pushing both best ending here and best overall to 6. Notice how prefix subtraction confirms the slice [3, -1, 4]: prefix[4] - prefix[1] = 4 - (-2) = 6.
For an array of all negative values where the subarray must be nonempty, initialize both trackers to the first element rather than 0. Starting at 0 quietly permits an empty subarray and returns 0 instead of the least negative value.
! Check Your Prediction | At which value in [-2, 3, -1, 4] does starting over beat extending the previous sum? At 3, because keeping -2 drags the total down to 1. If the second number were 3 and the third were -5 instead of -1, reading 4 would also start fresh because 4 beats -2 + 4 = 2.
@ trace | Kadane on -2, 3, -1, 4 | Event | Current Value | Best Ending Here | Best Overall
Start | -2 | -2 | -2
Read 3 | 3 | 3 | 3
Read -1 | -1 | 2 | 3
Read 4 | 4 | 6 | 6

## Linked Lists
? What extra reference does a doubly linked node store? | A previous link | The full list array | A hash of its index | The previous link enables backward traversal.
? What must be saved before reversing the current next pointer? | The original successor | The total input size in bytes | A newly allocated duplicate list | Keep the successor so the unread suffix is reachable.
? Why do fast and slow pointers meet inside a cycle? | Their distance changes by one per step modulo the cycle length | They move at the same speed forever | The slow pointer skips every other node | A relative speed of one visits every relative position.
+ Reverse Linked List | Easy | reverse-linked-list
+ Linked List Cycle | Easy | linked-list-cycle
+ Merge Two Sorted Lists | Easy | merge-two-sorted-lists
### singly-doubly-linked | Singly & Doubly Linked Lists
You have items A, B, and C connected in sequence and want to delete B without shifting later elements in memory. Unlike an array, separate nodes can sit anywhere in memory as long as each node stores where to go next. The question is what extra link you need if you also want to step backward.
A linked list chains nodes using references (pointers). A singly linked node stores data and one forward link (next). A doubly linked node adds a backward link (prev), letting you walk in either direction from any node. Compare what changes when removing B from the middle of A, B, C in both structures.
In a singly linked list (A → B → C), you must already hold the previous node A so you can set A.next = C, skipping B during forward walks. In a doubly linked list (A ⇄ B ⇄ C), node B already knows both neighbors via B.prev and B.next, so you update A.next = C and C.prev = A directly. If the removed node is the first or last node, you also update head or tail.
Linked lists avoid element shifting during local inserts and deletes, yet they lose O(1) random indexing: finding the 100th item requires walking past the first 99. Doubly linked lists trade extra memory per node and a second link update on every edit for O(1) backward steps and O(1) deletion when you already hold a reference to the target node.
! Check Your Prediction | If you delete B in a doubly linked list and update A.next = C but forget C.prev = A, what happens? Forward traversal shows A → C correctly, yet backward traversal from C jumps into the deleted node B. Always verify both directions after editing a doubly linked list.
@ table | Remove B between A and C | Structure | Updates | Needed Information
Singly linked | A.next = C | Previous node A
Doubly linked | A.next = C, C.prev = A | Neighbors via B
### floyd-reversal | Floyd's Cycle Detection & Reversal
You need to reverse a linked list A → B → C in place, flipping every arrow backward using only O(1) extra memory. If you turn A.next around before remembering B, the rest of the list becomes unreachable. A second problem arises when a corrupted tail points back to an earlier node: a plain loop walks forever unless you detect the cycle first.
Iterative reversal keeps three pointers: prev (the already-reversed prefix), curr (the node being flipped), and next (a temporary bookmark to the unread suffix). Floyd's cycle detection runs two pointers from head: slow moves 1 step per turn and fast moves 2 steps per turn. If there is a cycle, their distance inside the loop changes by 1 node per step modulo the cycle length, guaranteeing they meet. Trace reversing the finite list A → B → C first.
Start with prev = Empty and suffix A → B → C. Step 1 saves next = B, sets A.next = null, and advances so the reversed prefix is A and suffix is B → C. Step 2 saves next = C, sets B.next = A, giving reversed prefix B → A and suffix C. Step 3 sets C.next = B, leaving reversed prefix C → B → A and an empty suffix. Now check the cycle case: if C.next pointed back to B, slow and fast both enter the two-node cycle (B, C) and collide inside it instead of reaching null.
In Floyd's algorithm, always check that both fast and fast.next are non-null before advancing two steps, or a finite list will crash on a null dereference. Never call a standard reversal loop on a list that might contain a cycle unless you test for and break the loop first.
! Check Your Prediction | Trace slow and fast on A → B → C → B (tail loops to B). Start both at A. Step 1: slow=B, fast=C. Step 2: slow=C, fast=C. They meet at C after just two turns, proving a cycle exists with zero extra memory.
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
A web browser's Back button returns you to the page you opened most recently. A hostel canteen counter serves the student who joined the line first. A priority desk occasionally inserts an urgent item at the front while still serving from either end. Each rule fixes which end is open for removal.
A stack is LIFO (Last-In, First-Out): insertions (push) and removals (pop) happen at the same top end. A queue is FIFO (First-In, First-Out): items enter at the back (enqueue) and leave from the front (dequeue). A deque (double-ended queue) permits O(1) insertion and removal at both the front and the back. Insert A, then B, then C in that exact chronological order into all three structures and compare the first item returned.
In a stack, A sits at the bottom and C sits on top, so pop returns C. In a queue, A has waited longest at the front and C joined last at the back, so dequeue returns A. In a deque, both ends are open: pop front returns A (like a queue) and pop back returns C (like a stack).
Avoid implementing a queue by removing index 0 from a standard dynamic array, because shifting every remaining element costs O(n) per dequeue. Use a circular buffer (ring array) or a doubly linked list so operations at the ends stay genuinely O(1).
! Check Your Prediction | After popping the first item from each structure, which item comes out second? In the stack, B comes out next (after C). In the queue, B also comes out next (after A), leaving only C at the back.
@ table | Remove one element after adding A, B, C | Structure | Operation | First Returned
Stack | Pop | C
Queue | Dequeue | A
Deque | Pop front or back | A or C
### monotonic-stack-queue | Monotonic Stack & Monotonic Queue
You record daily temperatures [70, 72, 71, 75] and want to know how many days each day must wait for a strictly warmer day. Comparing every day against all later days runs in O(n²) time, yet once a warmer day arrives it resolves multiple cooler waiting days at once, and those resolved days never need checking again.
A monotonic stack keeps unresolved candidates sorted in one direction (here, decreasing temperatures from bottom to top). Whenever a new temperature beats the stack top, pop that resolved day and record the wait distance. A monotonic queue (deque) applies the same dominance idea inside a moving window, dropping expired indices from the front and smaller dominated values from the back so the window extreme stays at the front in O(1) time. Trace [70, 72, 71, 75] storing day indices rather than raw temperatures.
On day 0 (70), nothing waits, so push index 0: pending [0]. On day 1 (72), 72 > 70 resolves day 0 (waits 1 - 0 = 1 day), leaving pending [1]. On day 2 (71), 71 is not warmer than 72, so push index 2: pending [1, 2]. On day 3 (75), 75 beats day 2 (waits 3 - 2 = 1 day) AND beats day 1 (waits 3 - 1 = 2 days) in the same loop, leaving pending [3].
Store indices, not temperatures alone, so you can compute wait distances (i - j) and expire old window elements by index. Even with a while loop inside a for loop, each index enters the stack once and leaves at most once, proving total time is O(n).
! Check Your Prediction | If day 4 had temperature 73, which day would it resolve? None, because 73 is cooler than the only pending day (day 3 at 75). Pending would become [3, 4], showing the stack stays strictly decreasing in value.
@ trace | Resolve next warmer temperatures | Event | Pending Indices | Resolved
Read day 0 at 70 | 0 | None
Read day 1 at 72 | 1 | Day 0 waits 1
Read day 2 at 71 | 1, 2 | None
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
Suppose a college coat desk has 10 numbered hooks (0 through 9) and assigns each ticket by its last digit (key mod 10). Ticket 12 takes hook 2. When ticket 22 arrives, its last digit is also 2. Without a collision rule, ticket 22 would overwrite ticket 12, losing a student's coat.
A hash table runs a hash function on a key to pick a bucket index for expected O(1) lookup, then compares exact keys to confirm a match. A collision occurs whenever two distinct keys map to the same bucket. Chaining stores a list inside each bucket. Open addressing (such as linear probing) keeps everything in the main array and steps to the next slot until it finds an empty space or matching key. Load factor equals stored items divided by total buckets. Below, trace linear probing with index = key mod 10 on keys 12, 22, and a missing lookup for 32.
Inserting 12 maps to slot 2, which is empty, so 12 is placed in slot 2. Inserting 22 hashes to slot 2, collides with 12, probes forward to slot 3, and stores 22 there. Searching for 22 starts at slot 2, sees 12 (key differs), steps to slot 3, sees 22 (key matches), and returns its value. Searching for a missing key 32 starts at slot 2 (sees 12), checks slot 3 (sees 22), hits empty slot 4, and stops immediately knowing 32 is absent.
As load factor nears 1, linear probing builds long clusters and degrades toward O(n), so resize and rehash well before the table fills. Also never delete an open-addressing entry by marking its slot completely empty, because that cuts the probe chain for keys placed past it; use a tombstone marker so searches continue probing.
! Check Your Prediction | If 22 were deleted and slot 3 were erased back to empty, what would happen when searching for another key 42 stored at slot 4? The probe would stop at the empty slot 3 and falsely report 42 missing. A tombstone tells searches to keep stepping past slot 3 while letting future inserts reuse it.
@ trace | Linear probing with index key mod 10 | Event | Slot 2 | Slot 3 | Outcome
Insert 12 | 12 | Empty | First slot available
Insert 22 | 12 | 22 | Collision and one probe
Find 22 | Key differs | Key matches | Value returned
Find 32 | Key differs | Key differs | Empty slot 4, missing
### frequency-two-sum | Frequency Maps & Two Sum
You are given prices [2, 7, 11, 15] and want two distinct positions whose values sum to target 9. Checking every pair takes O(n²) comparisons. If you remember the prices you have already scanned in a lookup table, each new item only needs one quick question: has my missing partner appeared before?
A frequency map counts how many times each key appears. A complement map stores each previously visited value mapped to its index, turning the partner check (need = target - current) into an expected O(1) lookup. Crucially, only positions strictly before the current index sit in the map. Trace [2, 7, 11, 15] with target 9.
At index 0, value is 2, so its needed complement is 9 - 2 = 7. Because 7 is not yet in the map, record 2 → 0. At index 1, value is 7, so its needed complement is 9 - 7 = 2. Looking up 2 finds index 0 right away, returning [0, 1]. Notice the order: check first, insert second.
What happens with duplicate values, such as [4, 4] and target 8? If you inserted 4 → 0 before checking for its complement 4, index 0 would falsely match itself and return [0, 0]. Checking before inserting ensures index 0 records 4 → 0, and index 1 finds index 0, returning the valid distinct pair [0, 1].
! Check Your Prediction | On [3, 2, 4] with target 6, why does checking before inserting prevent returning [0, 0]? At index 0 (value 3), need is 3, which is absent because 3 has not been inserted yet. So we store 3 → 0 and continue, later finding 2 + 4 = 6 at indices [1, 2].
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
A small hierarchy has root A with children B and C, and B has child D. Sometimes you need to explore one branch completely from root to leaf before trying another branch; other times you need to visit every node one depth level at a time. The worklist you pick controls the visit order automatically.
A binary tree links each node to at most two children (left and right). Depth-first search (DFS) uses a stack or recursion to follow one path to a leaf before backtracking (giving preorder, inorder, or postorder depending on when you record the node). Breadth-first search (BFS) uses a FIFO queue (the frontier) to visit nodes level by level. Trace BFS on A → B, C and B → D.
Start with queue [A]. Pop and visit A, enqueue its children B and C, so the queue becomes [B, C]. Pop and visit B, enqueue B's child D, leaving [C, D]. Notice C sits ahead of D in the queue. Pop and visit C (no children), leaving [D]. Finally pop and visit D, producing level order A, B, C, D. By contrast, preorder DFS follows B straight to D before backtracking to C, producing A, B, D, C.
Space complexity depends on tree shape: DFS uses stack space proportional to height (worst case O(n) on a skinny chain), whereas BFS holds up to an entire level in its queue (worst case O(n) on a wide balanced tree). Do not mix up depth-first preorder/inorder/postorder with breadth-first level order.
! Check Your Prediction | In BFS, why is C visited before D even though D was added when B was expanded? Because C entered the queue earlier (when A expanded) and a FIFO queue always serves earlier arrivals before newly enqueued children.
@ trace | BFS with A → B,C and B → D | Event | Queue Before | Visit | Queue After
Start at A | A | A | B, C
Expand B | B, C | B | C, D
Expand C | C, D | C | D
Expand D | D | D | Empty
### binary-search-trees | BSTs & Balanced Search
If you arrange unique numbers in a tree so every left step leads strictly smaller and every right step leads strictly larger, you can find any key in one comparison per level instead of scanning every node. Keeping that rule true across whole subtrees, not just adjacent parents, is what makes lookup reliable.
A binary search tree (BST) enforces a global invariant at every node: all keys in its left subtree are strictly smaller than the node, and all keys in its right subtree are strictly larger. An inorder walk (left, node, right) therefore visits every key in sorted order. A balanced BST keeps height O(log n) using rotations; an unbalanced BST inserted in sorted order collapses into an O(n) chain. Below, trace searching for key 6 in a BST rooted at 8 with left child 4 and 4's right child 6.
Start at root 8 with allowed bounds (-∞, +∞): since 6 < 8, discard the entire right subtree of 8 and go left to 4 with narrowed bounds (-∞, 8). At 4: since 6 > 4, go right to 6 with bounds (4, 8). At 6: exact match, return the node after three comparisons.
A classic bug when validating a BST is comparing a node only with its immediate parent. Suppose 4's right child were 9 instead of 6: 9 > 4 passes a parent-only check, yet 9 violates the ancestor upper bound 8 because it sits inside 8's left subtree. Always pass (low, high) ancestor bounds down through recursion.
! Check Your Prediction | If 4's right child is 9 under root 8, what happens if you search for 9 starting at root 8? Since 9 > 8, the search turns right and never visits 8's left subtree, so it falsely reports 9 missing even though 9 is inside the tree.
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
You receive a stream of scores [7, 2, 9, 5] and want only the k = 2 highest scores. Sorting the whole list wastes time and memory when you only need to keep the best two candidates and quickly kick out whichever of those two is currently weakest.
A binary heap is a complete binary tree packed inside a plain array with zero pointer objects: for index i, its parent sits at floor((i-1)/2) and its children sit at 2i+1 and 2i+2. In a min-heap, every parent is less than or equal to its children, so the smallest value always rests at index 0 (the root). Pushing and popping take O(log n) time, while bottom-up heapify takes O(n). Trace finding the k = 2 largest values from [7, 2, 9, 5] using a size-2 min-heap.
After inserting 7 and 2, the array is [2, 7]: index 0 holds root 2 (the cutoff) and index 1 holds child 7. When 9 arrives, it is pushed and evicts the smallest item 2, leaving [7, 9] with root cutoff 7. When 5 arrives, it is below the cutoff 7 (pushing 5 makes [5, 9, 7] then popping immediately removes 5), so the kept heap stays [7, 9]. At the end, the two largest values are 7 and 9.
New learners often grab a max-heap to find the k largest values. A min-heap is the right choice because you need instant access to the weakest kept candidate (the cutoff) so you know whether a newcomer deserves a spot. Remember also that a heap only orders each parent against its children, not the whole array.
! Check Your Prediction | In a size-2 min-heap holding [7, 9], what would happen if the next score were 8? Because 8 > 7, 8 enters and replaces the cutoff 7, updating the min-heap to [8, 9] with new cutoff 8.
@ trace | Keep k=2 largest values | Event | Value | Kept Heap Contents | Cutoff
First two values | 7, 2 | 2, 7 | 2
Next value | 9 | 7, 9 | 7
Final value | 5 | 7, 9 | 7
### tries | Tries & Prefix Trees
When a student types "ca" into a search box over saved words cat, car, and care, you want to know two separate facts quickly: does any saved word start with "ca", and is "ca" itself a complete saved word? Scanning every string from scratch repeats the same leading character checks over and over.
A trie (prefix tree) stores strings character by character along edges from a shared root, so words with the same prefix reuse the same path. Each node maps next characters to child nodes and keeps a boolean is_end flag (end-of-word marker) independent of whether the node has children. Check four queries after inserting cat, car, and care.
Query "ca" walks root → c → a: the path exists, yet is_end is false there, so whole word is No. Query "car" continues to r where is_end is true, so both path and whole word are Yes, even though r also has child e. Query "care" walks one edge further to e (is_end true), giving Yes and Yes. Query "cab" fails at letter b because no b child hangs off a, returning No and No.
Forgetting is_end turns every prefix like "ca" into a false word match. Also weigh memory: a fixed 26-slot child array per node is fast for lowercase ASCII letters, while a dictionary/map saves memory when alphabets are wide or branching is sparse. Lookup and insert take O(L) time where L is the word length, independent of how many words are stored.
! Check Your Prediction | If you delete "care" from the trie while keeping "car", which node's end-of-word flag must stay true? The node for 'r' stays marked is_end = true, and only the unused branch to 'e' is removed. Deleting "car" instead only flips is_end = false at 'r' because "care" still needs that edge.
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
On a campus route map, four stops connect by walkways: Gate (A) links to Library (B) and Hostel (C), and Library (B) links to Lab (D). Every walkway counts as 1 hop. You want to visit reachable buildings and find a route from Gate A to Lab D using the fewest hops.
A graph stores vertices (stops) and edges (connections). An adjacency list keeps a neighbor list for each vertex (ideal for sparse maps, O(V+E) traversal time), while an adjacency matrix stores a V×V grid (O(1) edge check, O(V²) space). BFS uses a FIFO queue to explore by hop count, guaranteeing the fewest-edge path in unweighted graphs. DFS uses recursion or a stack to follow one route as far as possible before backtracking. Mark each vertex visited as soon as you discover it and trace BFS starting from A.
Begin by discovering A at distance 0, frontier [A]. Pop A and enqueue its unvisited neighbors B and C at distance 1, leaving frontier [B, C]. Pop B and enqueue its unvisited neighbor D at distance 2, leaving frontier [C, D]. C still sits in front of D, so BFS visits C next, then visits D, emptying the frontier. The first route reaching D uses 2 hops (A → B → D). DFS starting down B instead visits A → B → D → C.
Always mark a vertex visited at the moment you enqueue it in BFS, not when you pop it; otherwise two neighbors can enqueue the same node twice. When a campus map has disconnected sections, wrap the traversal in an outer loop over every vertex so isolated components are still explored.
! Check Your Prediction | If you added a direct walkway between Hostel (C) and Lab (D) too, what would Lab D's minimum hop distance from Gate A be? Still 2 hops (either A → B → D or A → C → D), and marking D visited when B discovers it stops C from enqueueing D a second time.
@ trace | BFS from A over an unweighted graph | Event | Frontier | Newly Assigned Distance
Discover A | A | A:0
Expand A | B, C | B:1, C:1
Expand B | C, D | D:2
Expand C and D | Empty | Done
### kahn-topological-order | Cycle Detection & Kahn's Algorithm
In a college course catalog, Course A is a prerequisite for B and C, and both B and C are prerequisites for D. You want a valid semester order where every course appears after its prerequisites, and you also want to know right away if a circular dependency makes scheduling impossible.
A topological order arranges a directed acyclic graph (DAG, one-way edges with no cycles) so every arrow goes from earlier to later. Kahn's algorithm tracks each node's indegree (count of unmet incoming prerequisites), puts all indegree-0 nodes into a ready queue, and repeatedly pops one node while lowering its neighbors' indegrees. Trace A → B, A → C, B → D, and C → D.
Initially only A has indegree 0 (ready queue [A]), while D has indegree 2. Pop and emit A: B and C drop to indegree 0 and enter ready [B, C], while D remains 2. Pop and emit B: D drops from 2 to 1 (still waiting on C!), so only C is ready. Pop and emit C: D finally drops to 0 and enters ready [D], allowing you to emit D last for order A, B, C, D.
If we add a cycle edge D → B, then B starts with indegree 2 (from A and D). After emitting A, only C enters the ready queue; once C finishes, D still waits on B and B still waits on D. The ready queue empties with only 2 of 4 courses emitted, proving a cycle exists.
! Check Your Prediction | Why cannot D enter the ready queue right after B finishes in the valid DAG? Because C also unlocks D, so D's indegree drops only from 2 to 1. Only when the final prerequisite C finishes does D reach indegree 0.
@ trace | Prerequisites A→B, A→C, B→D, C→D | Event | Ready | Emitted | Remaining D Indegree
Initialize | A | None | 2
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
On our weighted campus route graph, walking directly from Gate (A) to Lab (C) takes 5 minutes. Walking from Gate (A) to Library (B) takes 2 minutes, and Library (B) to Lab (C) takes 1 minute. Hop count alone would pick the direct 1-edge path, missing the faster 2-edge detour through Library B.
Edge relaxation asks whether going through u beats the best known distance to v: if dist[u] + weight(u,v) < dist[v], update dist[v]. Dijkstra's algorithm repeatedly pops the closest unsettled node from a min-heap and relaxes its outgoing edges, running in O((V+E) log V) time when all edge weights are non-negative. Bellman–Ford handles negative edge weights by relaxing every edge across V-1 full passes in O(VE) time. Trace Dijkstra from A with A→B=2, A→C=5, and B→C=1.
Start by relaxing A's edges: settled is {A}, tentative dist[B]=2, and dist[C]=5. Since 2 < 5, B is popped and settled next. Relaxing B→C checks 2 + 1 = 3 < 5, so dist[C] improves to 3 via B. Finally C is popped and settled with final distance 3. Also watch for stale entries inside the min-heap: if a node appears twice with an older larger distance, skip it when d > dist[u].
Dijkstra breaks silently on negative edge weights because once it settles a node, it never expects a future detour to shrink that cost. When a problem restricts hop count (such as at most K stops) or allows negative weights, use Bellman–Ford passes rather than greedy Dijkstra.
! An Edge Dijkstra Cannot Settle Safely | Suppose the campus graph has A→B=2, A→C=5, and a negative adjustment edge C→B=-4. The shortest A→B path is actually 1 via C (5 - 4). Dijkstra pops B first at distance 2 and locks it too early. Bellman–Ford keeps checking every edge across V-1 passes, lowering dist[B] from 2 to 1. If any reachable edge can still improve a distance on pass V, a reachable negative cycle exists.
@ trace | Dijkstra from A | Event | Settled Nodes | Distance B | Distance C
Read A's edges | A | 2 | 5
Settle B and relax C | A, B | 2 | 3 via B
Settle C | A, B, C | 2 | 3 final
### dsu-mst | Union-Find, Kruskal & Prim
Four campus buildings (A, B, C, D) need fiber cable laid so every building can reach every other building at the lowest total cost, with zero redundant loops. Potential cable costs are AB=1, BC=2, AC=3, and CD=4. You want a fast way to spot whether adding a cable would create a loop.
Disjoint-set union (DSU, or Union-Find) tracks which nodes share the same connected component using parent pointers; combining path compression with union by rank/size keeps find and union near O(1) amortized (O(α(n))). A minimum spanning tree (MST) connects all V vertices with V-1 edges at minimum total weight. Kruskal's algorithm sorts all edges globally and uses DSU to skip edges connecting nodes already in the same component. Prim's algorithm grows one tree outward from a start node using a min-heap. Trace Kruskal on AB=1, BC=2, AC=3, CD=4.
First pick cheapest edge AB=1 (components AB / C / D, total 1). Next pick BC=2 to connect C (components ABC / D, total 3). Consider AC=3: find(A) and find(C) are already in component ABC, so adding AC would create a cycle; skip it (total remains 3). Finally pick CD=4 to connect D (components ABCD, total 7).
Do not confuse an MST with a shortest-path tree: Dijkstra minimizes the distance from one source to each destination, whereas an MST minimizes the sum of all chosen edge weights across the entire network. Always check that both path compression and union by rank/size are implemented together for optimal DSU speed.
! Prim On the Same Four Sites | Starting at C, Prim inspects edges leaving C and adds BC=2, then picks AB=1 crossing out of {B, C}, and finally adds CD=4 crossing out of {A, B, C}. The pickup order differs from Kruskal's, yet the total cable cost is still 7. Prim grows one connected cut locally, while Kruskal evaluates edges globally in sorted order.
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
A college admissions office keeps assigned roll numbers sorted in ascending order: [101, 103, 105, 107, 109]. You want to find the first roll number at least 106 (or handle duplicate batch entries where 105 appears twice). Checking from left to right wastes work on thousands of rows, because the sorted order lets every single check rule out half the remaining range.
Binary search narrows a candidate range whenever the test is monotone (once the answer switches from No to Yes, every larger value stays Yes). lower_bound returns the first index where value ≥ target (or n if every value is smaller). Using a half-open range [lo, hi) includes lo and excludes hi, stopping cleanly when lo == hi. Trace lower_bound for target 106 in [101, 103, 105, 107, 109], starting at [0, 5).
Check mid = 2 (roll 105 < 106): index 2 and everything left of it are too small, so set lo = 3, giving [3, 5). Check mid = 4 (roll 109 ≥ 106): 109 could be the first valid roll, so keep it by setting hi = 4, giving [3, 4). Check mid = 3 (roll 107 ≥ 106): set hi = 3, giving [3, 3). The bounds meet, returning index 3 (roll number 107). Notice how the excluded indices stay permanently dimmed because monotonicity forbids them from beating the boundary.
The exact same template handles duplicate roll numbers and search-on-answer problems. If roll 105 appears at indices 1 and 2 in [101, 105, 105, 107, 109] and you search for 105, hitting index 2 sets hi = 2 instead of returning immediately, narrowing right down to index 1. For search-on-answer (like finding the slowest eating speed that finishes piles before dinner), verify the helper function turns monotonically from False to True before writing the loop.
! Check Your Prediction | What is the result if you search [101, 103, 105, 107, 109] for target 115? Every comparison sees roll < 115, pushing lo all the way to 5 (past the last valid index 4). That return value n = 5 signals that a new roll 115 belongs at the very end of the list.
@ trace | Lower bound of 106 in [101,103,105,107,109] | Event | Interval Before | Mid Value | Interval After
Mid 2 | [0,5) | 105 | [3,5)
Mid 4 | [3,5) | 109 | [3,4)
Mid 3 | [3,4) | 107 | [3,3)

## Sorting
? What distinguishes stable sorting? | Equal keys retain prior relative order | It always uses constant memory | It never compares keys | Stability matters when another attribute establishes prior order.
? Which partition algorithm finds a kth element without sorting both halves? | Quickselect | Merge sort | Counting sort of the whole range | Quickselect follows the relevant partition only.
? Why must each pass of LSD radix sort be stable? | Earlier processing of less significant digits must be preserved on ties | Unstable sorting would lose the maximum digit length | Stability reduces time complexity from O(nd) to O(n) | Later passes build on the earlier order when current digits match.
+ Sort an Array | Medium | sort-an-array
+ Kth Largest Element in an Array | Medium | kth-largest-element-in-an-array
### compare-sort-select | Merge Sort, Quick Sort & Quickselect
You have four exam scores [7, 2, 9, 4] and only need the second-highest score. Sorting the entire list works, yet it wastes effort arranging the scores you never asked about. Knowing when to divide and merge versus when to partition lets you avoid unnecessary work.
Merge sort splits an array in half, sorts both halves recursively, and merges them in guaranteed O(n log n) time using O(n) extra space; it is stable (equal keys preserve their original order). Quicksort partitions items in place around a pivot (smaller left, equal middle, larger right) and sorts both sides. Quickselect runs the exact same partition step, then recurses only into the side containing the target rank, achieving expected O(n) time. Trace Quickselect finding the second-largest score in [7, 2, 9, 4] using pivot 7.
Partitioning around pivot 7 places [2, 4] into Lower, [7] into Equal, and [9] into Higher. Count sizes: Higher holds 1 score (the largest, 9), so the second-largest cannot be in Higher or in Lower (which holds scores smaller than 7). Equal holds 7 right at rank 2, so Quickselect returns 7 immediately without sorting [2, 4].
Quicksort and Quickselect degrade to O(n²) if pivots are consistently extreme (such as always picking the first item on an already-sorted list), so choose a random pivot in practice. When inputs contain many duplicates, use three-way partitioning so equal keys stay grouped instead of re-entering recursion.
! Check Your Prediction | What if the same partition ran looking for the third-largest score in [7, 2, 9, 4]? Higher (1 item) plus Equal (1 item) cover only the top 2 ranks, so Quickselect discards both and recurses only into Lower ([2, 4]), never touching 9 or 7 again.
@ trace | Quickselect for second-largest with pivot 7 | Event | Lower | Equal | Higher
Partition completed | 2, 4 | 7 | 9
Check desired rank | Too low | Answer 7 | Only largest
### counting-radix | Counting Sort & Radix Sort
Suppose you are sorting a short stack of quiz scores [3, 1, 2, 1] where every score is a small integer from 1 to 3. Comparing scores pair by pair hits the O(n log n) comparison sorting barrier, yet counting how many times each score appears lets you place every paper straight into its final slot in O(n + k) time.
Counting sort tallies each key value into a bucket array of size k (the key range), computes prefix sums to find final output positions, and writes items back in reverse order so equal keys keep their original relative order (stability). LSD (least-significant-digit) radix sort extends this to multi-digit integers by running one stable counting sort per digit, starting from the ones place and moving left. Trace counting sort on [3, 1, 2, 1].
Tally counts give key 1 appearing 2 times, key 2 appearing 1 time, and key 3 appearing 1 time. Prefix positions place the two 1s (keeping the earlier 1a ahead of the later 1b when iterating in reverse) into output indices 0 and 1, key 2 into index 2, and key 3 into index 3, yielding [1, 1, 2, 3].
Counting sort becomes impractical in memory when key range k is huge compared to n (for instance, sorting 50 values ranging up to a billion). In LSD radix sort, stability on every single digit pass is mandatory: if the tens pass scrambled two numbers sharing the same tens digit, it would undo the ones-digit ordering already built.
! Two Stable Digit Passes | Sort [21, 13, 12] by the units digit first to get [21, 12, 13]. Sort by the tens digit next. Both 12 and 13 share tens digit 1, so stability preserves the earlier order (12 before 13), yielding [12, 13, 21]. An unstable tens pass could swap them into [13, 12, 21] and break the sort.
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
One seminar hall has three half-open booking requests: [1, 4), [2, 3), and [3, 5). You want to approve as many non-overlapping bookings as possible. Picking the meeting that starts earliest ([1, 4)) blocks both of the shorter ones and yields only 1 meeting, so you need a smarter local rule.
A greedy algorithm commits to the best-looking local choice at each step without backtracking, justified by an exchange argument (showing that swapping any optimal solution's choice for the greedy choice never worsens the result). To maximize the count of non-overlapping intervals, sort by finish time and accept each interval whose start is at least the last kept end. Trace [1, 4), [2, 3), and [3, 5).
Sorting by finish time orders the requests [2, 3), [1, 4), [3, 5). Pick [2, 3) first; last end becomes 3. Next check [1, 4): it starts at 1 < 3, overlapping [2, 3), so skip it and keep last end at 3. Finally check [3, 5): it starts at 3, right when [2, 3) ends, so accept it, yielding 2 bookings with last end 5.
Never reuse the earliest-finish rule blindly when the objective changes. If [2, 3) and [3, 5) each pay ₹10 while [1, 4) pays ₹50, earliest finish earns only ₹20 instead of ₹50; weighted interval scheduling requires dynamic programming. And when merging overlapping intervals instead of dropping them, sort by start time.
! Check Your Prediction | Why is [3, 5) compatible with [2, 3) here? Because half-open intervals [s, e) include the start s and exclude the end e, so a booking ending at 3 frees the hall right at time 3. If intervals were closed [s, e], time 3 would overlap and only 1 meeting would fit.
@ trace | Maximize number of half-open intervals | Event | Candidate | Last End | Selected
First by finish time | [2,3) | 3 | [2,3)
Overlaps current choice | [1,4) | 3 | Skip
Starts at last end | [3,5) | 5 | [2,3), [3,5)
### backtracking | Backtracking Decision Trees
You need to list every subset of items [A, B], or search combinations that stay under a budget. Because choices branch into a decision tree, building a brand-new copy of the partial list at every single step wastes work; instead, you want to walk down one branch using one shared path and cleanly undo your last decision on the way back up.
Backtracking explores a decision tree recursively using the choose, explore, undo pattern on one mutable path. When a partial choice already violates a problem constraint (such as exceeding a target sum or placing attacking queens), pruning cuts off that entire subtree immediately instead of exploring useless leaves. Trace generating all subsets of [A, B].
Start with an empty path. Choose Include A, then Include B to hit the first leaf and record a copy [A, B]. Undo B, take Skip B, and record [A]. Undo A, switch to Skip A, choose Include B, and record [B]. Undo B, take Skip B, and record Empty. All 2² = 4 subsets are emitted cleanly with O(depth) working stack space.
Two bugs break most backtracking code: appending the mutable path list itself instead of a copy (so later pops erase every saved answer), and forgetting to undo a choice on one branch (leaking state into sibling branches). Remember that pruning speeds up constrained searches like N-Queens, yet generating all subsets still takes exponential time because there are 2^n outputs.
! Check Your Prediction | Suppose we prune any subset that contains both A and B (total size at most 1). Right after choosing Include A, the Include B branch is rejected before reaching a leaf, restoring the path back to [A] and emitting only [A], [B], and Empty.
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
Five houses along a street hold values [2, 7, 9, 3, 1]. You want the highest total without choosing two adjacent houses. A plain greedy pick (take the biggest house 9, then pick remaining neighbors) fails on inputs like [2, 7, 9, 3, 1] when a better combo hides one step earlier, and naive recursion recomputes the same prefixes exponentially many times.
Dynamic programming (DP) breaks a problem into overlapping subproblems and saves each answer once. Memoization works top-down (recursion plus a cache). Tabulation works bottom-up (filling an array in dependency order). Define dp[i] clearly as the best total achievable using houses 1 through i. At each house i, you choose max(skip: dp[i-1], take: value[i] + dp[i-2]). Trace [2, 7, 9, 3, 1].
House 1 (value 2): take it, best prefix = 2. House 2 (value 7): taking 7 beats keeping 2, best prefix = 7. House 3 (value 9): taking 9 + dp[1] (2) = 11 beats skipping (dp[2] = 7), so best = 11. House 4 (value 3): skipping keeps dp[3] = 11, beating taking 3 + dp[2] (7) = 10. House 5 (value 1): taking 1 + dp[3] (11) = 12 beats skipping (dp[4] = 11), yielding final answer 12.
Always write down what dp[i] means, the base cases, and the impossible sentinel (such as infinity for minimum coin count) before coding the loop. When rolling a 1D DP table down to two variables (prev2, prev1), update both simultaneously so you never overwrite a prior state you still need.
! Compare Three 1D State Choices | For Fibonacci, dp[i] = dp[i-1] + dp[i-2] with dp[0]=0 and dp[1]=1, giving F(5)=5. For minimum coin count with coins 1, 3, and 4, amount 6 reuses coin 3 twice (2 coins) instead of taking 4 + 1 + 1 (3 coins). For LIS on [3, 1, 2, 5], the longest increasing subsequence ending at each index has lengths [1, 1, 2, 3], giving answer 3.
@ trace | House Robber on [2,7,9,3,1] | Event | House Value | Best Prefix | Best Choice
House 1 | 2 | 2 | Take
House 2 | 7 | 7 | Replace previous choice
House 3 | 9 | 11 | Take 9 with first 2
House 4 | 3 | 11 | Skip
House 5 | 1 | 12 | Take 1 with prefix best 11
### two-dimensional-dp | 2D DP, Knapsack, LCS, Edit Distance & Grids
You want the length of the longest common subsequence (LCS) between two strings "AC" and "ABC", where characters must stay in order though gaps are allowed. Tracking progress through just one string is not enough because both prefixes change independently; you need a 2D table that holds every pair of prefix lengths.
Two-dimensional DP indexes each subproblem by two values, such as (prefix length of A, prefix length of B) for LCS and edit distance, (item count, capacity) for 0/1 knapsack, or (row, col) on a grid. In LCS, when the last characters match, extend the up-left diagonal cell (dp[i-1][j-1] + 1). When they differ, skip one character by taking max(up dp[i-1][j], left dp[i][j-1]). Trace "AC" (rows) against "ABC" (columns).
Row 0 and column 0 represent empty prefixes, so every cell there is 0. On row "A": column "A" matches ('A' == 'A'), reading diagonal 0 + 1 = 1; columns "AB" and "ABC" mismatch, carrying forward max(up, left) = 1. On row "AC": column "A" mismatches and copies 1 from above; column "AB" mismatches and keeps max(1, 1) = 1; column "ABC" matches ('C' == 'C'), reading diagonal ("A", "AB") = 1 and adding 1 to reach 2. Walk backward through the matching diagonal cells to reconstruct the actual subsequence "AC".
When compressing a 2D 0/1 knapsack table into one 1D row, loop capacity from high down to low so an item cannot be counted twice in the same pass. Double-check row 0 and column 0 base cases first, because a single wrong seed value propagates silently across the whole grid.
! Three More Tables You Can Build | For zero-one knapsack with capacity 4 and items (weight 3, value 4) and (weight 2, value 3), the best value is 4 because both items exceed capacity 4. For edit distance from "A" to "AC", the final cell is 1 because one insertion suffices. A 2×3 grid allowing only right and down steps has 3 unique paths, each interior cell summing the counts above and left.
@ table | LCS lengths for prefixes of AC and ABC | Left Prefix | Empty | A | AB | ABC
Empty | 0 | 0 | 0 | 0
A | 0 | 1 | 1 | 1
AC | 0 | 1 | 1 | 2
`)
