import { readCourse } from '../../packages/core/src/course-data.mjs'

export const dbmsGroups = readCourse(`
# Foundations & Architecture
## Why DBMS
? Which feature can prevent two checkouts from selling the last seat? | Transactional concurrency control with an enforced invariant | Storing each checkout in a separate CSV file | Increasing the disk buffer pool size | Concurrency control coordinates competing updates.
? Which schema describes disk structures? | Internal | External | User view | The internal level describes physical organization.
? Why can adding an index demonstrate physical data independence? | Queries can retain their logical interface | Queries must be rewritten with explicit B-tree hints | Adding an index alters foreign-key constraints | Storage access can change beneath the same schema.
### files-vs-dbms | File Systems vs DBMS
Picture two ticket-counter clerks looking at the same sticky note on the wall that says "1 seat left." Both clerks tell their customer "You got it!" at the exact same moment, cross out the 1, and sell the same seat twice. Plain files behave like that sticky note: they happily let two programs read the same old number and overwrite each other unless you build your own locking and crash-safety rules from scratch.
A database management system (DBMS) is software that stores structured data and manages it for you, handling queries, data rules (integrity), safe simultaneous access (concurrency control), and crash recovery. A plain file is just a bag of bytes on disk, so keeping its structure valid and coordinating multiple readers and writers falls entirely on your application code.
In the trace below, we start with 1 available seat and two checkouts, A and B, both ready to buy it. By wrapping the check-and-subtract step inside a single transaction (or one atomic conditional update), Checkout A claims the seat first, dropping Available Seats from 1 to 0 while Checkout B waits or retries. Once A commits, B retries its condition, sees 0 seats remaining, and cleanly reports no matching seat instead of overselling.
A DBMS comes with real setup and operational overhead, and it cannot guess business rules you never tell it. Simply "using a database" will not stop double-booking on its own, you still have to declare constraints or write atomic updates that actually enforce the rule.
@ trace | Two checkouts compete for one seat | Event | Available Seats | Checkout A | Checkout B
Start | 1 | Ready | Ready
A reserves seat | 0 | Success | Waiting or retrying
B retries condition | 0 | Committed | No matching seat
### three-schema | Three-Schema Architecture & Data Independence
Imagine running a billing office where customers always receive the same neat monthly summary sheet, even when you move the filing cabinets into a bigger room or add color-coded tabs to find folders faster. Your billing staff should not have to relearn their job just because you reorganized the back room.
Three-schema architecture separates a database into three layers so changes at one layer do not break the layers above it. The external schema defines tailored user views, the conceptual schema defines the overall logical structure (tables and relationships), and the internal schema defines how bytes are actually stored and indexed on disk. Data independence means you can tweak a lower layer without rewriting queries above it.
In the table below, the billing application sits at the external level reading a billing summary view, while query and schema authors work at the conceptual level on customer and invoice tables. Behind the scenes, the storage engine owns the internal level, disk pages and an invoice date index. Adding that date index changes the internal level while keeping the billing query untouched (physical data independence), whereas altering a conceptual table while keeping the external view working through a mapping is logical data independence.
Physical data independence is usually straightforward, but logical data independence has hard limits. If you drop a column that an external view needs, no clever mapping can magically hide the loss unless another column or table can supply that same value.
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
Think about how a neighborhood library tracks its shelves. One popular novel might have ten battered paperbacks on the shelf (each with its own barcode) so the library needs to distinguish the book itself from the individual copy you actually check out and carry home in your bag.
An entity type represents a category of distinct, trackable things (like books or members). Attributes are the facts describing each thing (like a title or a barcode). A relationship connects instances of entity types together, and it can hold its own facts about that connection, such as when a book was borrowed and when it came back.
In the table below, Book uses ISBN as its identifying attribute so the title and author are recorded once, and one book connects to several physical copies. Copy uses Barcode to identify each borrowable item that belongs to a single book. Loan uses Loan ID to connect one member to one specific copy, keeping checkout and return dates on the loan itself instead of duplicating book details every time someone borrows it.
Identity depends on what your real-world domain treats as "the same thing." If a physical copy gets a coffee stain or a new jacket, it is still the same copy with the same barcode, whereas re-barcoding a book may count as a brand-new item under library rules.
@ table | A library model with identifiable instances | Type | Identifying Attribute | Sample Relationship
Book | ISBN | One book has several copies
Copy | Barcode | One copy belongs to a book
Loan | Loan ID | One loan connects member and copy
### cardinality-er-mapping | Cardinality, Weak Entities & ER Mapping
Look at a pile of paper receipts from a cafe. Almost every receipt has a "line 1," a "line 2," and a "line 3." Saying "line 1" by itself means nothing, you only know which coffee you are talking about once you pair the line number with the receipt number printed at the top.
Cardinality specifies how many instances of one entity can connect to an instance of another (one-to-one, one-to-many, or many-to-many). A weak entity cannot be uniquely identified by its own attributes alone; it combines its owner's key with a local partial key (like a line number) to form a complete identity. When converting to tables, a many-to-many relationship typically becomes its own junction table holding both foreign keys.
In the trace below, the Order table identifies receipt 72 using OrderId alone. Because each line number repeats across orders, OrderLine pairs the parent key OrderId with the partial key LineNo, producing distinct keys (72, 1) and (72, 2). A foreign key back to Order guarantees no orphan line can exist without a real parent order.
Do not confuse minimum participation ("must have at least one") with maximum cardinality ("can have at most one"). A unique constraint easily enforces "at most one child," whereas guaranteeing "every order has at least one line" usually takes application or transaction-level checks (like deferred constraints).
@ trace | Relational mapping for order 72 | Relation | Key | Example
Order | OrderId | 72
OrderLine | OrderId, LineNo | 72, 1
OrderLine | OrderId, LineNo | 72, 2

## Relational Model
? What makes a candidate key different from another superkey? | It is minimal | It can never be selected as primary | It can identify multiple rows | Removing any column destroys uniqueness.
? Which operation chooses rows? | Selection | Projection | Renaming | Selection tests a predicate per row.
? Why can a foreign key need an index on the referencing side? | Checking or locating dependent rows can otherwise require a scan | A foreign key always stores its parent row inline | All primary keys are nullable | An index can accelerate dependent-row searches.
### keys-constraints | Superkeys, Candidate Keys & Integrity
Think of your office badge and your work email address. Either one alone points to exactly one employee in the building. Putting both on the front desk's lookup card still uniquely identifies you, too, it is just more information than anyone actually needs.
A superkey is any column or set of columns that uniquely identifies a row. A candidate key is a minimal superkey, meaning if you drop any column from it, uniqueness breaks. The primary key is the single candidate key you choose as the table's main identifier, while a foreign key is a column pointing to an eligible unique key in another (or the same) table to enforce valid links.
In the table below, EmployeeId and WorkEmail are both unique on their own, so each is a candidate key; the design picks EmployeeId as the primary key and leaves WorkEmail as an alternate candidate key. Pairing (EmployeeId, WorkEmail) is still unique, so it counts as a superkey, just a non-minimal one with an extra column. DepartmentId is not unique (many employees share a department), so its role is a foreign key referencing the department table.
A primary key is a logical promise of uniqueness, whereas the index that speeds it up is a physical storage helper. Always check your DBMS's exact rules for what happens on parent deletion, how NULLs behave in unique columns, and whether a foreign key must reference a primary key or any unique key.
@ table | Employee key candidates | Columns | Unique? | Role
EmployeeId | Yes | Candidate and chosen primary
WorkEmail | Yes | Alternate candidate
EmployeeId, WorkEmail | Yes | Non-minimal superkey
DepartmentId | No | Foreign key
### relational-algebra | Relational Algebra
Picture shuffling through a stack of staff index cards on a desk. First you pull out only the cards for Sales, then you paperclip each card to its department sheet to grab the department name, and finally you copy just the employee names onto a clean notepad.
Relational algebra is a set of building-block operations that take tables (relations) in and produce new tables out. Selection picks which rows to keep using a condition, projection picks which columns to keep, join glues related rows from two tables together on a matching condition, and union or difference combine tables that share the same column shape.
In the trace below, we start by scanning three employee rows: Ada/10, Ben/20, and Chi/10. Selection keeps only DeptId = 10, leaving 2 rows (Ada/10 and Chi/10). Joining with Department on the department key matches each row to its name, yielding Ada/Sales and Chi/Sales. Finally, projection keeps just the Name column, returning 1 column with Ada and Chi. In pure relational algebra, duplicate rows collapse automatically; in SQL, duplicates usually stay unless you ask for DISTINCT.
Set operations like union and difference fail if the two tables do not have compatible columns in the same order. Even more important, never forget the join condition, joining two tables without one produces a Cartesian product that pairs every row on the left with every row on the right.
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
Think of a school roster sheet where knowing a student's ID always tells you their department, and knowing both the student ID and the course tells you the exact grade they earned. You can chase those rules forward like dominoes to see everything a starting set of facts unlocks.
A functional dependency X → Y means that in every valid table state, two rows with the same X value must also have the same Y value. The attribute closure X+ is the complete set of columns you can deduce starting from X by repeatedly applying every known dependency until nothing new turns up. If X+ ends up containing every column in the table, X is a superkey.
In the trace below, we want the closure of Student and Course. Step 1 initializes Available Attributes to {Student, Course} with no dependency applied yet. Step 2 fires Student → Department, expanding the set to {Student, Course, Department}. Step 3 fires Student + Course → Grade, unlocking all four columns ({Student, Course, Department, Grade}) which proves (Student, Course) is a superkey.
A functional dependency is a real-world rule that must hold forever, not a coincidence you spotted in five sample rows. When computing closure by hand in an interview, keep looping through every rule until a full pass adds zero new attributes so you never miss a chained deduction.
@ trace | Closure of Student and Course | Event | Available Attributes | Dependency Applied
Initialize | Student, Course | None
Add department | Student, Course, Department | Student → Department
Add grade | Student, Course, Department, Grade | Student + Course → Grade
### modification-anomalies | Update, Insert & Delete Anomalies
Suppose you type the Sales department's phone number next to every single salesperson on a giant spreadsheet. The day Sales changes its number, you fix Alice's row and forget Bob's, now the same department somehow has two conflicting phone numbers.
A modification anomaly is a bug or lost fact caused by stuffing two independent topics into the same table. It shows up in three classic ways: an update anomaly leaves copies out of sync, an insertion anomaly stops you from recording one fact without inventing a fake value for the other, and a deletion anomaly accidentally wipes out a fact you still wanted when you delete the last row referencing it.
In the table below, repeating the department phone on employee rows triggers all three problems. Updating the Sales phone creates conflicting numbers across rows, inserting a brand-new empty Sales department forces you to invent a fake placeholder employee, and deleting the last employee erases the Sales department entirely. Separating Department (keyed by DepartmentId) from Employee fixes all three: you update the phone once, add an empty department cleanly, and delete employees without touching the department row.
Do not split tables blindly just to eliminate repetition. Any split must preserve the ability to reconstruct the original data accurately and keep the constraints you care about easy to enforce.
@ table | Department phone repeated on employee rows | Operation | Anomaly | Separated Design
Update Sales phone | Conflicting numbers | Update Department once
Insert empty Sales department | Requires fake employee | Insert Department row
Delete last employee | Loses department fact | Employee deletion leaves Department

## Normal Forms
? What motivates moving StudentName out of a relation keyed by Student and Course? | StudentName depends on just Student | Every composite key is invalid | StudentName depends on the entire key | A partial dependency violates 2NF for a non-prime attribute.
? What does BCNF require of a nontrivial dependency's determinant? | It is a superkey | It is a nullable column | It is a foreign key | Every such determinant must determine the relation.
? What does a lossless decomposition guarantee? | Joining the pieces reconstructs exactly the original legal rows | No query ever joins tables | Each original dependency is checked locally | Lossless join concerns reconstruction rather than dependency checks.
### first-second-normal-form | First & Second Normal Form
Imagine a messy school signup spreadsheet where one cell holds "Math, Physics, History" jammed together and the student's name is copy-pasted on every line. Searching for who takes Physics is painful, and fixing a misspelled name means hunting down every duplicate row.
Normal forms are step-by-step cleanup rules for table design. First Normal Form (1NF) requires one single value per cell with no repeating groups or comma-separated lists. Second Normal Form (2NF) builds on 1NF by requiring every non-prime attribute (a column that is not part of any candidate key) to depend on the entire candidate key, not just one piece of a multi-column key.
In the trace below, the original spreadsheet holds a repeating list of courses in one cell. Moving to 1NF breaks that list into one row per (Student, Course) pair, keeping StudentName and Grade on each row, but StudentName only depends on Student, not Course (a partial dependency). Moving to 2NF splits StudentName into Student(Student, Name) while keeping Grade in Enrollment(Student, Course, Grade), where it genuinely depends on both Student and Course.
Watch for this classic interview trap: if every candidate key in a table is just a single column, the table automatically satisfies 2NF because there is no multi-column key to depend on partially. Even then, indirect ("transitive") dependencies can still lurk, which is why higher normal forms exist.
@ trace | Restructure a student-course sheet | Stage | Relation Shape | Remaining Issue
Spreadsheet | Student, list of courses | Repeating group
1NF | Student, Course, StudentName, Grade | Name depends on only Student
2NF | Student(Student, Name), Enrollment(Student, Course, Grade) | Partial dependency removed
### third-normal-form-bcnf | Third Normal Form & BCNF
Picture a university course-assignment sheet listing Student, Course, and Instructor. Each instructor teaches only one course, and for any student taking a course there is one assigned instructor, so knowing the instructor tells you the course, even though it does not tell you which student is sitting in the seat.
Third Normal Form (3NF) and Boyce-Codd Normal Form (BCNF) both examine every nontrivial dependency X → A (a rule where A is not already contained inside X). BCNF is stricter: X must always be a superkey. 3NF allows one exception, if X is not a superkey, the rule is still allowed as long as A is a prime attribute (meaning A belongs to at least one candidate key).
In the table below, we test Instructor → Course inside Assignment(Student, Course, Instructor). Its candidate keys are (Student, Course) and (Student, Instructor). Instructor alone is not a superkey because it cannot identify a student, so BCNF fails this dependency. However, Course is a prime attribute because it is part of (Student, Course), so 3NF passes this dependency even though BCNF rejects it.
Stricter is not always free: decomposing into BCNF always guarantees a lossless split, but it can sometimes break dependency preservation, forcing a join just to check a rule. That is why practical schemas occasionally settle for 3NF when keeping every constraint checkable inside a single table matters more.
@ table | Check Instructor → Course in Assignment | Test | Outcome | Reason
Instructor is a superkey | No | It does not identify a student
Course is prime | Yes | Part of Student + Course
3NF vs BCNF | 3NF passes this dependency | BCNF requires a superkey
### lossless-dependency-preservation | Lossless Join & Dependency Preservation
Think of tearing an index card into two halves so you can store each half in a neater binder. Before you rip it, you want two promises: you can tape the halves back together to recreate the exact original card without inventing fake pairings, and you can still check every rule on each half independently.
A lossless decomposition guarantees that joining the split tables back together reproduces the exact original rows, no extra bogus rows and no missing data. Dependency preservation means every original functional dependency can still be checked inside one of the smaller tables without needing to join tables together on every insert or update.
In the table below, we split Employee(Emp, Dept, Office) into EmployeeDept(Emp, Dept) and DeptOffice(Dept, Office) under the rules Emp → Dept and Dept → Office. For a two-table split, checking lossless join is quick: the shared column Dept uniquely determines the whole right table DeptOffice (since Dept → Office), so joining on Dept recreates the exact original rows. It is also dependency-preserving because Emp → Dept stays completely inside EmployeeDept and Dept → Office stays completely inside DeptOffice.
Always verify both properties separately, they do not come bundled together. A split can be 100% lossless when you join it back together, yet still scatter a rule's columns across two tables so that enforcing it requires a slow cross-table check or trigger.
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
Imagine a notebook page with a tiny numbered directory at the top that points to where each note is written from the bottom upward. If you erase a short note and rewrite a longer version in a cleaner spot on the same page, you only update the pointer in the numbered directory, anyone holding "page 17, entry 2" still lands on your exact note.
A slotted page splits a fixed-size disk page into a slot directory (holding each row's byte offset and length) and the row bytes themselves, which grow inward from the opposite end. A heap file is simply a collection of these pages storing rows with no guaranteed logical sort order. Because external pointers reference a record ID made of (page, slot), rows can slide around inside the page to reclaim space without breaking references.
In the trace below, page 17 initially keeps row 2 at byte offset 800, and Slot 2 points to Offset 800, giving record ID (17, 2). When the page compacts itself, the row bytes shift to offset 670 and Slot 2 updates to point to 670. When a reader later looks up (17, 2), it reads Slot 2, jumps to offset 670, and retrieves the exact row without caring that the bytes moved.
This slot trick only keeps references stable inside the same page; moving an oversized row to a different page or reusing a deleted slot number requires engine-specific forwarding pointers or care. Never expose a physical record ID to your application as a permanent business key.
@ trace | Move a variable-length row inside page 17 | Event | Slot 2 | Row Bytes | Record ID
Before move | Offset 800 | At 800 | (17, 2)
Compact page | Points to 670 after update | At 670 | (17, 2)
Reader resolves slot | Offset 670 | Row retrieved | (17, 2)
### buffer-pool | Buffer Pool, Pinning & Replacement
Picture a tiny workbench that can only hold two heavy reference binders at once. You are actively reading binder 9, binder 3 is sitting off to the side untouched, and suddenly a coworker asks for binder 12. You have to put binder 3 back on the shelf to make room, never yank binder 9 out from under your own elbows.
A buffer pool is a reserved region of RAM that caches disk pages in fixed-size slots called frames so the database avoids slow disk reads. A pin count tracks how many active operations are using a frame; any frame with a pin count above zero cannot be evicted. When the pool is full, a replacement policy (like LRU or Clock) picks an unpinned victim frame to reuse, flushing it to disk first if it is dirty (modified).
In the trace below, the pool has only two frames: Frame A holds Page 9 (pinned), and Frame B holds Page 3 (unpinned). When a scan requests Page 12, there is no empty frame, so the buffer manager skips pinned Page 9 and picks unpinned Page 3 as the victim. If Page 3 is dirty, it gets flushed to disk first, and then Page 12 loads into Frame B and is pinned so the read can proceed safely.
Keep three distinct guards straight for interviews: a pin protects memory residency (don't evict this page yet), a latch is a brief low-level mutex protecting in-memory page bytes during a read or write, and a lock is a longer-lived logical guard protecting a row or table for a transaction. Also remember that a giant sequential scan can flush hot pages if the replacement policy is naive LRU.
@ trace | Read page 12 when both frames are occupied | Event | Frame A | Frame B | Outcome
Before request | Page 9, pinned | Page 3, unpinned | No empty frame
Choose victim | Page 9 retained | Page 3 selected | Flush if required
Load requested page | Page 9 retained | Page 12, pinned | Read can proceed

## Indexing
? Where are B+ tree range-scan records normally accessed? | The ordered leaves | Every internal node only | A random file outside the index | Leaves hold entries and are commonly linked.
? What happens when a B+ leaf fills? | It can split and add a separator to its parent | It becomes a SQL transaction | It discards its largest key | The split preserves search ordering.
? Why can an extendible hash bucket split without doubling its directory? | Its local depth may be smaller than global depth | Its rows have no keys | Directory size always remains constant | Existing directory bits can distinguish resulting buckets.
### btree-bplus | B-Trees, B+ Trees & Range Scans
Think of a library card catalog drawer with room for only three cards. When a fourth card arrives in alphabetical order, you split the cards evenly into two drawers and tape a divider label on the front saying where the second drawer starts. Better yet, you link each drawer sideways to the next so someone reading "M through Z" just slides straight across the bottom row.
B-trees and B+ trees keep keys sorted inside balanced, page-sized nodes so lookups stay fast even on millions of rows. A B+ tree puts all actual data entries (or row pointers) down in the bottom leaf pages, links leaves together for fast range scans, and keeps internal nodes tiny by storing only routing keys called B+ tree separators that direct searches left or right.
In the trace below, our leaf holds at most 3 entries and currently contains [10, 20, 30] as the root. Inserting 25 causes the leaf to overflow, so it splits into a Left Leaf [10, 20] and a Right Leaf [25, 30]. A common B+ tree convention copies the first key of the new right leaf (25) up into the parent as the separator. Now lookups for keys below 25 go left, keys 25 and above go right, and a range scan starting at 20 walks right across linked leaves without climbing back up the tree.
Exact split thresholds and separator conventions vary slightly between databases. Also remember that a fast index range scan still has to jump back to the heap table for any requested column that is not stored in the index itself (a non-covering index).
! What Lives in an Internal Node? | A conventional B-tree can return a record or record pointer from an internal node when its search key matches there. In a B+ tree, internal keys guide the search, and data entries appear at the leaves. With the example separator 25, a search for 25 descends to the right leaf. A scan of keys from 20 through 30 follows the leaf sequence 20, 25, 30.
@ trace | Insert 25 with maximum 3 entries per leaf | Event | Parent | Left Leaf | Right Leaf
Before insert | Leaf is root | 10, 20, 30 | —
Leaf overflows | Split required | 10, 20 | 25, 30
Separator installed | 25 | 10, 20 | 25, 30
### extendible-hashing | Static & Extendible Hashing
Imagine sorting mail into two cubbies based on the last digit of each zip code: even on the left, odd on the right. When the even cubby overflows, you don't want to re-sort every single odd envelope too, you hang a small lookup chart that checks the last two digits so only the overflowing even cubby splits in two while the odd cubby stays shared.
A hash index uses a hash function to map keys straight into buckets for fast equality lookups. Extendible hashing makes that bucket array grow gracefully using a directory indexed by the lowest d bits (the suffix) of the hash, where d is the global depth. Each bucket also tracks its own local depth (how many suffix bits currently distinguish the keys inside it) so only an overflowing bucket needs to split, and the directory only doubles when that bucket's local depth already equals the global depth.
In the trace below, we start at Global Depth 1 with suffixes 0 (even) and 1 (odd) pointing to two buckets. When the even-suffix bucket overflows, its local depth equals the global depth (1), so the directory doubles to Global Depth 2 with four suffixes: 00, 01, 10, and 11. Both odd suffixes (01 and 11) keep pointing to the untouched odd bucket, while the even bucket splits into two separate buckets distinguished by the 2-bit suffixes 00 vs 10.
Hash indexes shine for exact-match lookups (=) and avoid the tree traversal, but they cannot run ordered range scans (like BETWEEN or ORDER BY) because hashing scrambles key order. Watch out for skewed or heavily colliding keys too, if thousands of rows share the same hash suffix, splitting keeps hitting the same hot bucket.
@ trace | Split an even-suffix bucket | Event | Global Depth | Suffixes | Bucket Layout
Before overflow | 1 | 0, 1 | Bucket even, bucket odd
Double directory | 2 | 00, 01, 10, 11 | Odd entries still share
Split even bucket | 2 | 00 vs 10 | Separate even buckets

## Query Execution
? What does the optimizer compare? | Candidate execution plans and estimated costs | User passwords | File extensions | Alternative plans can have very different work.
? Which join builds an equality lookup structure on one input? | Hash join | Plain nested loop | Merge join | Hash join builds a table and probes it.
? Why might an index nested-loop join be good for a tiny outer input? | It can do a few indexed probes instead of scanning or hashing all of the inner input | It always performs a cross join | It guarantees one output row in total | A small outer and selective index can bound inner work.
### query-lifecycle | Parse, Optimize & Execute
Think of ordering a complex meal at a restaurant. The server reads your handwriting (parsing), checks the menu to confirm every dish and substitution actually exists (binding), the head chef picks the fastest order to cook the dishes (optimization), and the line cooks actually fire the pans and plate your food (execution).
Every SQL query passes through four core stages before returning rows. Parsing turns the SQL text into a structured syntax tree. Binding checks that every table name, column name, and data type is valid. Optimization compares candidate execution plans using table statistics and picks the cheapest estimated one. Execution then runs that plan's operators to fetch, filter, join, and emit the actual rows.
In the trace below, we ask for customers who placed an order over 100. Parse and bind produce a validated query tree and confirm that orders.amount exists and is comparable to 100. Optimize weighs starting from all customers against using a selective index on orders.amount and chooses the order index as the physical plan. Execute then runs those operators, pulling the matching orders first and joining in their corresponding customers.
The optimizer makes an educated guess, not a promise, it only knows what its statistics say. When data is heavily skewed or statistics go stale after a big bulk load, the optimizer can pick a terrible plan. Always inspect actual row counts and execution metrics (like EXPLAIN ANALYZE) instead of trusting estimated costs alone.
@ trace | Journey of one customer-order query | Event | Representation | Example Decision
Parse and bind | Validated query tree | Resolve orders.amount
Optimize | Physical plan | Choose selective order index
Execute | Running operators | Fetch matching orders and customers
### join-algorithms | Nested Loop, Hash & Sort-Merge Joins
Picture matching a guest list of wedding invitees against a stack of RSVP cards. You could flip through the whole RSVP stack once for every single guest (nested loop), drop the guests into labeled cubbies by last name first so each RSVP jumps straight to the right cubby (hash join), or sort both lists alphabetically and walk your two fingers down together (sort-merge join).
A join algorithm is the physical strategy a database uses to pair up matching rows from two inputs. A nested-loop join checks or probes the inner input once for each outer row. A hash join builds an in-memory hash table on one input (usually the smaller one) and probes it with the other, ideal for equality joins. A sort-merge join walks two inputs already sorted by the join key, advancing whichever pointer is smaller and emitting every matching pair.
In the table below, we match customers to orders on CustomerId. A nested loop does one probe per outer row, shining when the outer input is tiny and the inner side has an index on CustomerId. A hash join builds hash buckets on one side and probes them with the other, fast for equality joins whenever the hash table fits in memory. Sort-merge walks both ordered inputs in lockstep, avoiding hashing overhead when the inputs are already sorted (for example, by an index).
No single join algorithm wins every query, the optimizer picks based on the join condition, existing sort order, available indexes, memory budget, and row counts. Be especially careful with memory on hash joins: if the build table outgrows RAM, the engine has to partition and spill intermediate chunks to disk, slowing the query sharply.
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
Imagine sending $30 from your checking account (A, balance $100) to your friend's account (B, balance $50). If the power dies one millisecond after the bank takes $30 out of your account (before adding it to your friend's) that $30 must not vanish into thin air.
ACID sums up the four promises a database transaction aims to deliver. Atomicity guarantees all-or-nothing execution (either every step happens or none do). Consistency guarantees the transaction moves the database from one valid state to another under all declared rules. Isolation hides half-finished work from concurrent transactions according to the chosen isolation level. Durability guarantees that once a commit is acknowledged, the change survives supported crashes.
In the trace below, we transfer 30 from A (100) to B (50) inside one transaction. At Start, A is 100 and B is 50 while the transaction is Active. Debit updates A to 70 (still in progress), and Credit updates B to 80 (still in progress); if anything aborts before commit, atomicity rolls both back to 100 and 50. At Durable commit, A=70 and B=80 are saved so recovery preserves the completed transfer even after a crash.
A famous interview gotcha hides in the letter C: "consistency" here only means preserving invariants the database actually knows about. If you forget a CHECK constraint (like balance >= 0) or use a weak isolation level that allows two withdrawals to race, an ACID database will happily commit a broken business rule.
@ trace | Transfer 30 between balances A and B | Event | A | B | Transaction
Start | 100 | 50 | Active
Debit | 70 | 50 | In progress
Credit | 70 | 80 | In progress
Durable commit | 70 | 80 | Committed
### transaction-schedules | Transaction States & Schedules
Think of two cooks sharing one kitchen: one chops onions while the other boils pasta water. They take turns doing quick steps instead of forcing the second cook to stand outside in the hallway until the first meal is completely plated and served.
A schedule is the exact chronological sequence of read, write, commit, and abort steps from one or more transactions, keeping each transaction's own internal step order intact. A serial schedule runs one full transaction from start to finish before starting the next. An interleaved schedule mixes steps from multiple transactions together to keep the CPU and disk busy. Each transaction progresses from active to either committed (permanent) or aborted (rolled back).
In the trace below, T1 and T2 begin active on the original data. T1 writes A (still uncommitted) while T2 reads B, leaving A's change pending. Next, T1 commits while T2 writes B, so A is now committed. Finally, T2 commits, making both A and B committed. Because T1 only touches A and T2 only touches B, this interleaved schedule produces the exact same result as running them one after the other.
Interleaving alone does not automatically mean a bug or race condition. To judge whether a schedule is safe, inspect which operations actually share the same data item, which ones are writes, the order they commit, and what isolation level the database enforces.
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
Suppose you and a coworker edit two shared notes, A and B. You write note A before they read it (so you seem to go first), and then they write note B before you read it (so they seem to go first). Now there is no single "who went first" story that matches what both of you saw.
Two operations conflict when they come from different transactions, touch the same data item, and at least one of them is a write. A schedule is conflict-serializable if swapping neighboring non-conflicting steps can turn it into a straight serial order. To test that quickly, we draw a precedence graph: each transaction is a node, and whenever T1 does a conflicting step before T2 on the same item, we draw an arrow T1 → T2. No cycle means conflict-serializable; any cycle means it is not.
In the trace below, we inspect two conflicts step by step. First, T1 writes A before T2 reads A, adding the edge T1 → T2; the graph is still acyclic. Next, T2 writes B before T1 reads B, adding the edge T2 → T1; now the graph forms a cycle (T1 → T2 → T1). Because no linear order can satisfy both arrows at once, the schedule is not conflict-serializable.
Remember that this classic graph test only tracks conflicts on individual items you already know exist. When queries filter by ranges (like WHERE amount > 100), brand-new inserted rows can create phantom conflicts unless the concurrency protocol models predicate ranges too.
@ trace | Build precedence edges from two conflicts | Event | Item | Added Edge | Graph
T1 writes A before T2 reads A | A | T1 → T2 | Acyclic
T2 writes B before T1 reads B | B | T2 → T1 | Cycle
Analyze schedule | Both | None | Not conflict-serializable
### two-phase-locking | Two-Phase Locking & Deadlocks
Imagine two shoppers in a narrow aisle who each grab one end of a cart handle they both need. Shopper 1 holds item A and refuses to let go until they get item B; Shopper 2 holds item B and refuses to let go until they get item A. Neither can move forward until someone backs down.
Two-phase locking (2PL) guarantees conflict-serializability by splitting every transaction into two strict phases: a growing phase (where it can acquire locks but cannot release any) and a shrinking phase (where it releases locks and can never acquire another one). Strict 2PL keeps all write locks until commit or abort so nobody reads half-finished, uncommitted data. A deadlock happens when waiting transactions form a cycle in the wait-for graph.
In the trace below, T1 holds a lock on A and T2 holds a lock on B, no wait graph edges yet. T1 requests B and waits, creating the edge T1 → T2. Then T2 requests A and waits, closing the cycle T1 → T2 → T1. The lock manager detects the deadlock, picks T2 as the victim to roll back (abort), clears the cycle, and wakes T1 so it can acquire B and finish.
Locking in a consistent global order (for example, always lock A before B) prevents this classic deadlock, though every real database application still needs retry logic for occasional victim aborts. Also note that 2PL guarantees serializability, it does not guarantee freedom from deadlocks.
@ trace | Two transactions contend for locks A and B | Event | T1 | T2 | Wait Graph
First locks granted | Holds A | Holds B | None
T1 asks for B | Waiting | Holds B | T1 → T2
T2 asks for A | Waiting | Waiting | Cycle
T2 is rolled back | Acquires B | Aborted | Cycle cleared
### isolation-mvcc | Isolation Levels & MVCC
Picture taking a photocopy of a sales ledger right as you start writing an end-of-day report. Even if a cashier scribbles a new sale onto the live ledger two minutes later, reading your own photocopy guarantees the top of your report and the bottom of your report add up cleanly.
Isolation levels define which concurrent changes a transaction is allowed to notice while it runs. Multi-Version Concurrency Control (MVCC) avoids blocking readers by keeping old versions of a row chained together, in PostgreSQL, each row version stores xmin/xmax transaction-ID stamps in a version chain so every transaction sees only the version that was committed when its snapshot was taken. A dirty read sees an uncommitted write, a non-repeatable read sees an updated row change mid-transaction, and a phantom sees brand-new rows appear for the same filter.
In the table below, four concrete behaviors stand out. A dirty read occurs when a reader sees price 9 from a writer that later aborts, an uncommitted version leaked through. A non-repeatable read occurs when the same row changes from 10 to 9 on a second read because a later committed version became visible. A phantom occurs when a predicate query gains a brand-new sale row mid-transaction. With a stable snapshot reused across both scans, the report reads the exact original versions both times.
Isolation level names do not guarantee identical behavior across every DBMS, so always check your engine's docs. A famous interview trap is write skew under snapshot isolation: two transactions can read the same snapshot, update two completely different rows, and silently break a shared multi-row invariant (like "at least one doctor must stay on call"), which takes Serializable isolation or explicit row locking to prevent.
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
Imagine a bank teller who writes every deposit and withdrawal in a permanent ink journal before touching the vault or updating the wall scoreboard. If the power cuts out while the scoreboard is still half-updated, the teller opens the ink journal the next morning and replays every confirmed entry so not a single dollar is lost.
Write-Ahead Logging (WAL) is the golden rule of crash recovery: the database must write and flush the log record describing a change to durable storage before the modified data page reaches disk and before telling the client "committed." Two buffer-pool policies control when dirty pages hit disk. Steal allows the engine to flush a page containing uncommitted changes early (requiring undo on crash), while no-force allows committing a transaction without flushing all its modified data pages right away (requiring redo on crash).
In the trace below, we commit a no-force update to page 7. First, the engine updates page 7 in memory while the log entry is still pending and disk still holds the old page, no durable commit yet. Next, it flushes both the update log record and the commit record to disk, giving a durable commit even though Page 7 on disk is still old; if power fails now, recovery uses redo from the log to rebuild the update. Later, Page 7 is flushed to disk in the background, and any future redo can tell the update is already present.
Durable logging guarantees recovery from a process crash or power loss, not from every possible disaster. If your data files and WAL log live on the exact same failing hard drive with no backups or replicas, losing that single device still loses everything.
@ trace | Commit a no-force update of page 7 | Event | Log | Page 7 on Disk | Recovery
Update page in buffer | Update pending | Old | No durable commit
Flush update and commit log | Durable commit | Old | Redo required after crash
Flush page later | Durable | New | Redo can recognize page state
### checkpoints-aries | Checkpoints & ARIES Recovery
Picture returning to a wrecked kitchen after a sudden blackout with one finished cake boxed on the counter and one half-mixed bowl spilled on the table. First you check your recipe notebook to see what was finished and what was mid-step, then you catch the counter up to the exact moment the lights went out, and finally you clean away the half-mixed bowl so everything is spotless.
ARIES is the classic three-pass crash recovery algorithm: Analysis, Redo, and Undo. Every log record and data page carries a monotonically increasing Log Sequence Number (LSN) so recovery knows exactly which updates already reached disk. A checkpoint records a recent snapshot of active transactions and dirty pages in the log so recovery does not have to scan from the beginning of time. During undo, ARIES writes Compensation Log Records (CLRs) recording each rollback step so even a second crash mid-recovery picks up safely without undoing the same step twice.
In the trace below, T1 had already committed before the crash while T2 was still active. In Analysis, recovery rebuilds the active transaction table and dirty-page table, labeling T1 a winner and T2 a loser. In Redo ("repeating history"), recovery replays logged updates for both T1 and T2 whenever a page's LSN says the update is missing, restoring the exact state at crash time. Finally, in Undo, recovery keeps T1's committed effects and walks T2's updates backward to roll them back while logging CLRs.
A common misconception is that a checkpoint always flushes every dirty page to disk and deletes old logs. In reality, modern fuzzy checkpoints record lightweight metadata without freezing the whole database, and old WAL logs are retained as long as pending recovery, active transactions, or replicas still need them.
@ trace | Recover with T1 committed and T2 active at crash | Event | T1 | T2 | Action
Analysis | Winner | Loser | Rebuild transaction and dirty-page state
Redo | Repeat if needed | Repeat if needed | Restore logged history
Undo | Keep effects | Roll back effects | Record compensation
`)
