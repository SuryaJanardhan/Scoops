import { readCourse } from '../../packages/core/src/course-data.mjs'

export const dbmsGroups = readCourse(`
# Foundations & Architecture
## Why DBMS
? Which feature can prevent two checkouts from selling the last seat? | Transactional concurrency control with an enforced invariant | Storing each checkout in a separate CSV file | Increasing the disk buffer pool size | Concurrency control coordinates competing updates.
? Which schema describes disk structures? | Internal | External | User view | The internal level describes physical organization.
? Why can adding an index demonstrate physical data independence? | Queries can retain their logical interface | Queries must be rewritten with explicit B-tree hints | Adding an index alters foreign-key constraints | Storage access can change beneath the same schema.
### files-vs-dbms | File Systems vs DBMS
One seat is left on the Pune to Mumbai bus. Asha and Ravi open checkout at nearly the same moment, and both screens show 1 seat available. If each checkout reads that number from a plain file and writes 0 a moment later on its own, both passengers receive a confirmed ticket for the same seat.
A database management system (DBMS) stores structured records, enforces rules you declare, and coordinates concurrent users so competing updates do not corrupt shared facts. A transaction groups steps together so they succeed or fail as one unit. Plain files offer none of this coordination by default, forcing your own app code to handle locking, partial writes, and crash recovery.
In the diagram above, start with 1 seat and compare the two modes. Under read then write, Asha and Ravi both read 1, both write 0, and both get confirmations even though only 1 seat existed. Switch to the conditional update (UPDATE buses SET seats = seats - 1 WHERE seats > 0 inside a transaction): Asha updates 1 row and drops the count to 0, while Ravi runs second, matches 0 rows, and sees that the bus is full. Next, change the starting count to 2 seats and predict what happens: under the safe conditional update, Asha drops 2 to 1 (1 row changed) and Ravi drops 1 to 0 (1 row changed), so both book once without overselling.
A DBMS adds setup and operational overhead, and it never guesses business rules you forget to write down. Simply putting a row in a database will not stop double-booking on its own; you still have to write constraints or atomic conditional updates that actually enforce the rule.
@ trace | Asha and Ravi compete for the last Pune to Mumbai bus seat | Event | Available Seats | Asha (Checkout A) | Ravi (Checkout B)
Start | 1 | Ready | Ready
Asha reserves seat | 0 | 1 row changed (Confirmed) | Waiting or retrying
Ravi retries condition | 0 | Committed | 0 rows changed (Bus full)
### three-schema | Three-Schema Architecture & Data Independence
In a busy billing office, staff expect the same clean monthly summary sheet every single day. Even if you move the filing cabinets into a bigger room or add color-coded tabs to locate folders faster, the staff should not have to relearn their job or rewrite their summary forms.
Three-schema architecture splits a database into three clear layers so changes at one layer do not break the layers above it. The external schema defines tailored user views for specific apps. The conceptual schema defines the overall logical design (tables, columns, and relationships). The internal schema defines how bytes are laid out and indexed on disk. Data independence means you can adjust a lower layer without rewriting queries above it.
Look at the table below for a billing database. The billing application works at the external level through a billing summary view. Query and schema authors work at the conceptual level on the customer and invoice tables. Below them, the storage engine manages the internal level: disk pages and an invoice date index. If you add that date index to speed up monthly lookups, the internal layer changes while the billing app keeps running the exact same query. That is physical data independence. Changing a conceptual table while keeping the external view working through a mapping is logical data independence.
Physical data independence is common and reliable, but logical data independence has hard limits. If you drop a column that an external view needs, no mapping can magically supply it unless another column or table can recreate the same value.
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
A college library keeps ten paperbacks of the same popular textbook on its shelves, and each physical copy wears its own barcode sticker. If you only stored the book title once per copy, you would repeat the author and edition ten times; if you only stored the title once overall, you could not tell which physical copy a student carried home.
An entity type describes a category of distinct, trackable things such as books or members. Attributes are the facts describing each item, like a title or a barcode. A relationship links instances of entities together and can carry its own facts about that connection, such as when a student borrowed a copy and when they returned it.
Check the library model in the table below. Book uses ISBN as its identifying attribute so title and author live in one place, and one book connects to several copies. Copy uses Barcode to identify each physical book sitting on the shelf. Loan uses Loan ID to connect one member to one specific copy, keeping checkout and due dates on the loan itself instead of duplicating book details every time someone borrows it.
Identity always depends on what your application treats as the same thing. A coffee stain or a fresh plastic cover leaves a physical copy with the same Barcode, whereas re-barcoding it during a stock audit may turn it into a brand-new Copy record under library rules.
@ table | A library model with identifiable instances | Type | Identifying Attribute | Sample Relationship
Book | ISBN | One book has several copies
Copy | Barcode | One copy belongs to a book
Loan | Loan ID | One loan connects member and copy
### cardinality-er-mapping | Cardinality, Weak Entities & ER Mapping
Grab two paper receipts from a campus cafe. Nearly every receipt prints "line 1" and "line 2" down the left edge. Calling out "line 1" by itself tells the kitchen nothing; you only know which chai or samosa you mean when you pair the line number with the receipt number at the top.
Cardinality states how many instances of one entity can link to one instance of another: one-to-one, one-to-many, or many-to-many. A weak entity cannot identify itself using only its own columns, so it borrows its owner's key and combines it with a local partial key (here, a line number). When mapping to tables, a many-to-many relationship usually becomes a junction table holding both foreign keys.
Follow order 72 in the trace below. The Order table identifies receipt 72 using OrderId alone. Because line numbers repeat across every receipt, OrderLine pairs the parent key OrderId with the partial key LineNo, giving unique keys (72, 1) and (72, 2). A foreign key pointing back to Order stops an orphan line from ever existing without a real order. If you move line 1 from order 72 to order 75, its identifying key changes from (72, 1) to (75, 1) because the owner key is part of its identity.
Do not confuse minimum participation ("must have at least one") with maximum cardinality ("can have at most one"). A unique constraint easily enforces at most one child, whereas guaranteeing every order has at least one line usually needs application logic or deferred transaction checks.
@ trace | Relational mapping for order 72 | Relation | Key | Example
Order | OrderId | 72
OrderLine | OrderId, LineNo | 72, 1
OrderLine | OrderId, LineNo | 72, 2

## Relational Model
? What makes a candidate key different from another superkey? | It is minimal | It can never be selected as primary | It can identify multiple rows | Removing any column destroys uniqueness.
? Which operation chooses rows? | Selection | Projection | Renaming | Selection tests a predicate per row.
? Why can a foreign key need an index on the referencing side? | Checking or locating dependent rows can otherwise require a scan | A foreign key always stores its parent row inline | All primary keys are nullable | An index can accelerate dependent-row searches.
### keys-constraints | Superkeys, Candidate Keys & Integrity
Your office ID badge and your work email address each point to exactly one employee. Writing both on the front desk's sign-in sheet still identifies you uniquely, too, but it carries an extra column that the desk does not actually need.
A superkey is any column or set of columns that uniquely identifies every row in a table. A candidate key is a minimal superkey: drop any single column from it and uniqueness breaks. The primary key is the candidate key you choose as the table's main identifier. A foreign key points to a unique key in another table (or the same table) so child rows never point at missing parents.
Review the employee table candidates below. EmployeeId is unique on its own, and WorkEmail is unique on its own, so both are candidate keys; here we pick EmployeeId as the primary key and keep WorkEmail as an alternate candidate key. Pairing (EmployeeId, WorkEmail) is still unique, which makes it a non-minimal superkey because either column works alone. DepartmentId repeats across teammates, so it cannot be a key; instead, it serves as a foreign key pointing to the department table.
A primary key is a logical promise of uniqueness, whereas the index that speeds up lookups is a physical helper (you will see how indexes work in B+ Trees later). Always check your DBMS rules for parent deletes, NULL handling in unique columns, and whether a foreign key must reference a primary key or any unique constraint.
@ table | Employee key candidates | Columns | Unique? | Role
EmployeeId | Yes | Candidate and chosen primary
WorkEmail | Yes | Alternate candidate
EmployeeId, WorkEmail | Yes | Non-minimal superkey
DepartmentId | No | Foreign key
### relational-algebra | Relational Algebra
When sorting through a stack of staff index cards on your desk, you rarely do everything at once. First you keep only the cards for Sales, next you match each card with its department sheet to get the department name, and finally you copy just the employee names onto a clean list.
Relational algebra turns that exact workflow into formal building blocks that take tables (relations) in and return new tables out. Selection keeps only rows matching a condition. Projection keeps only named columns. Join pairs related rows from two tables where a condition matches. Union and difference combine tables that share the same column shape.
Walk through the four steps in the trace below starting from three employee rows: Ada/10, Ben/20, and Chi/10. Selection keeps only DeptId = 10, leaving 2 rows (Ada/10 and Chi/10). Join matches those rows with Department on DeptId, yielding Ada/Sales and Chi/Sales. Projection keeps just Name, returning 1 column with Ada and Chi. In pure relational algebra, duplicate output rows collapse automatically; in SQL, duplicates stay unless you ask for DISTINCT.
Set operations like union and difference fail if the two tables do not have compatible columns in the same order. Also never forget the join condition: joining two tables without one creates a Cartesian product that pairs every left row with every right row.
! Read the Operator Symbols | σ is selection by predicate, π is projection onto attributes, ⋈ is a join on a condition, ∪ is union, and − is set difference. For compatible relations SalesIds={2,4} and OrderOwnerIds={2,3,4}, union is {2,3,4}; OrderOwnerIds − SalesIds is {3}. Operand order matters for difference.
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
On a college exam roster, knowing a student's roll number always tells you their department, while knowing both the student and the course tells you the exact grade they earned. You can chase those rules forward like dominoes to discover everything a starting set of columns uniquely determines.
A functional dependency X → Y means that in every valid state of the table, two rows sharing the same X value must also share the same Y value. The attribute closure X+ is the full set of columns you can deduce starting from X by repeatedly applying known dependencies until nothing new appears. If X+ ends up containing every column in the table, then X is a superkey.
Follow the closure of {Student, Course} in the trace below. Start with {Student, Course} and no rules applied yet. Apply Student → Department to expand the set to {Student, Course, Department}. Next apply Student + Course → Grade to reach {Student, Course, Department, Grade}. Because all four columns are now inside the closure, (Student, Course) is a superkey. Notice what happens if you start with only Student: you reach Department, then stop because you lack Course to unlock Grade.
A functional dependency is a business rule that must hold for all future rows, not a coincidence in five sample rows. During exams or interviews, keep looping through every rule until a full pass adds zero new columns so you never miss a chained deduction.
@ trace | Closure of Student and Course | Event | Available Attributes | Dependency Applied
Initialize | Student, Course | None
Add department | Student, Course, Department | Student → Department
Add grade | Student, Course, Department, Grade | Student + Course → Grade
### modification-anomalies | Update, Insert & Delete Anomalies
If you type the Sales department's phone number beside every salesperson on a single giant spreadsheet, trouble arrives the moment Sales changes its number. Fix Ada's row, forget Ben's row, and suddenly your company reports two conflicting phone numbers for the same team.
A modification anomaly is a bug or lost fact caused by packing two independent topics into one table. It appears in three ways. An update anomaly leaves duplicated copies out of sync. An insertion anomaly blocks you from storing one fact unless you invent a fake value for another. A deletion anomaly erases a fact you still wanted when you remove the last row mentioning it.
Compare the single table and the separated design below. When Sales repeats its phone on employee rows, updating the phone risks conflicting numbers, inserting a brand-new empty Sales department forces you to invent a fake employee, and deleting the last Sales employee wipes out the department phone entirely. Splitting into Department(DepartmentId, Phone) and Employee(EmployeeId, DepartmentId) fixes all three: you edit the phone in one place, insert an empty department cleanly, and delete employees without losing department details.
Do not split tables just to avoid repetition anywhere. Every split must let you rebuild the original data faithfully and keep the rules you care about practical to enforce, which you will test in Lossless Join & Dependency Preservation.
@ table | Department phone repeated on employee rows | Operation | Anomaly | Separated Design
Update Sales phone | Conflicting numbers | Update Department once
Insert empty Sales department | Requires fake employee | Insert Department row
Delete last employee | Loses department fact | Employee deletion leaves Department

## Normal Forms
? What motivates moving StudentName out of a relation keyed by Student and Course? | StudentName depends on just Student | Every composite key is invalid | StudentName depends on the entire key | A partial dependency violates 2NF for a non-prime attribute.
? What does BCNF require of a nontrivial dependency's determinant? | It is a superkey | It is a nullable column | It is a foreign key | Every such determinant must determine the relation.
? What does a lossless decomposition guarantee? | Joining the pieces reconstructs exactly the original legal rows | No query ever joins tables | Each original dependency is checked locally | Lossless join concerns reconstruction rather than dependency checks.
### first-second-normal-form | First & Second Normal Form
In a college signup sheet where one cell packs "Math, Art" together and Ada's name is pasted on every line, even simple questions get messy. Filtering for everyone taking Art becomes awkward, and fixing a typo in Ada's name means hunting down every copy.
Normal forms are step-by-step cleanup rules built on the functional dependencies from the last section. First Normal Form (1NF) puts one single value in each cell, removing comma-separated lists and repeating groups. Second Normal Form (2NF) requires 1NF and forbids partial dependencies: every non-prime attribute (a column not belonging to any candidate key) must depend on the entire candidate key, not just one half of a composite key.
Follow Student 7 (Ada) enrolled in Math and Art through the trace below. The raw spreadsheet jams "Math, Art" into one cell. Moving to 1NF splits it into two rows: (7, Math, Ada, A) and (7, Art, Ada, B). Now StudentName still repeats because it depends only on Student 7, not on Course. Moving to 2NF places StudentName in Student(Student, Name) with one row for (7, Ada), while Enrollment(Student, Course, Grade) keeps only facts that genuinely depend on both Student and Course.
Watch out for a common interview shortcut: if every candidate key in a table is a single column, the table is automatically in 2NF because no column can depend on only part of a one-column key. Indirect ("transitive") dependencies can still lurk, which leads right into 3NF and BCNF.
@ trace | Restructure a student-course sheet for Ada | Stage | Relation Shape | Remaining Issue
Spreadsheet | Student 7, "Math, Art" | Repeating group
1NF | (7, Math, Ada, A) and (7, Art, Ada, B) | Name depends only on Student
2NF | Student(Student, Name), Enrollment(Student, Course, Grade) | Partial dependency removed
### third-normal-form-bcnf | Third Normal Form & BCNF
A university course-assignment sheet tracks Student, Course, and Instructor. Each instructor teaches exactly one course, and for any student taking a course there is one assigned instructor. Knowing the instructor immediately reveals the course, yet it tells you nothing about which student is sitting in the seat.
Third Normal Form (3NF) and Boyce-Codd Normal Form (BCNF) both inspect every nontrivial functional dependency X → A (meaning A is not already part of X). BCNF applies a strict rule: X must be a superkey. 3NF adds one allowance: if X is not a superkey, the dependency is still permitted when A is a prime attribute (part of at least one candidate key).
Test Instructor → Course inside Assignment(Student, Course, Instructor) using the table below. The table has two candidate keys: (Student, Course) and (Student, Instructor). Because Instructor alone cannot pinpoint a student, Instructor is not a superkey, so BCNF rejects this dependency. Course, however, belongs to the candidate key (Student, Course), which makes Course prime. As a result, 3NF passes this dependency while BCNF fails it.
Stricter normalization is not always free. BCNF decomposition always gives you a lossless split, yet it can split a dependency across two tables so you need a join just to verify it. Practical schemas sometimes choose 3NF when keeping every constraint checkable inside one table matters more.
@ table | Check Instructor → Course in Assignment | Test | Outcome | Reason
Instructor is a superkey | No | It does not identify a student
Course is prime | Yes | Part of Student + Course
3NF vs BCNF | 3NF passes this dependency | BCNF requires a superkey
### lossless-dependency-preservation | Lossless Join & Dependency Preservation
Before tearing a neat paper record card into two halves to file in separate binders, you want two promises. First, taping the halves back together must recreate the exact original card with no bogus extra pairings. Second, you should still be able to check every rule on one half without pulling the other binder off the shelf.
A lossless decomposition guarantees that joining the split tables back together yields the exact original rows, with no missing rows and no spurious extras. Dependency preservation means every original functional dependency still lives completely inside one of the smaller tables, so the database can validate inserts and updates locally without cross-table joins.
Check the split of Employee(Emp, Dept, Office) into EmployeeDept(Emp, Dept) and DeptOffice(Dept, Office) under Emp → Dept and Dept → Office. For a two-table split, the lossless test is fast: the shared column Dept uniquely determines the entire right table DeptOffice (since Dept → Office), so joining on Dept restores exactly one office per employee. The split is also dependency-preserving because Emp → Dept stays inside EmployeeDept and Dept → Office stays inside DeptOffice.
Always verify both properties separately because one does not guarantee the other. A decomposition can be lossless on join yet still scatter a dependency's columns across two tables, forcing a slower cross-table check or trigger on every write.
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
When rows get updated or deleted on a disk page, empty holes open up between the remaining rows. If you slide a surviving row to fill a hole, every index holding its raw byte offset would suddenly point at garbage. You need a way to rearrange bytes inside the page while keeping every row's external address fixed.
A slotted page splits a fixed-size disk page (here 4 KiB) into two pieces: a small slot directory storing each row's byte offset and length, and the variable-length row bytes themselves. A heap file is simply a collection of these pages stored with no required sort order. Indexes store a record ID written as (page, slot), which stays stable whenever bytes move around within that same page.
Watch Page 17 in the diagram above. Initially, Row (17, 1) sits at byte 420, a deleted gap sits beside it, and Row (17, 2) sits at byte 800, so Slot 2 points to 800. Click After Compact: Row (17, 2) slides left to byte 670 to close the deleted gap and merge all free space into one contiguous block. Slot 2 updates its pointer to 670, while the external record ID stays (17, 2). Any index or reader asking for (17, 2) reads Slot 2, jumps to byte 670, and gets the exact row.
This trick only keeps references stable while the row stays on the same page. If a row grows too big and moves to another page, or if a deleted slot number gets reused, the engine needs forwarding pointers or careful cleanup. Never expose a physical record ID to users as a permanent business ID.
@ trace | Move a variable-length row inside page 17 | Event | Slot 2 | Row Bytes | Record ID
Before move | Offset 800 | At 800 | (17, 2)
Compact page | Points to 670 after update | At 670 | (17, 2)
Reader resolves slot | Offset 670 | Row retrieved | (17, 2)
### buffer-pool | Buffer Pool, Pinning & Replacement
Reading pages straight from disk for every query would make a database crawl, yet RAM can only hold a small slice of the database at once. If you blindly swap out whichever page sits in RAM, you could yank a page right out from under another query that is still reading it.
A buffer pool is a reserved region of RAM split into fixed-size slots called frames. Each frame tracks a pin count (how many active queries are using the page) and a dirty flag (whether memory holds uncommitted or unflushed edits). A frame with pin count above 0 cannot be evicted. When all frames are full, a replacement policy (such as LRU or Clock) selects an unpinned victim frame, flushing it to disk first if it is dirty.
Step through the two-frame pool in the diagram above. Frame A holds Page 9 with pin = 1 (active), and Frame B holds Page 3 with pin = 0 (idle). When a query requests Page 12, the buffer manager skips pinned Page 9 and picks Page 3 as the victim. Toggle Page 3 between Clean and Dirty to predict the disk work: if Page 3 is clean, Frame B can be overwritten immediately; if Page 3 is dirty, its WAL records must already be durable before Page 3 flushes to disk, and only then does Page 12 load into Frame B with pin = 1.
For interviews, keep three guards distinct. A pin keeps a page resident in RAM (do not evict it). A latch is a short low-level mutex protecting in-memory page bytes while a thread reads or writes them. A lock is a longer-lived logical guard protecting a row or table for a transaction. Also watch out for large sequential scans: under plain LRU, a single table scan can flush hot index pages out of the pool.
@ trace | Read page 12 when both frames are occupied | Event | Frame A | Frame B | Outcome
Before request | Page 9, pinned | Page 3, unpinned | No empty frame
Choose victim | Page 9 retained | Page 3 selected | Flush if required
Load requested page | Page 9 retained | Page 12, pinned | Read can proceed

## Indexing
? Where are B+ tree range-scan records normally accessed? | The ordered leaves | Every internal node only | A random file outside the index | Leaves hold entries and are commonly linked.
? What happens when a B+ leaf fills? | It can split and add a separator to its parent | It becomes a SQL transaction | It discards its largest key | The split preserves search ordering.
? Why can an extendible hash bucket split without doubling its directory? | Its local depth may be smaller than global depth | Its rows have no keys | Directory size always remains constant | Existing directory bits can distinguish resulting buckets.
### btree-bplus | B-Trees, B+ Trees & Range Scans
Scanning a million heap pages one by one just to find orders between 20 and 30 is far too slow. Even if you keep keys sorted in a single node, that node quickly runs out of room as new keys arrive. You need a balanced tree structure that stays short, splits cleanly when full, and lets range queries glide across sorted keys in one sweep.
B-trees and B+ trees keep keys sorted inside balanced, page-sized nodes so lookups take only a few page reads even on huge tables. In a B+ tree, all data entries (or pointers to slotted-page record IDs) live strictly at the bottom leaf level, and leaves link sideways to the next leaf. Internal nodes stay compact because they store only routing keys called separators, telling searches whether to branch left or right.
Try the split lab above. The single leaf holds at most 3 keys: [10, 20, 30]. When you insert 25, the ordered four keys [10, 20, 25, 30] split evenly into Left Leaf [10, 20] and Right Leaf [25, 30]. Copying the smallest key of the right leaf (25) up into the parent root creates the separator. Click Find 25: because 25 is at least 25, the search goes right and finds 25 in the right leaf. Now click Scan 20..30: it enters the left leaf at 20, then hops sideways across the linked leaf pointer to read 25 and 30 without climbing back to the root.
Different engines tweak exact split ratios and separator rules. Also remember that a B+ tree index scan is fast for finding matching record IDs, but if the query asks for columns missing from the index itself (a non-covering index), the engine still has to jump back to the heap pages to fetch those columns.
! What Lives in an Internal Node? | A conventional B-tree can return a record or record pointer from an internal node when its search key matches there. In a B+ tree, internal keys only guide the search, and data entries sit at the leaves. With separator 25, searching for 25 goes to the right leaf, and scanning 20 through 30 follows the leaf chain 20, 25, 30.
@ trace | Insert 25 with maximum 3 entries per leaf | Event | Parent | Left Leaf | Right Leaf
Before insert | Leaf is root | 10, 20, 30 | None
Leaf overflows | Split required | 10, 20 | 25, 30
Separator installed | 25 | 10, 20 | 25, 30
### extendible-hashing | Static & Extendible Hashing
Sorting mail into two cubbies by the last digit of a pin code (even on the left, odd on the right) stays effortless until the even cubby overflows. Re-sorting every single odd envelope wastes work when only the even side ran out of space. A flexible lookup chart lets you split only the overflowing cubby while the other side stays shared.
A hash index maps each key directly to a bucket for fast exact-match lookups. Extendible hashing grows gracefully using a directory indexed by the lowest d bits (the suffix) of the hash value, where d is the global depth. Each bucket also records its own local depth, counting how many suffix bits separate the keys inside it. Splitting a full bucket only doubles the directory when that bucket's local depth already equals the global depth; otherwise, existing directory pointers simply split between the old and new buckets.
Trace the overflow in the example below. We start at global depth 1, where suffix 0 points to the even bucket and suffix 1 points to the odd bucket. When the even bucket overflows, its local depth (1) equals global depth (1), so the directory doubles to global depth 2 with four entries: 00, 01, 10, and 11. Both odd entries (01 and 11) keep pointing to the single untouched odd bucket (still at local depth 1). Only the even bucket splits into two buckets separated by 00 versus 10.
Hash indexes excel at equality lookups (=) because they jump straight to one bucket, but they cannot execute ordered range scans like BETWEEN or ORDER BY since hashing scrambles key order. Skewed keys also cause trouble: if many rows share the same hash suffix, splitting keeps hammering the same hot bucket.
@ trace | Split an even-suffix bucket | Event | Global Depth | Suffixes | Bucket Layout
Before overflow | 1 | 0, 1 | Bucket even, bucket odd
Double directory | 2 | 00, 01, 10, 11 | Odd entries still share
Split even bucket | 2 | 00 vs 10 | Separate even buckets

## Query Execution
? What does the optimizer compare? | Candidate execution plans and estimated costs | User passwords | File extensions | Alternative plans can have very different work.
? Which join builds an equality lookup structure on one input? | Hash join | Plain nested loop | Merge join | Hash join builds a table and probes it.
? Why might an index nested-loop join be good for a tiny outer input? | It can do a few indexed probes instead of scanning or hashing all of the inner input | It always performs a cross join | It guarantees one output row in total | A small outer and selective index can bound inner work.
### query-lifecycle | Parse, Optimize & Execute
When you type a SQL query asking for customers who placed an order over ₹100, SQL says *what* rows you want, not *how* to fetch them. Before touching a single disk page, the database has to validate your names, weigh competing fetch strategies, and pick a fast plan.
Every SQL query moves through four stages. Parsing converts SQL text into a syntax tree. Binding checks the catalog to confirm every table, column, and type exists. Optimization compares candidate physical plans using table statistics and estimates which one does the least work. Execution then runs the chosen operators to fetch, filter, join, and return rows.
Follow the customer-order query in the trace below. Parsing and binding confirm that orders.amount exists and can be compared against 100. During optimization, the planner weighs scanning every customer row against using a selective index on orders.amount > 100. It picks the index range scan because only a small slice of orders exceed ₹100. Finally, execution pulls those matching orders and looks up their corresponding customers.
The optimizer makes an educated guess based on stored statistics, not a guaranteed promise. When values are heavily skewed or statistics go stale after a big bulk load, estimated rows can drift far from actual rows and mislead the planner into a slow scan. Always inspect actual row counts with EXPLAIN ANALYZE before tuning blindly.
@ trace | Journey of one customer-order query | Event | Representation | Example Decision
Parse and bind | Validated query tree | Resolve orders.amount
Optimize | Physical plan | Choose selective order index
Execute | Running operators | Fetch matching orders and customers
### join-algorithms | Nested Loop, Hash & Sort-Merge Joins
Suppose you need to match a wedding guest list against a pile of RSVP cards. Checking the entire RSVP pile from top to bottom for every guest works for five guests, turns painfully slow for five thousand, and gets much faster if you either sort cards into alphabetical cubbies first or walk two already-sorted lists together.
A join algorithm is the physical strategy the database uses to match rows from two tables. A nested-loop join scans or probes the inner input once for every outer row. A hash join builds an in-memory hash table on one input (usually the smaller one) and probes it with every row from the other input. A sort-merge join walks two inputs already sorted on the join key, advancing whichever pointer holds the smaller key and emitting every matching pair.
Compare all three on Customers (IDs 1, 2, 3) matched to Orders (owner IDs 2, 2, 3) on CustomerId. An index nested-loop join works well when the outer input is tiny and the inner side has an index on CustomerId. A hash join builds buckets once on Customers 1, 2, 3, then probes them with orders 2, 2, and 3, emitting customer 2 twice and customer 3 once. A sort-merge join glides down both sorted inputs in one pass, avoiding hash-table overhead whenever indexes or prior steps already keep the data ordered.
No single join wins every time. The optimizer considers join operators (hash joins only handle equality), existing sort order, indexes, row counts, and RAM. Watch memory closely on hash joins: if the build table outgrows its RAM budget, the engine has to partition and spill intermediate files to disk, slowing the query sharply.
@ table | Match customers (1, 2, 3) to orders (2, 2, 3) on CustomerId | Method | Main Work | Helpful Condition
Nested loop | One probe per outer row | Small outer and indexed inner
Hash join | Build then probe hash buckets | Equality and adequate memory
Sort-merge | Walk ordered inputs | Inputs already ordered

# Transactions & Concurrency Control
## Transactions
? What does atomicity promise? | A transaction's actions take effect together or are rolled back | Every concurrent operation is immediately visible | Queries always return one row | Atomicity covers all-or-nothing effects.
? When is a schedule serial? | One transaction completes before the next starts | Reads never occur | Row locks are always absent | Serial schedules do not interleave transactions.
? Why can an application still violate a business rule in an ACID database? | The transaction may omit the invariant or assume stronger isolation than configured | ACID prevents application checks from running | The DB stores only volatile data | The program and schema must encode the rule.
### acid | ACID Properties
Sending ₹30 from Account A (₹100) to Account B (₹50) requires two writes: subtract ₹30 from A and add ₹30 to B. If the server crashes right after debiting A and before crediting B, ₹30 vanishes and the total drops from ₹150 to ₹120.
ACID summarizes the four guarantees a database transaction provides. Atomicity means all-or-nothing: either both updates take effect or neither does. Consistency means a transaction takes the database from one valid state to another under all declared constraints. Isolation prevents concurrent users from seeing half-finished intermediate states according to the chosen isolation level. Durability guarantees that once a commit is confirmed, the result survives supported crashes.
Watch the transfer in the trace below. At Start, A holds ₹100 and B holds ₹50 (total ₹150). Debit lowers A to ₹70 while the transaction is still in progress; under Read Committed, another reader still sees ₹100 and ₹50 rather than the lopsided intermediate state. Credit raises B to ₹80, restoring the ₹150 total inside the transaction. At Durable commit, A = ₹70 and B = ₹80 become visible together and survive a power cut.
A classic interview trap hides in Consistency. The database can only protect rules you explicitly tell it about, such as a CHECK (balance >= 0) constraint or a foreign key. If you forget the constraint or pick a weak isolation level that lets two withdrawals race, an ACID database will gladly commit a broken business rule.
@ trace | Transfer ₹30 between balances A and B | Event | A | B | Transaction
Start | 100 | 50 | Active
Debit | 70 | 50 | In progress
Credit | 70 | 80 | In progress
Durable commit | 70 | 80 | Committed
### transaction-schedules | Transaction States & Schedules
Two cooks sharing one kitchen do not lock the door until the first full meal is served. One chops onions while the other boils water, interleaving short steps so both finish sooner. Databases do the same thing with concurrent requests.
A schedule is the exact time order of read, write, commit, and abort operations across one or more transactions, keeping each transaction's internal step order intact. A serial schedule finishes one transaction completely before starting the next. An interleaved schedule mixes steps from multiple transactions to keep CPU and disk busy. Each transaction moves from active to either committed (permanent) or aborted (rolled back).
Trace Asha (T1) updating bus record A while Ravi (T2) updates a separate bus record B. Both start active with original data visible. Next, T1 writes A (still uncommitted and private to T1) while T2 reads B. Then T1 commits, making A's new value visible while T2 writes B (still pending). Finally T2 commits, so both A and B are committed. Because T1 only touches A and T2 only touches B, this interleaved schedule produces the exact same final state as running T1 followed by T2.
Interleaving by itself does not create a bug. To tell whether a schedule is safe, check which steps touch the *same* data item, whether at least one of them is a write, when each transaction commits, and what isolation level is active.
! From Active to Committed or Aborted | Your app's final SQL statement can finish while the durable commit record is still flushing. Once the commit record is durable under your engine's settings, recovery preserves the transaction. If a constraint check or logging step fails beforehand, the engine aborts the transaction and rolls back its effects.
@ trace | Asha (T1) and Ravi (T2) update disjoint items | Event | T1 (Asha) | T2 (Ravi) | Visible Outcome
Both begin | Active | Active | Original data
T1 writes A | Uncommitted | Reading B | A change pending
T1 commits | Committed | Writing B | A committed
T2 commits | Committed | Committed | A and B committed

## Concurrency
? What orders conflicting operations in a precedence graph? | Edges between transactions accessing the same item with at least one write | Edges between all SQL statements regardless of item | Lexical table order | Conflict order gives the required precedence.
? What lock behavior defines two-phase locking? | A transaction stops acquiring new locks after it releases a lock | It holds exactly two locks | It never reads before writing | The growing phase precedes the shrinking phase.
? Can snapshot isolation permit write skew? | Yes, transactions can update disjoint rows based on overlapping reads | No, snapshots always serialize all invariants | Only if every row has the same primary key | A shared predicate can be violated by disjoint writes.
### conflict-serializability | Conflict Serializability & Precedence Graphs
When Asha (T1) and Ravi (T2) both read and update shared booking records A and B, their interleaved steps can contradict each other. If Asha writes A before Ravi reads A, it looks like Asha went first. If Ravi also writes B before Asha reads B, it looks like Ravi went first. No single one-at-a-time order matches both events.
Two operations conflict when they come from different transactions, touch the same item, and at least one is a write. A schedule is conflict-serializable if swapping adjacent non-conflicting steps can transform it into a serial schedule. To test this fast, draw a precedence graph: each transaction is a node, and every conflicting pair where T1 runs before T2 adds an arrow T1 → T2. No cycle means conflict-serializable; any cycle means it is not.
Follow the two conflicts in the trace below. First, Asha (T1) writes A before Ravi (T2) reads A, adding the arrow T1 → T2; the graph is still acyclic. Second, Ravi (T2) writes B before Asha (T1) reads B, adding T2 → T1. Now the arrows form a cycle (T1 → T2 → T1). Because no linear order can place T1 both before and after T2, the schedule is not conflict-serializable.
This precedence graph tracks conflicts on individual items that already exist. Queries filtering by a range (such as seats > 0 or amount > 100) can also face phantom inserts of brand-new rows unless the concurrency protocol guards predicate ranges too.
@ trace | Build precedence edges from two conflicts | Event | Item | Added Edge | Graph
T1 writes A before T2 reads A | A | T1 → T2 | Acyclic
T2 writes B before T1 reads B | B | T2 → T1 | Cycle
Analyze schedule | Both | None | Not conflict-serializable
### two-phase-locking | Two-Phase Locking & Deadlocks
On the Pune to Mumbai bus checkout, suppose Asha (T1) wants to book seat A together with seat B, and Ravi (T2) wants the same two seats in reverse order. Asha locks A and waits for B; Ravi locks B and waits for A. Neither shopper can finish unless one backs down.
Two-phase locking (2PL) enforces conflict-serializability using two strict phases. During the growing phase, a transaction may acquire locks but cannot release any. Once it releases its first lock, it enters the shrinking phase and can never acquire another lock. Strict 2PL holds all write locks until commit or abort so nobody reads half-finished data. A deadlock occurs when waiting transactions form a cycle in the wait-for graph. Notice the difference from the precedence graph in the last lesson: a precedence graph tracks past conflicting operations, while a wait-for graph tracks who is currently blocked waiting for whose lock.
Step through the trace below. Asha (T1) holds lock A and Ravi (T2) holds lock B; the wait-for graph is empty. T1 requests B and blocks, adding edge T1 → T2. Next T2 requests A and blocks, adding edge T2 → T1 and closing a deadlock cycle. The lock manager breaks the deadlock by aborting T2 as the victim, releasing lock B so T1 can grab B, commit, and clear the cycle.
Locking items in a consistent global order (always lock A before B) prevents this cycle, though production apps should still retry transactions aborted as deadlock victims. Remember: 2PL guarantees serializability, not freedom from deadlocks.
@ trace | Asha (T1) and Ravi (T2) contend for locks A and B | Event | T1 (Asha) | T2 (Ravi) | Wait Graph
First locks granted | Holds A | Holds B | None
T1 asks for B | Waiting | Holds B | T1 → T2
T2 asks for A | Waiting | Waiting | Cycle
T2 is rolled back | Acquires B | Aborted | Cycle cleared
### isolation-mvcc | Isolation Levels & MVCC
Locking rows just to let someone read a seat count would stall every browser visitor whenever a passenger checks out. Instead, most modern databases let readers inspect a clean snapshot of earlier committed data while writers append a fresh version alongside it.
Isolation levels define which concurrent changes a transaction is allowed to notice. Multi-Version Concurrency Control (MVCC) keeps older committed row versions chained together (in PostgreSQL, each version stores xmin and xmax transaction-ID stamps) so readers never block writers and writers never block readers. Three classic anomalies describe what weaker levels allow: a dirty read exposes an uncommitted write, a non-repeatable read lets the same row change on a second SELECT, and a phantom adds new matching rows to a repeated range query.
Switch between the three isolation levels in the Pune to Mumbai bus diagram above. The bus starts at v1 (seats = 10). Ravi (T2) checks the count and sees 10. Asha (T1) books 1 seat and commits v2 (seats = 9). Priya (T3) opens checkout after Asha commits and always sees 9. Under Read Committed, each SELECT grabs a fresh snapshot, so Ravi's second SELECT flips from 10 to 9 (a non-repeatable read). Under Repeatable Read, Ravi keeps his starting snapshot and still sees 10 while Priya sees 9. Under Serializable, read and write dependencies are tracked to match some serial order; Ravi reads 10 cleanly here, and conflicting updates would abort and retry.
Isolation level names do not behave identically across every engine, so always check your database documentation. Also watch for write skew under snapshot isolation: two transactions can read the same snapshot, update two *different* rows, and silently break a shared rule (like keeping at least one doctor on call). Blocking write skew requires Serializable isolation or explicit row locking.
! Isolation Levels and Observable Results | Read Uncommitted can allow dirty reads in engines that implement it. Read Committed blocks dirty reads, though two SELECTs can see different committed versions. Repeatable Read keeps previously read rows steady, with phantom behavior varying by engine. Serializable enforces an outcome matching some serial order, and conflicting transactions may have to retry.
! A Real Snapshot Example | In PostgreSQL Read Committed, a second SELECT can see a row committed after the first SELECT began. In PostgreSQL Repeatable Read, the transaction keeps its earlier snapshot, blocking that change during the transaction. Snapshot isolation can still let two transactions update disjoint rows based on an overlapping read.
@ table | Typical behaviors to inspect under concurrent changes | Observation | Example | Cause
Dirty read | See seats 9 then writer aborts | Uncommitted version visible
Non-repeatable read | Same row changes 10 → 9 | Later committed version visible
Phantom | Predicate gains a new booking | Insert enters result set
Stable snapshot | Both scans see the original rows | Snapshot reused

# Crash Recovery
## Logging & Recovery
? Which policy permits an uncommitted page to reach disk? | Steal | Force | No-steal | Steal requires an undo strategy for uncommitted effects.
? Which WAL timing must hold before a dirty page is written? | Its relevant log is durable | Every later log is deleted | The page is already checkpointed twice | The log must lead the data write.
? Why might ARIES redo an update from a loser transaction? | Redo repeats history before undo removes loser effects | It treats every loser as committed | It only redoes pages that never changed | Repeating history reconstructs the crash state first.
### steal-no-force-wal | Steal, No-Force & Write-Ahead Logging
Remember from the Buffer Pool lesson that modified pages live in RAM first before reaching disk. If Asha pays for her Pune to Mumbai bus seat on Page 7 and the server loses power one millisecond after confirming her ticket, anything still sitting only in RAM disappears. Flushing every huge random data page on every commit would crush throughput, so databases need a faster durability promise.
Write-Ahead Logging (WAL) sets one strict rule: append and flush the log record describing a change to durable storage before flushing its modified data page and before telling the client "committed." Two buffer-pool policies decide when dirty pages hit disk. Steal allows writing a dirty page holding uncommitted edits early (which requires undo after a crash). No-force allows committing without immediately flushing all modified data pages (which requires redo after a crash).
Step through the four buttons in the diagram above for Page 7. First, Update in RAM changes Page 7 in memory while the WAL is still pending; no commit is sent yet. Second, Flush WAL & Commit writes both the update and commit records to the durable WAL while Data Page 7 on disk is still old; Asha gets her confirmed ticket right away. Third, click Power Cut: RAM is wiped, leaving disk Page 7 stale, yet recovery replays the committed update from WAL (redo) so Asha's booking survives. Fourth, Flush Page Later shows the background writer eventually copying the new Page 7 to disk.
WAL protects against process crashes and power loss, not losing the entire storage device. If both your data files and WAL log live on one failing disk with no backups or replicas, destroying that disk still destroys your data.
@ trace | Commit a no-force update of page 7 | Event | Log | Page 7 on Disk | Recovery
Update page in buffer | Update pending | Old | No durable commit
Flush update and commit log | Durable commit | Old | Redo required after crash
Flush page later | Durable | New | Redo can recognize page state
### checkpoints-aries | Checkpoints & ARIES Recovery
After a sudden power outage hits a busy bus-booking server, some transactions had already committed while others were halfway through updating pages. Reading the entire log from day one would take forever, and rolling back half-finished writes without tracking progress risks scrambling data if power drops a second time during recovery.
ARIES is the classic three-pass recovery algorithm: Analysis, Redo, and Undo. Every log record and every data page carries a monotonically increasing Log Sequence Number (LSN) so recovery can tell whether a logged change already reached disk. A checkpoint records a recent snapshot of active transactions and dirty pages in the log so recovery starts near the crash instead of from the very beginning. During Undo, ARIES writes Compensation Log Records (CLRs) documenting each rollback step so a second crash during recovery never undoes the same action twice.
Walk through the three passes in the diagram above. At LSN 10, Asha starts T1, updates P1 at LSN 20, and commits at LSN 30. At LSN 40, Ravi starts T2 and updates P2 at LSN 50. Power cuts out at LSN 60. Pass 1 (Analysis) scans forward and marks T1 a winner and T2 a loser while rebuilding the dirty-page table. Pass 2 (Redo) walks forward repeating logged history for both LSN 20 and LSN 50 on any page whose disk pageLSN is older than the record LSN, recreating the exact crash state. Pass 3 (Undo) walks backward through loser T2 only, reversing LSN 50 and appending CLR LSN 70 while keeping Asha's committed T1 update intact.
Do not assume a checkpoint always flushes every dirty page and deletes old logs. Modern fuzzy checkpoints record lightweight metadata without freezing the database, and old WAL segments stay around until recovery, active transactions, and replicas no longer need them.
@ trace | Recover with T1 (Asha) committed and T2 (Ravi) active at crash | Event | T1 (Asha) | T2 (Ravi) | Action
Analysis | Winner | Loser | Rebuild transaction and dirty-page state
Redo | Repeat if needed | Repeat if needed | Restore logged history
Undo | Keep effects | Roll back effects | Record compensation
`)
