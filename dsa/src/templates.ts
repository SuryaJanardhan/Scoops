export interface Template {
  readonly time: string
  readonly space: string
  readonly invariant: string
  readonly code: string
}

export const dsaTemplates: Record<string, Template> = {
  'big-o': {
    time: 'O(n) / O(n²)',
    space: 'O(1)',
    invariant: 'Count how the dominant operation grows as n doubles; drop constants and lower-order terms.',
    code: `def has_duplicate_pair(nums):
    for i in range(len(nums)):          # runs n times
        for j in range(i + 1, len(nums)): # runs ~n/2 times on average
            if nums[i] == nums[j]:
                return True
    return False  # O(n^2) time, O(1) extra space`,
  },
  'recursion-call-stack': {
    time: 'O(n)',
    space: 'O(n) stack',
    invariant: 'Every recursive call must shrink toward a base case that stops without recursing.',
    code: `def factorial(n):
    if n <= 1:          # base case
        return 1
    return n * factorial(n - 1)  # wait for frame below`,
  },
  'arrays-dynamic-arrays': {
    time: 'O(1) amortized append',
    space: 'O(n)',
    invariant: 'Doubling capacity ensures n appends copy at most ~2n total elements.',
    code: `class DynamicArray:
    def append(self, x):
        if self.size == len(self.buf):
            new_buf = [None] * (2 * len(self.buf))
            for i in range(self.size):
                new_buf[i] = self.buf[i]
            self.buf = new_buf
        self.buf[self.size] = x
        self.size += 1`,
  },
  'two-pointers-dutch-flag': {
    time: 'O(n)',
    space: 'O(1)',
    invariant: '[0, low) are 0s, [low, scan) are 1s, (high, n-1] are 2s; [scan, high] is unknown.',
    code: `def sort_colors(nums):
    low, scan, high = 0, 0, len(nums) - 1
    while scan <= high:
        if nums[scan] == 0:
            nums[low], nums[scan] = nums[scan], nums[low]
            low += 1
            scan += 1
        elif nums[scan] == 2:
            nums[scan], nums[high] = nums[high], nums[scan]
            high -= 1  # do NOT increment scan; swapped item is uninspected
        else:
            scan += 1`,
  },
  'sliding-window': {
    time: 'O(n)',
    space: 'O(k)',
    invariant: 'Both left and right move monotonically forward; each index enters and leaves the window once.',
    code: `def min_subarray_len(target, nums):
    left, total, best = 0, 0, float('inf')
    for right, x in enumerate(nums):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float('inf') else best`,
  },
  'prefix-sums-kadane': {
    time: 'O(n)',
    space: 'O(1) Kadane / O(n) prefix',
    invariant: 'Kadane keeps the best subarray sum ending at the current index: extend or restart.',
    code: `def max_subarray(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
  },
  'singly-doubly-linked': {
    time: 'O(1) head op / O(n) search',
    space: 'O(1)',
    invariant: 'A dummy head removes special cases when inserting or deleting at the front.',
    code: `def delete_value(head, target):
    dummy = prev = Node(0, head)
    while prev.next:
        if prev.next.val == target:
            prev.next = prev.next.next
            break
        prev = prev.next
    return dummy.next`,
  },
  'floyd-reversal': {
    time: 'O(n)',
    space: 'O(1)',
    invariant: 'Before rewiring cur.next, save nxt so the unreversed suffix is never lost.',
    code: `def reverse_list(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    return prev

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            return True
    return False`,
  },
  'stacks-queues-deques': {
    time: 'O(1) push/pop',
    space: 'O(n)',
    invariant: 'Stack = LIFO (latest unmatched item); Queue = FIFO (earliest waiting item).',
    code: `def is_valid_parens(s):
    match = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in match:
            if not stack or stack.pop() != match[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`,
  },
  'monotonic-stack-queue': {
    time: 'O(n)',
    space: 'O(n)',
    invariant: 'Store indices in strictly decreasing value order; pop anything dominated by the current item.',
    code: `def daily_temperatures(temps):
    ans = [0] * len(temps)
    stack = []  # indices waiting for a warmer day
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            ans[j] = i - j
        stack.append(i)
    return ans`,
  },
  'hash-tables': {
    time: 'O(1) avg / O(n) worst',
    space: 'O(n)',
    invariant: 'Keep load factor (items / buckets) bounded by resizing so chains stay short.',
    code: `def bucket_index(key, size):
    return hash(key) % size  # collision handled via chaining or probing`,
  },
  'frequency-two-sum': {
    time: 'O(n)',
    space: 'O(n)',
    invariant: 'Check whether the complement already exists in seen BEFORE inserting the current element.',
    code: `def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i`,
  },
  'tree-traversals': {
    time: 'O(n)',
    space: 'O(h) DFS / O(w) BFS',
    invariant: 'Queue explores level by level; recursion/stack explores one branch to its leaf before backtracking.',
    code: `from collections import deque

def level_order(root):
    if not root: return []
    q, out = deque([root]), []
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        out.append(level)
    return out`,
  },
  'binary-search-trees': {
    time: 'O(h) — O(log n) balanced',
    space: 'O(h)',
    invariant: 'Pass (low, high) bounds down: checking only immediate children misses deeper violations.',
    code: `def is_valid_bst(node, low=float('-inf'), high=float('inf')):
    if not node:
        return True
    if not (low < node.val < high):
        return False
    return (is_valid_bst(node.left, low, node.val) and
            is_valid_bst(node.right, node.val, high))`,
  },
  'binary-heaps': {
    time: 'O(log n) push/pop, O(n) heapify',
    space: 'O(k) for Top-K',
    invariant: 'For K largest elements, keep a MIN-heap of size K so the smallest candidate is evicted first.',
    code: `import heapq

def top_k_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap`,
  },
  'tries': {
    time: 'O(L) per word/prefix',
    space: 'O(total chars)',
    invariant: 'Each node marks is_end independently of whether it has children.',
    code: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

def insert(root, word):
    cur = root
    for ch in word:
        cur = cur.children.setdefault(ch, TrieNode())
    cur.is_end = True`,
  },
  'graph-representations-traversals': {
    time: 'O(V + E)',
    space: 'O(V)',
    invariant: 'Mark a node visited WHEN enqueueing (BFS) so it is never queued twice.',
    code: `from collections import deque

def bfs(adj, start):
    seen, q = {start}, deque([start])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if v not in seen:
                seen.add(v)
                q.append(v)
    return seen`,
  },
  'kahn-topological-order': {
    time: 'O(V + E)',
    space: 'O(V)',
    invariant: 'If len(order) < V when the queue empties, at least one cycle blocks the remaining nodes.',
    code: `from collections import deque

def topo_sort(n, edges):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v); indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft(); order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return order if len(order) == n else []`,
  },
  'dijkstra-bellman-ford': {
    time: 'Dijkstra O((V+E) log V) · BF O(VE)',
    space: 'O(V)',
    invariant: 'Dijkstra requires non-negative edge weights; skip stale heap entries (d > dist[u]).',
    code: `import heapq

def dijkstra(n, adj, src):
    dist = [float('inf')] * n
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]: continue  # stale entry
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist`,
  },
  'dsu-mst': {
    time: 'O(α(n)) amortized find/union',
    space: 'O(n)',
    invariant: 'Path compression + union by rank keeps trees nearly flat.',
    code: `class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.rank = [0] * n
    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x
    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb: return False
        if self.rank[ra] < self.rank[rb]: ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]: self.rank[ra] += 1
        return True`,
  },
  'binary-search-answer': {
    time: 'O(log n)',
    space: 'O(1)',
    invariant: 'Half-open [lo, hi): keep valid mid by setting hi = mid; discard invalid mid with lo = mid + 1.',
    code: `def lower_bound(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] >= target:
            hi = mid      # mid might be the answer
        else:
            lo = mid + 1  # mid is definitely too small
    return lo`,
  },
  'compare-sort-select': {
    time: 'Merge O(n log n) · Quickselect O(n) avg',
    space: 'Merge O(n) · Quick O(log n) stack',
    invariant: 'Quickselect only recurses into the side containing index k.',
    code: `def merge_sort(a):
    if len(a) <= 1: return a
    m = len(a) // 2
    L, R = merge_sort(a[:m]), merge_sort(a[m:])
    out, i, j = [], 0, 0
    while i < len(L) and j < len(R):
        if L[i] <= R[j]: out.append(L[i]); i += 1
        else: out.append(R[j]); j += 1
    return out + L[i:] + R[j:]`,
  },
  'counting-radix': {
    time: 'O(n + k)',
    space: 'O(n + k)',
    invariant: 'Radix sort relies on a STABLE counting sort from least-significant digit to most-significant.',
    code: `def counting_sort(nums, max_val):
    count = [0] * (max_val + 1)
    for x in nums: count[x] += 1
    for i in range(1, len(count)): count[i] += count[i - 1]
    out = [0] * len(nums)
    for x in reversed(nums):  # reverse keeps equal keys stable
        count[x] -= 1
        out[count[x]] = x
    return out`,
  },
  'greedy-intervals': {
    time: 'O(n log n)',
    space: 'O(1) extra',
    invariant: 'Sort by earliest end time so each kept interval leaves maximum room for the rest.',
    code: `def max_non_overlapping(intervals):
    intervals.sort(key=lambda x: x[1])
    kept, end = 0, float('-inf')
    for s, e in intervals:
        if s >= end:
            kept += 1
            end = e
    return kept`,
  },
  'backtracking': {
    time: 'O(branch^depth)',
    space: 'O(depth) stack',
    invariant: 'Choose → Explore → Undo so shared path state is restored before trying the next branch.',
    code: `def subsets(nums):
    res, path = [], []
    def dfs(i):
        if i == len(nums):
            res.append(path[:]); return
        dfs(i + 1)             # skip nums[i]
        path.append(nums[i])   # choose
        dfs(i + 1)             # explore
        path.pop()             # undo
    dfs(0)
    return res`,
  },
  'one-dimensional-dp': {
    time: 'O(n)',
    space: 'O(1) rolled / O(n) table',
    invariant: 'Define dp[i] precisely before writing the transition; compute from solved smaller indices.',
    code: `def house_robber(nums):
    prev2, prev1 = 0, 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1`,
  },
  'two-dimensional-dp': {
    time: 'O(m × n)',
    space: 'O(m × n) or O(min(m, n))',
    invariant: 'In LCS, matching characters extend the diagonal (dp[i-1][j-1] + 1); mismatches take max(up, left).',
    code: `def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
  },
}
