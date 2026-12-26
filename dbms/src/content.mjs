import { readCourse } from '../../packages/core/src/course-data.mjs'

export const dbmsGroups = readCourse(`
# Foundations & Architecture
## Why DBMS
? Which feature can prevent two checkouts from selling the last seat? | Transactional concurrency control with an enforced invariant | Storing each checkout in a separate CSV file | Increasing the disk buffer pool size | Concurrency control coordinates competing updates.
? Which schema describes disk structures? | Internal | External | User view | The internal level describes physical organization.
? Why can adding an index demonstrate physical data independence? | Queries can retain their logical interface | Queries must be rewritten with explicit B-tree hints | Adding an index alters foreign-key constraints | Storage access can change beneath the same schema.
### files-vs-dbms | File Systems vs DBMS
Two checkout processes read a text file saying one seat remains. A database can enforce the stock rule inside a transaction.
A database management system stores structured data and provides querying, integrity, concurrency control, and recovery facilities. A plain file stores bytes whose structure and coordination depend on application code.
Place the availability check and decrement in one suitable transaction or a conditional update, then check its result. The first checkout consumes the seat. The second can observe zero or be forced to retry.
A DBMS adds operational cost and does not infer every business invariant. Use constraints or atomic operations that encode the actual rule.
@ trace | Two checkouts compete for one seat | Event | Available Seats | Checkout A | Checkout B
Start | 1 | Ready | Ready
A reserves seat | 0 | Success | Waiting or retrying
B retries condition | 0 | Committed | No matching seat
### three-schema | Three-Schema Architecture & Data Independence
A billing query reads an invoice view before and after a storage migration. The logical result stays the same.
The external schema describes user views, the conceptual schema describes logical structure, and the internal schema describes storage and access methods.
Add an index to the internal schema and run the same query. Change the conceptual schema and keep an external view stable with a mapping when possible. The two examples distinguish physical from logical data independence.
Physical independence is usually easier to provide. Dropping a value the view requires cannot be hidden unless another source can supply it.
@ table | Three levels in a billing database | Level | Example | Consumer
External | Billing summary view | Billing application
Conceptual | Customer and invoice relations | Query and schema authors
Internal | Pages and an invoice date index | Storage engine

# Data Modeling & Relational Algebra
## ER Modeling
? What distinguishes an entity type from an attribute? | Entities have instances the model identifies | Attributes always represent a link table | They are synonyms | Attributes describe instances.
? How do relational schemas often represent many-to-many membership? | A junction relation containing both keys | A column with a comma-separated key list | Duplicating all parent rows | A junction relation stores each association.
? Why can an order line be a weak entity? | Its line number identifies it only within an order | A line can reference every order simultaneously | It cannot have any attributes | The owner's key participates in identification.
### entities-relationships | Entities, Attributes & Relationships
A library tracks books, copies, members, and loans. One title can have several independently borrowable copies.
An entity type represents distinguishable things. Attributes describe them. Relationships associate instances of entity types, and they can carry their own attributes.
Model Book for bibliographic data and Copy for barcoded objects. A Loan links a member to a copy and stores checkout and return dates. A title's metadata belongs on Book so it need not be repeated per loan.
Choose identity from the domain. If a physical copy changes condition, it remains the same copy, while a new barcode assignment may need its own business rule.
@ table | A library model with identifiable instances | Type | Identifying Attribute | Sample Relationship
Book | ISBN | One book has several copies
Copy | Barcode | One copy belongs to a book
Loan | Loan ID | One loan connects member and copy
### cardinality-er-mapping | Cardinality, Weak Entities & ER Mapping
An order has multiple lines, and line number 1 can exist in every order. Each line belongs to exactly one order.
Cardinality states how many instances can participate in a relationship. A weak entity can depend on a parent key plus a partial key for identification.
Use OrderId as the parent key, and use (OrderId, LineNo) to identify OrderLine. A foreign key ensures each line refers to an existing order. Many-to-many relations normally use a separate junction table.
Minimum participation and maximum cardinality differ. A unique constraint may enforce at most one child, while ensuring at least one child can need additional transaction-level design.
@ trace | Relational mapping for order 72 | Relation | Key | Example
Order | OrderId | 72
OrderLine | OrderId, LineNo | 72, 1
OrderLine | OrderId, LineNo | 72, 2

## Relational Model
? What makes a candidate key different from another superkey? | It is minimal | It can never be selected as primary | It can identify multiple rows | Removing any column destroys uniqueness.
? Which operation chooses rows? | Selection | Projection | Renaming | Selection tests a predicate per row.
? Why can a foreign key need an index on the referencing side? | Checking or locating dependent rows can otherwise require a scan | A foreign key always stores its parent row inline | All primary keys are nullable | An index can accelerate dependent-row searches.
### keys-constraints | Superkeys, Candidate Keys & Integrity
An employees relation has unique IDs and unique work emails. Either can identify a row if its uniqueness is enforced.
A superkey uniquely identifies a row. A candidate key is a minimal superkey. The primary key is the chosen candidate key, and a foreign key references an eligible unique key in another or the same relation.
Both EmployeeId and WorkEmail can be candidate keys when each is required and unique. Their combination is a superkey but contains an unnecessary attribute. DepartmentId can enforce a valid reference or be nullable if the design permits unassigned employees.
A primary key is a logical guarantee. A supporting index is a physical mechanism. Deletion behavior, NULL rules, and which columns are eligible targets depend on schema and DBMS.
@ table | Employee key candidates | Columns | Unique? | Role
EmployeeId | Yes | Candidate and chosen primary
WorkEmail | Yes | Alternate candidate
EmployeeId, WorkEmail | Yes | Non-minimal superkey
DepartmentId | No | Foreign key
### relational-algebra | Relational Algebra
Start with employees, keep Sales staff, show their names, and combine each row with a matching department.
Relational algebra operates on relations. Selection filters rows, projection chooses attributes, join combines related tuples, and union and difference use compatible relations.
Select employees with DeptId=10, join those rows on the department key, then project names. In set relational algebra, duplicate projected tuples collapse. SQL usually uses bag semantics unless duplicate removal is requested.
Binary set operations require compatible schemas. A join predicate matters because an unrestricted Cartesian product pairs every left row with every right row.
! Read the Operator Symbols | σ is selection by predicate, π is projection onto attributes, ⋈ is a join on a condition, ∪ is union, and − is set difference. For compatible relations SalesIds={2,4} and OrderOwnerIds={2,3,4}, union is {2,3,4}; OrderOwnerIds − SalesIds is {3}. The operand order matters for difference.
@ trace | Get the names of employees in department 10 | Event | Rows Available | Operation | Result
Scan Employees | Ada/10, Ben/20, Chi/10 | Start | 3 rows
Filter DeptId | Ada/10, Chi/10 | Selection | 2 rows
Match Department | Ada/Sales, Chi/Sales | Join | 2 rows
Keep Name | Ada, Chi | Projection | 1 column

# Schema Design & Normalization
## Dependencies
? What does StudentId → Name mean? | Equal StudentId implies equal Name in every legal relation | Every student has a different name | Name always determines StudentId | The determinant fixes the dependent value.
? What can duplicate department names cause during a rename? | An update anomaly | Guaranteed lossless decomposition | Automatic concurrency isolation | Repeated facts can become inconsistent.
? When is X a superkey using closure? | When X+ contains all attributes | When X+ is empty | When X is a foreign key | Its dependencies determine the full row.
### functional-dependencies | Functional Dependencies & Attribute Closure
An enrollment relation contains Student, Course, Grade, and Department. Student determines Department, and (Student, Course) determines Grade.
A functional dependency X → Y restricts legal rows so agreement on X implies agreement on Y. Closure X+ is what can be derived from X using applicable dependencies.
Start with Student and Course. Student gives Department. Student together with Course gives Grade. The closure now contains all four attributes, so (Student, Course) is a superkey.
A dependency should express a domain invariant, not an accidental pattern in a tiny sample. Check closure using all applicable dependencies until no attributes can be added.
@ trace | Closure of Student and Course | Event | Available Attributes | Dependency Applied
Initialize | Student, Course | None
Add department | Student, Course, Department | Student → Department
Add grade | Student, Course, Department, Grade | Student + Course → Grade
### modification-anomalies | Update, Insert & Delete Anomalies
Employee rows repeat the department phone number. Sales changes its number, and someone edits just one employee row.
A modification anomaly is an inconsistency or loss caused by storing several independent facts in the same repeated structure.
Store the department and its phone once, keyed by DepartmentId. Store employee identity and its department reference separately. Renaming Sales now changes one row, inserting a department needs no placeholder employee, and deleting the last employee keeps the department.
Decomposition should preserve reconstructability and intended constraints. Removing repetition without understanding keys can create other errors.
@ table | Department phone repeated on employee rows | Operation | Anomaly | Separated Design
Update Sales phone | Conflicting numbers | Update Department once
Insert empty Sales department | Requires fake employee | Insert Department row
Delete last employee | Loses department fact | Employee deletion leaves Department

## Normal Forms
? What motivates moving StudentName out of a relation keyed by Student and Course? | StudentName depends on just Student | Every composite key is invalid | StudentName depends on the entire key | A partial dependency violates 2NF for a non-prime attribute.
? What does BCNF require of a nontrivial dependency's determinant? | It is a superkey | It is a nullable column | It is a foreign key | Every such determinant must determine the relation.
? What does a lossless decomposition guarantee? | Joining the pieces reconstructs exactly the original legal rows | No query ever joins tables | Each original dependency is checked locally | Lossless join concerns reconstruction rather than dependency checks.
### first-second-normal-form | First & Second Normal Form
A spreadsheet holds one cell for several courses plus repeated student names. Model enrollments as individual rows.
In a conventional relational design, 1NF uses one value per attribute position with no repeating column groups. 2NF adds that each non-prime attribute is fully dependent on every candidate key.
Split the course list into enrollment rows keyed by Student and Course. If StudentName depends on Student alone, move it to Student. Keep Grade with the enrollment when it depends on the whole pair.
Second normal form adds no partial-key restriction when every candidate key has one attribute. Higher forms still matter for indirect dependencies.
@ trace | Restructure a student-course sheet | Stage | Relation Shape | Remaining Issue
Spreadsheet | Student, list of courses | Repeating group
1NF | Student, Course, StudentName, Grade | Name depends on only Student
2NF | Student(Student, Name), Enrollment(Student, Course, Grade) | Partial dependency removed
### third-normal-form-bcnf | Third Normal Form & BCNF
In Assignment(Student, Course, Instructor), suppose an instructor teaches exactly one course, and each student-course pair has one instructor.
For each nontrivial dependency X → A, 3NF allows a superkey determinant or a prime dependent attribute. BCNF requires the determinant to be a superkey in every such dependency.
The candidate keys are (Student, Course) and (Student, Instructor). Instructor → Course has a non-superkey determinant but a prime dependent attribute. This dependency can satisfy 3NF and still violate BCNF.
A BCNF decomposition can be lossless while failing to preserve all constraints locally. A well-chosen 3NF design may preserve dependencies for efficient enforcement.
@ table | Check Instructor → Course in Assignment | Test | Outcome | Reason
Instructor is a superkey | No | It does not identify a student
Course is prime | Yes | Part of Student + Course
3NF vs BCNF | 3NF passes this dependency | BCNF requires a superkey
### lossless-dependency-preservation | Lossless Join & Dependency Preservation
Split Employee(Emp, Dept, Office) into EmployeeDept(Emp, Dept) and DeptOffice(Dept, Office).
A lossless decomposition can reconstruct the relation exactly under its constraints. Dependency preservation lets the original dependencies be enforced through dependencies on the decomposed relations.
Dept → Office means the shared Dept attribute determines DeptOffice, making this binary split lossless. Emp → Dept and Dept → Office can each be enforced in one of the resulting tables.
Check both properties separately. A decomposition can reconstruct valid data while needing a join or another enforcement mechanism to check an original dependency.
@ table | A decomposition under Emp → Dept and Dept → Office | Property | Evidence
Lossless | Shared Dept determines DeptOffice
Dependency preserving | Emp → Dept lives in EmployeeDept
Dependency preserving | Dept → Office lives in DeptOffice

# Storage, Indexing & Query Processing
## Storage Internals
? What usually stays stable when a tuple moves inside a slotted page? | Its slot number | Its exact byte offset | Every unused byte | The slot can point to a new offset.
? Why must a buffer manager pin a frame during use? | To prevent eviction while the page is being used | To make every update durable | To allocate a new SQL schema | A pin protects frame residency.
? What must dirty pages obey in a write-ahead system? | Required log records are durable before the page write | Every dirty page is evicted immediately | Their slot numbers become keys | WAL must precede flushing the corresponding changes.
### slotted-pages-heap | Slotted Pages & Heap Files
Two variable-length tuples share a page. One grows, so the storage engine moves its bytes within that page.
A slotted page stores row offsets in a directory and row bytes elsewhere in the page. A heap file organizes records without a required logical sort order.
A record identifier can contain a page and slot number. Moving the bytes from offset 800 to 670 requires editing the slot entry. References to that same page and slot still resolve inside the example.
Cross-page moves and deleted-slot reuse depend on the engine. Avoid treating a numeric physical row identifier as a stable application key.
@ trace | Move a variable-length row inside page 17 | Event | Slot 2 | Row Bytes | Record ID
Before move | Offset 800 | At 800 | (17, 2)
Compact page | Points to 670 after update | At 670 | (17, 2)
Reader resolves slot | Offset 670 | Row retrieved | (17, 2)
### buffer-pool | Buffer Pool, Pinning & Replacement
A scan needs page 12 while a query is using page 9. The engine has only two buffer frames.
A buffer pool caches disk pages in memory. Pin counts prevent evicting a page while callers use it. A replacement policy chooses among evictable frames.
If page 9 is pinned and page 3 is unpinned, page 3 is the eviction candidate. Dirty data may require a flush, subject to logging policy, before the frame is reused.
A pin is about residency. Latches protect in-memory access and transaction locks protect logical concurrency. LRU variants can also account for scans and hot pages.
@ trace | Read page 12 when both frames are occupied | Event | Frame A | Frame B | Outcome
Before request | Page 9, pinned | Page 3, unpinned | No empty frame
Choose victim | Page 9 retained | Page 3 selected | Flush if required
Load requested page | Page 9 retained | Page 12, pinned | Read can proceed

## Indexing
? Where are B+ tree range-scan records normally accessed? | The ordered leaves | Every internal node only | A random file outside the index | Leaves hold entries and are commonly linked.
? What happens when a B+ leaf fills? | It can split and add a separator to its parent | It becomes a SQL transaction | It discards its largest key | The split preserves search ordering.
? Why can an extendible hash bucket split without doubling its directory? | Its local depth may be smaller than global depth | Its rows have no keys | Directory size always remains constant | Existing directory bits can distinguish resulting buckets.
### btree-bplus | B-Trees, B+ Trees & Range Scans
Insert 25 into a full leaf containing 10, 20, and 30. The new leaf split must remain searchable from the parent.
B-trees and B+ trees keep ordered keys in balanced page-based nodes. A B+ tree puts data entries at leaves and uses internal separators to guide lookups.
With room for three entries per leaf, insert 25 and split into [10, 20] and [25, 30]. Copy separator 25 upward in a common B+ convention. A range scan starting at 20 advances from one leaf to the next until keys exceed the bound.
Separator and occupancy details vary by implementation. Index order supports range scans, while lookup can still require a base-table read if the index does not cover the selected columns.
! What Lives in an Internal Node? | A conventional B-tree can return a record or record pointer from an internal node when its search key matches there. In a B+ tree, internal keys guide the search, and data entries appear at the leaves. With the example separator 25, a search for 25 descends to the right leaf. A scan of keys from 20 through 30 follows the leaf sequence 20, 25, 30.
@ trace | Insert 25 with maximum 3 entries per leaf | Event | Parent | Left Leaf | Right Leaf
Before insert | Leaf is root | 10, 20, 30 | —
Leaf overflows | Split required | 10, 20 | 25, 30
Separator installed | 25 | 10, 20 | 25, 30
### extendible-hashing | Static & Extendible Hashing
Several keys map to one full bucket. Static hashing can add overflow storage. Extendible hashing can split the affected bucket.
A hash index maps keys to buckets for equality lookup. Extendible hashing uses a directory whose global depth selects hash bits and bucket-local depth records the distinguishing bits.
With directory depth 1, two suffixes select two buckets. If a full bucket with local depth 1 splits, double the directory to depth 2, then redistribute its entries using one more bit. Other buckets may still be shared by multiple directory entries.
Hash distribution affects capacity and overflow. Hash indexes do not intrinsically provide ordered range scans, and a hot group of colliding keys can remain expensive.
@ trace | Split an even-suffix bucket | Event | Global Depth | Suffixes | Bucket Layout
Before overflow | 1 | 0, 1 | Bucket even, bucket odd
Double directory | 2 | 00, 01, 10, 11 | Odd entries still share
Split even bucket | 2 | 00 vs 10 | Separate even buckets

## Query Execution
? What does the optimizer compare? | Candidate execution plans and estimated costs | User passwords | File extensions | Alternative plans can have very different work.
? Which join builds an equality lookup structure on one input? | Hash join | Plain nested loop | Merge join | Hash join builds a table and probes it.
? Why might an index nested-loop join be good for a tiny outer input? | It can do a few indexed probes instead of scanning or hashing all of the inner input | It always performs a cross join | It guarantees one output row in total | A small outer and selective index can bound inner work.
### query-lifecycle | Parse, Optimize & Execute
A query asks for customers with an order over 100. The engine can start from customers or use an order amount index first.
Parsing turns text into a program structure. Binding resolves names and types. Optimization chooses a plan, and execution implements that plan against data.
The optimizer estimates selectivity and available access paths, perhaps filters orders first, then joins matching customers. Operators consume or produce rows as the selected plan runs.
An estimated plan can be poor when data is skewed or statistics are stale. Observe actual row counts and execution metrics when diagnosing a plan.
@ trace | Journey of one customer-order query | Event | Representation | Example Decision
Parse and bind | Validated query tree | Resolve orders.amount
Optimize | Physical plan | Choose selective order index
Execute | Running operators | Fetch matching orders and customers
### join-algorithms | Nested Loop, Hash & Sort-Merge Joins
Customers [1,2,3] join orders for customer IDs [2,2,3]. The result contains three matching pairs.
A join algorithm implements tuple matching. Nested loop probes one input for each outer row, hash join builds an equality lookup, and merge join walks ordered inputs.
A hash join can build a map from customer ID to a row and probe all three orders. A merge join advances sorted keys and emits every matching combination for duplicates. A nested loop may use an inner index to accelerate lookups.
Choose based on join predicate, input order, indexes, memory, and cardinality. A hash table that exceeds memory can require partitioning or spilling.
@ table | Match customers to orders on CustomerId | Method | Main Work | Helpful Condition
Nested loop | One probe per outer row | Small outer and indexed inner
Hash join | Build then probe hash buckets | Equality and adequate memory
Sort-merge | Walk ordered inputs | Inputs already ordered

# Transactions & Concurrency Control
## Transactions
? What does atomicity promise? | A transaction's actions take effect together or are rolled back | Every concurrent operation is immediately visible | Queries always return one row | Atomicity covers all-or-nothing effects.
? When is a schedule serial? | One transaction completes before the next starts | Reads never occur | Row locks are always absent | Serial schedules do not interleave transactions.
? Why can an application still violate a business rule in an ACID database? | The transaction may omit the invariant or assume stronger isolation than configured | ACID prevents application checks from running | The DB stores only volatile data | The program and schema must encode the rule.
### acid | ACID Properties
Transfer 30 from A with 100 to B with 50. A crash after the debit must leave an outcome recovery can make consistent with transaction semantics.
ACID describes atomicity, consistency, isolation, and durability. A transaction groups operations and enforces the database's guarantees at the configured isolation and durability levels.
The debit and credit occur in one transaction. Rollback keeps 100 and 50 if the transfer aborts. A committed successful transfer yields 70 and 80, and durable commit is designed to preserve that outcome across the supported failure model.
Consistency here means preserving enforced invariants. Protect a nonnegative balance with appropriate constraints or a conditional update, and choose isolation for the concurrent invariant.
@ trace | Transfer 30 between balances A and B | Event | A | B | Transaction
Start | 100 | 50 | Active
Debit | 70 | 50 | In progress
Credit | 70 | 80 | In progress
Durable commit | 70 | 80 | Committed
### transaction-schedules | Transaction States & Schedules
T1 updates a row while T2 reads another row. Their operations can be interleaved without either transaction finishing first.
A schedule orders operations while preserving each transaction's internal order. A transaction can be active, committed, or aborted, with intermediate states specific to the implementation.
T1 reads A, T2 reads B, T1 writes A then commits, and T2 writes B then commits. The schedule is interleaved. If they use disjoint data and no interacting constraints, it can be equivalent to a serial order.
An interleaving alone does not prove an anomaly. Inspect shared reads and writes, commit order, and the guarantees provided by the actual isolation level.
! From Active to Committed or Aborted | The final application statement can finish while durable commit is still pending. If the commit record becomes durable under the engine’s settings, recovery can preserve the transaction. If a required check or logging step fails before commit, the database can abort the transaction and roll back its effects.
@ trace | Two transactions with disjoint updates | Event | T1 | T2 | Visible Outcome
Both begin | Active | Active | Original data
T1 writes A | Uncommitted | Reading B | A change pending
T1 commits | Committed | Writing B | A committed
T2 commits | Committed | Committed | A and B committed

## Concurrency
? What orders conflicting operations in a precedence graph? | Edges between transactions accessing the same item with at least one write | Edges between all SQL statements regardless of item | Lexical table order | Conflict order gives the required precedence.
? What lock behavior defines two-phase locking? | A transaction stops acquiring new locks after it releases a lock | It holds exactly two locks | It never reads before writing | The growing phase precedes the shrinking phase.
? Can snapshot isolation permit write skew? | Yes, transactions can update disjoint rows based on overlapping reads | No, snapshots always serialize all invariants | Only if every row has the same primary key | A shared predicate can be violated by disjoint writes.
### conflict-serializability | Conflict Serializability & Precedence Graphs
T1 writes A before T2 reads A. Later T2 writes B before T1 reads B. Each transaction needs to be first according to a different item.
Conflict serializability asks whether a schedule can be transformed into a serial order by swapping nonconflicting operations. A precedence graph has an edge for each ordering enforced by a conflict.
The A operations add T1 → T2 and the B operations add T2 → T1. The cycle prevents any serial order from preserving all those conflict directions. With an acyclic graph, a topological order provides an equivalent serial order.
This test uses read and write conflicts on modeled items. Predicate reads require the model to account for the effects of inserts and deletes where appropriate.
@ trace | Build precedence edges from two conflicts | Event | Item | Added Edge | Graph
T1 writes A before T2 reads A | A | T1 → T2 | Acyclic
T2 writes B before T1 reads B | B | T2 → T1 | Cycle
Analyze schedule | Both | None | Not conflict-serializable
### two-phase-locking | Two-Phase Locking & Deadlocks
T1 locks A and T2 locks B. Each asks for the other's row. A locking protocol can preserve serializability while still facing a deadlock.
Two-phase locking separates lock acquisition from release. Strict 2PL retains write locks until commit or abort, preventing other transactions from observing uncommitted writes through conflicting access.
The lock manager records T1 waiting for T2 and T2 waiting for T1. A detector can choose a victim, roll it back, and wake the other transaction. The aborted transaction may retry.
Locking rules and victim selection depend on the DBMS. Acquiring resources in a consistent order can avoid this particular cycle; applications still need to handle transaction aborts.
@ trace | Two transactions contend for locks A and B | Event | T1 | T2 | Wait Graph
First locks granted | Holds A | Holds B | None
T1 asks for B | Waiting | Holds B | T1 → T2
T2 asks for A | Waiting | Waiting | Cycle
T2 is rolled back | Acquires B | Aborted | Cycle cleared
### isolation-mvcc | Isolation Levels & MVCC
A report scans sales twice while another transaction inserts a sale. The observed rows depend on the isolation and snapshot rules.
Isolation controls which concurrent effects a transaction can observe. MVCC keeps row versions so a reader can see the version appropriate to its snapshot.
A dirty read sees an uncommitted write. A non-repeatable read sees a changed existing row on re-read. A phantom changes the rows selected by a predicate. With one transaction-wide snapshot, the second report query can keep seeing the original versions.
Isolation names describe guarantees with DBMS-specific behavior. Snapshot isolation can permit write skew, so an invariant spanning several rows can require serializable transactions or a conflicting update.
! Isolation Levels and Observable Results | Read Uncommitted can allow dirty reads in engines that implement that behavior. Read Committed protects against dirty reads but two statements can see different committed states. Repeatable Read protects against changes to previously read rows, with phantom behavior depending on the engine. Serializable requires an outcome consistent with some serial order, and a conflicting transaction may have to retry.
! A Real Snapshot Example | In PostgreSQL Read Committed, a second SELECT can see a row committed after the first SELECT began. In PostgreSQL Repeatable Read, the transaction keeps its earlier snapshot, preventing that phantom in this example. Snapshot isolation can still allow two transactions to update different rows based on an overlapping predicate.
@ table | Typical behaviors to inspect under concurrent changes | Observation | Example | Cause
Dirty read | See price 9 then writer aborts | Uncommitted version visible
Non-repeatable read | Same row changes 10 → 9 | Later committed version visible
Phantom | Predicate gains a new sale | Insert enters result set
Stable snapshot | Both scans see the original rows | Snapshot reused

# Crash Recovery
## Logging & Recovery
? Which policy permits an uncommitted page to reach disk? | Steal | Force | No-steal | Steal requires an undo strategy for uncommitted effects.
? Which WAL timing must hold before a dirty page is written? | Its relevant log is durable | Every later log is deleted | The page is already checkpointed twice | The log must lead the data write.
? Why might ARIES redo an update from a loser transaction? | Redo repeats history before undo removes loser effects | It treats every loser as committed | It only redoes pages that never changed | Repeating history reconstructs the crash state first.
### steal-no-force-wal | Steal, No-Force & Write-Ahead Logging
A database commits a transaction while its changed page remains only in memory. On crash, the durable log can supply the missing update.
Steal allows writing pages with uncommitted updates. No-force allows commit without forcing all modified pages to storage. WAL orders durable log records before dependent page writes and commit acknowledgment.
No-force systems may need redo because committed changes can be absent from disk. Steal can need undo because uncommitted changes can already be on disk. The log carries the information needed for recovery.
Flush ordering and the supported storage failure model determine durability. A process crash differs from losing the device holding both data and log.
@ trace | Commit a no-force update of page 7 | Event | Log | Page 7 on Disk | Recovery
Update page in buffer | Update pending | Old | No durable commit
Flush update and commit log | Durable commit | Old | Redo required after crash
Flush page later | Durable | New | Redo can recognize page state
### checkpoints-aries | Checkpoints & ARIES Recovery
A crash leaves T1 committed and T2 uncommitted. Their changed pages may already be on disk or only in memory.
ARIES uses analysis to reconstruct recovery state, redo to repeat relevant history, and undo to roll back loser transactions. Checkpoint information reduces how much log analysis must scan.
Analysis reconstructs active transactions and dirty-page information. Redo starts at a safe recovery point and skips already applied updates when appropriate using page LSNs. Undo walks loser updates backward and logs compensation records so another recovery can continue safely.
A checkpoint does not necessarily flush all dirty pages or discard earlier log records. Retention depends on pending recovery, active work, replication, and system policy.
@ trace | Recover with T1 committed and T2 active at crash | Event | T1 | T2 | Action
Analysis | Winner | Loser | Rebuild transaction and dirty-page state
Redo | Repeat if needed | Repeat if needed | Restore logged history
Undo | Keep effects | Roll back effects | Record compensation
`)
