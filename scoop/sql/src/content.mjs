import { readCourse } from '../../packages/core/src/course-data.mjs'

export const sqlGroups = readCourse(`
# SQL Foundations
## Language & Structure
? Which family includes CREATE TABLE? | DDL | DML | TCL | CREATE changes the schema.
? Which clause ordinarily filters grouped results? | HAVING | FROM | WHERE | HAVING can test an aggregate.
? Why is WHERE the wrong place for COUNT(*) > 1 over each department? | WHERE filters individual input rows before aggregation | WHERE only accepts string equality predicates | GROUP BY discards every row accepted by WHERE | The group count is produced after input filtering.
+ Create a temporary staff table, insert Ada, and display the row. | CREATE TEMP TABLE staff (name TEXT); | CREATE TEMP TABLE staff (name TEXT); INSERT INTO staff VALUES ('Ada'); SELECT name FROM staff;
+ Keep support salaries above 70000, then count how many rows remain. | SELECT COUNT(*) FROM employees; | SELECT COUNT(*) AS n FROM employees WHERE department_id=30 AND salary>70000;
### ddl-dml-dcl-tcl | DDL, DML, DCL & TCL
Picture setting up a tiny staff roster from scratch: first you build the empty staff table, then you hire Ada and add her row, next you restrict who is allowed to read payroll, and finally you undo a mistaken edit before it becomes permanent. Every single one of those actions talks to the database, yet each one asks the database to do a very different job.
SQL commands are grouped into four everyday families by what they change. DDL (Data Definition Language) creates or reshapes the containers themselves, like tables and indexes. DML (Data Manipulation Language) reads or edits the rows inside those containers (some textbooks split read-only SELECT into its own DQL group). DCL (Data Control Language) decides who is allowed to access what, and TCL (Transaction Control Language) bundles changes together so they either all save or all vanish together.
Start the workflow with CREATE TABLE staff (name TEXT), a DDL command that defines the shape of the table without adding any people yet. Next, INSERT INTO staff VALUES ('Ada') is DML because it places Ada's row inside that table. On a shared database server, GRANT SELECT ON staff TO analyst is DCL, giving an analyst permission to read rows (SQLite runs inside a single file, so it relies on operating-system file permissions instead of server GRANT commands). Finally, ROLLBACK is TCL, throwing away uncommitted work in the current transaction.
These four labels describe a command's intent, not a rigid rule across every database engine. In a classic interview trap, candidates assume ROLLBACK undoes every command, but in engines like MySQL and Oracle, DDL statements like DROP TABLE or ALTER TABLE implicitly commit right away and cannot be rolled back, whereas SQLite and PostgreSQL do let you roll back most DDL inside a transaction.
@ table | Four command families in one employee workflow | Family | Example | Effect
DDL | CREATE TABLE staff (name TEXT) | Schema object
DML | INSERT INTO staff VALUES ('Ada') | New row
DCL | GRANT SELECT ON staff TO analyst | Server permission
TCL | ROLLBACK | Discard transaction work
### sql-logical-order | SQL Logical Query Order
Imagine you want to know which salespeople in the orders table have more than one big order (over 100), sorted from busiest to quietest. You write SELECT at the very top of your query, yet the database cannot pick or sort final columns until it has actually found the rows, filtered out small orders, and grouped them by employee.
SQL runs through a query in a fixed conceptual pipeline called logical query processing order, where each clause hands its output to the next. First FROM loads the source table, then WHERE filters individual rows, GROUP BY bundles matching rows into one group per key, HAVING filters whole groups, SELECT chooses and names the output columns, and finally ORDER BY sorts the finished rows.
Trace our six rows in orders step by step. FROM orders brings in all 6 rows (101 through 106). WHERE amount > 100 drops Ben's 80 (order 103) and Dee's 60 (order 105), leaving 4 rows: 101, 102, 104, and 106. Next, GROUP BY employee_id clusters those 4 rows into 3 employee groups: Ben (2) has 1, Chi (3) has 2, and Dee (4) has 1. HAVING COUNT(*) > 1 discards groups of size 1, leaving only Chi (employee 3, count 2). Then SELECT employee_id, COUNT(*) AS count projects that single summary row, and ORDER BY count DESC presents the final ordered result.
Logical order explains one of the most common SQL errors: referencing a SELECT alias inside WHERE fails because WHERE executes before SELECT even creates the alias. By contrast, ORDER BY runs last, so sorting by count works, and behind the scenes, the database optimizer is still free to reorder the actual physical steps as long as it produces the exact same answer.
@ trace | Orders above 100 by employee | Event | Rows or Groups | Kept
FROM orders | 6 order rows | All initial orders
WHERE amount > 100 | 4 order rows | 101, 102, 104, 106
GROUP BY employee_id | 3 employee groups | 2:1, 3:2, 4:1
HAVING COUNT(*) > 1 | 1 group | 3:2
SELECT employee_id, COUNT(*) AS count | 1 projected row | employee_id=3, count=2
ORDER BY count DESC | 1 ordered row | 3:2

# Querying & Filtering
## Filtering
? How does WHERE treat UNKNOWN? | The row is excluded | It behaves as TRUE | The row is counted twice | WHERE keeps rows only when its test is true.
? Which test finds absent department IDs? | department_id IS NULL | department_id = NULL | department_id <> NULL | IS NULL is the null predicate.
? Why can DISTINCT on two columns return more rows than DISTINCT on one? | Uniqueness applies to the selected pair | It adds a duplicate for every input | The second column is ignored | Different pairs can share the first value.
+ Return distinct non-null department IDs in ascending order. | SELECT department_id FROM employees; | SELECT DISTINCT department_id FROM employees WHERE department_id IS NOT NULL ORDER BY department_id;
+ Show each employee and a display department ID of 0 for unassigned employees. | SELECT name, department_id FROM employees; | SELECT name, COALESCE(department_id, 0) AS display_department FROM employees ORDER BY id;
### select-distinct-where | SELECT, DISTINCT, WHERE & Operators
Suppose HR asks for a clean list of department IDs where at least one employee earns 95,000 or more, and they do not want the same department printed twice just because two high earners work there. Ada and Chi are both in department 10, while Ben and Dee are both in department 20, so you want to filter first and then collapse repeated department IDs.
In SQL, SELECT chooses which columns or expressions appear in the output, WHERE keeps only the individual rows that pass a true/false test (a predicate), and DISTINCT removes duplicate rows from the finished result. Combining those three clauses lets you narrow down a big table to only the unique answers you asked for.
Walk through our six employees rows: their department IDs start as 10, 20, 10, 20, 30, NULL. Applying WHERE salary >= 95000 drops Eli (75,000) and Gia (72,000), keeping Ada (120,000), Ben (95,000), Chi (100,000), and Dee (95,000). Their department IDs are 10, 20, 10, 20. Finally, SELECT DISTINCT department_id collapses those four rows into just two unique values: 10 and 20.
A classic mistake is assuming DISTINCT applies only to the column sitting right next to it. In reality, DISTINCT checks the entire projected row, so SELECT DISTINCT department_id, name keeps Ada, Ben, Chi, and Dee as four separate rows because each (department_id, name) pair is unique. Also remember to add ORDER BY whenever display order matters, because DISTINCT alone does not promise a sorted output.
@ trace | Employees with salary at least 95,000 | Event | Rows | Department Values
Read employees | Six | 10, 20, 10, 20, 30, NULL
Filter salary | Ada, Ben, Chi, Dee | 10, 20, 10, 20
Project DISTINCT | Two values | 10 and 20
### null-three-valued-logic | NULL & Three-Valued Logic
Gia just joined the company and has not been assigned to a department yet, so her department_id is blank. Later, you run a report asking for everyone not in Engineering using WHERE department_id <> 10, and you are surprised when Gia silently vanishes from the list right alongside Ada and Chi.
In SQL, a missing or not-applicable value is stored as NULL, and comparing anything to NULL with =, <>, or < does not produce true or false. Instead, SQL uses three-valued logic, meaning every condition evaluates to TRUE, FALSE, or UNKNOWN. WHERE keeps a row only when its condition evaluates strictly to TRUE, so UNKNOWN rows are quietly dropped. To test for missingness explicitly, use IS NULL (or IS NOT NULL), and use COALESCE(col, fallback) when you want to swap in the first non-NULL value for display.
Watch the table below test department_id <> 10 against three rows. For Ada (10), 10 <> 10 is FALSE, so she is excluded. For Ben (20), 20 <> 10 is TRUE, so he is kept. For Gia (NULL), NULL <> 10 evaluates to UNKNOWN, so WHERE drops her too. To keep Gia alongside Sales and Support, write WHERE department_id <> 10 OR department_id IS NULL.
That same UNKNOWN rule fuels a famous interview bug with NOT IN: if the list inside NOT IN (10, NULL) contains even a single NULL, every comparison produces UNKNOWN and the entire query returns zero rows. Also watch your counts, COUNT(department_id) skips Gia's NULL and returns 5, whereas COUNT(*) counts every row and returns 6.
@ table | Compare a department_id against 10 | Input | Predicate <> 10 | WHERE Keeps?
10 | FALSE | No
20 | TRUE | Yes
NULL | UNKNOWN | No

## Sorting & Paging
? Which clause guarantees result order? | ORDER BY | LIMIT | WHERE | LIMIT alone has no stable ordering guarantee.
? Why add id after hired_on in a paging sort? | It breaks ties deterministically | It erases the dates | It removes the need for paging | A unique tie-breaker stabilizes the cursor.
? What is a keyset cursor based on? | The last returned sort keys | The number of rows in the whole database | The SQL file name | The next query selects rows after the previous key.
+ Return the next two rows after skipping the first two in hired_on, id order. | SELECT id, name, hired_on FROM employees ORDER BY hired_on, id; | SELECT id, name, hired_on FROM employees ORDER BY hired_on, id LIMIT 2 OFFSET 2;
+ Return the next two hires after the cursor (2024-02-15, 3). | SELECT id, name, hired_on FROM employees; | SELECT id, name, hired_on FROM employees WHERE (hired_on, id) > ('2024-02-15', 3) ORDER BY hired_on, id LIMIT 2;
### order-limit-offset | ORDER BY, LIMIT & OFFSET
An admin dashboard shows employees two at a time, ordered from earliest hire to newest. Ada joined in 2023-01-10, Ben in 2023-03-01, Chi in 2024-02-15, and then Dee and Eli were both hired on the exact same day (2024-06-01) before Gia arrived in 2025-01-10. Without a rule for breaking that tie, page 2 and page 3 could swap Dee and Eli between clicks.
ORDER BY tells SQL the exact sequence you want rows returned in, LIMIT caps how many rows a single query returns, and OFFSET skips a fixed number of rows before starting that cap. Together, ORDER BY ... LIMIT ... OFFSET ... slices a sorted result into numbered pages, and adding a unique column like id at the end of ORDER BY ensures tied rows always stay in a fixed order.
Follow our three pages with ORDER BY hired_on, id and LIMIT 2. With OFFSET 0, SQL skips nothing and returns Ada and Ben. With OFFSET 2, it skips Ada and Ben and returns Chi and Dee, Dee comes before Eli because her id (4) is smaller than Eli's (5). With OFFSET 4, it skips the first four hires and finishes with Eli and Gia.
Two real-world headaches make large OFFSET fragile in production. First, databases usually still have to walk past and discard all skipped rows, so OFFSET 100000 gets noticeably slower than OFFSET 0. Second, if a new employee is inserted or deleted before the page you are reading, every later row shifts and the user can see a duplicate or skip a person entirely.
@ table | Two rows per page sorted by hired_on then id | LIMIT | OFFSET | Result
2 | 0 | Ada, Ben
2 | 2 | Chi, Dee
2 | 4 | Eli, Gia
### keyset-pagination | Keyset Pagination
Imagine scrolling through the company directory after page 1 ends on Ben (2023-03-01, id 2). Instead of telling the database "skip 2 rows and hope nobody got hired in the meantime," you simply tell it "hand me the next 2 people who come strictly after Ben." Even if someone gets inserted at the start of the list, your next page picks up right where you left off.
Keyset pagination (also called cursor pagination) asks for rows that come after or before the sort-key values of the last row you already saw, rather than skipping a row count with OFFSET. Because the database can jump straight to that key value using an index (instead of counting and throwing away thousands of earlier rows) keyset paging stays fast even deep in a large table.
Trace our six employees sorted by ORDER BY hired_on, id in pages of LIMIT 2. The first call has no cursor yet and returns Ada and Ben. Using Ben's key as the cursor, the next query filters WHERE (hired_on, id) > ('2023-03-01', 2) and returns Chi and Dee. Using Dee's key (2024-06-01, 4), the third query filters WHERE (hired_on, id) > ('2024-06-01', 4) and cleanly returns Eli (same hire date, higher id 5) followed by Gia.
Notice the trade-off: keyset pagination gives you rock-solid "Next / Previous" scrolling, not instant jumping to "Page 47," because you need the previous page's last row key to build the cursor. Also keep your sort directions aligned when comparing tuples, if one column is DESC and the tie-breaker is ASC, a single (a, b) > (?, ?) row comparison will not match the sort order.
@ trace | Advance through the hires using a cursor | Event | Cursor | Next Rows
Begin | Before first row | Ada, Ben
After Ben | 2023-03-01, 2 | Chi, Dee
After Dee | 2024-06-01, 4 | Eli, Gia

# Joins & Set Operations
## Joins
? What does INNER JOIN return for an unassigned employee? | No row for that employee when joining by department ID | A row with a synthetic department | Every department | The employee has no matching key.
? What does LEFT JOIN preserve? | Every left row, padding unmatched right columns with NULL | Every right row only | Only rows where both sides match | The left input is preserved.
? Why alias both references in a self join? | To distinguish the employee row from its manager row | To copy data physically | To suppress all duplicates | Each alias gives the same table a separate role.
+ List employee names and department names, retaining Gia. | SELECT e.name, d.name FROM employees e JOIN departments d ON d.id=e.department_id; | SELECT e.name, d.name AS department FROM employees e LEFT JOIN departments d ON d.id=e.department_id ORDER BY e.id;
+ Display each employee with the name of their manager, if one is assigned. | SELECT e.name, e.manager_id FROM employees e; | SELECT e.name, m.name AS manager FROM employees e LEFT JOIN employees m ON m.id=e.manager_id ORDER BY e.id;
### inner-cross-join | INNER JOIN & CROSS JOIN
Most of the time you want to pair each employee with their real department, so Ada gets Engineering and Ben gets Sales, while Gia is left out because she has no department ID yet. Occasionally, though, HR needs every single employee paired with every single department to build a blank access-review checklist.
An INNER JOIN matches rows from two tables where a join condition is true and drops any row that has no partner on the other side. A CROSS JOIN skips the matching condition entirely and produces the Cartesian product, meaning every row from the left table is paired with every row from the right table, multiplying the row counts together.
Compare the two counts on our dataset. With employees INNER JOIN departments ON d.id = e.department_id, five employees match a department (Ada, Ben, Chi, Dee, and Eli), while Gia (department_id is NULL) and Operations (id 40, no staff) are dropped, so the result has 5 rows. With employees CROSS JOIN departments, all 6 employees pair with all 4 departments, producing 6 × 4 = 24 rows.
In production, accidentally forgetting a join condition turns an intended lookup into a silent row explosion, multiplying a million-row table by even a hundred rows creates a hundred million rows fast. Treat any sudden jump in row counts after a join as a red flag that a join predicate is missing or matching too broadly.
@ table | Employee and department pair counts | Operation | Rule | Rows
INNER JOIN | Match department IDs | 5
CROSS JOIN | All six times four | 24
### outer-joins | LEFT, RIGHT & FULL OUTER JOIN
Look at two lonely rows in our company tables: Gia in employees has no department yet, and Operations (id 40) in departments has no employees yet. An INNER JOIN quietly hides both of them, so depending on which report you are writing, you have to tell SQL which side of the join deserves to survive even without a match.
Outer joins keep unmatched rows from one or both tables and fill the missing columns from the opposite table with NULL. A LEFT OUTER JOIN preserves every row from the left table, a RIGHT OUTER JOIN preserves every row from the right table, and a FULL OUTER JOIN preserves unmatched rows from both sides. (The keyword OUTER is optional, so people usually write LEFT JOIN.)
Trace employees joined to departments on d.id = e.department_id. All three outer joins keep the 5 matched employee–department pairs. Beyond that, LEFT JOIN preserves Gia (with NULL for department name) and excludes Operations; RIGHT JOIN preserves Operations (with NULL for employee columns) and excludes Gia; and FULL JOIN preserves both Gia and Operations.
The single most famous LEFT JOIN bug happens when you filter the right-side table inside WHERE, for example, WHERE d.name = 'Sales'. Because Gia's padded d.name is NULL, WHERE throws her away and silently turns your LEFT JOIN back into an INNER JOIN. Put conditions that define eligible matches inside the ON clause instead, so preserved unmatched rows stay in the result.
@ trace | Match employees to departments by ID | Join | Gia | Operations
LEFT | Preserved | Excluded
RIGHT | Excluded | Preserved
FULL | Preserved | Preserved
### self-join | Self Join
If you want to know who Chi reports to, you do not open a separate managers table, managers are employees too! Ada (id 1) and Chi (id 3) live in the very same employees table, linked only by Chi's manager_id pointing back to Ada's id.
A self join joins a table to itself by referencing the same table twice under two different aliases (short temporary names). Each alias lets the query treat one copy of the table as one role (such as "the employee") and the other copy as a second role (such as "the manager") so SQL knows which side's columns you mean.
Read the example query as two roles: alias e for the employee and alias m for the manager, connected with LEFT JOIN employees m ON m.id = e.manager_id. For Chi (manager_id 1), m matches Ada and shows Ada. For Dee (manager_id 2), m matches Ben and shows Ben. For Ada (manager_id is NULL), using LEFT JOIN ensures Ada is not dropped, she stays in the list with NULL as her manager.
Remember that one self join climbs only a single step up the org chart: it tells you Chi's direct boss (Ada), not her boss's boss or a whole reporting chain of unknown depth. Whenever you need to walk an arbitrary number of levels (like org charts or category trees) reach for a recursive CTE instead.
@ table | One edge in the reporting hierarchy | Employee | Manager ID | Manager
Chi | 1 | Ada
Dee | 2 | Ben
Ada | NULL | NULL

## Set Operations
? Which SQL operator preserves duplicates from both inputs? | UNION ALL | UNION | EXCEPT | UNION ALL concatenates rows without duplicate elimination.
? Is EXCEPT symmetric? | No, reversing inputs can change the result | Yes, order never matters | Only when SELECT lacks an ORDER BY | It keeps rows from the left absent from the right.
? Why might UNION rather than UNION ALL need extra work? | It has to identify duplicates | It reads only one input | It always requires more columns | Duplicate elimination can use a sort or hash structure.
+ Combine names of department 10 employees and people earning at least 100000, showing duplicates once. | SELECT name FROM employees; | SELECT name FROM employees WHERE department_id=10 UNION SELECT name FROM employees WHERE salary>=100000 ORDER BY name;
+ Find department IDs with no assigned employees. | SELECT id FROM departments; | SELECT id FROM departments EXCEPT SELECT department_id FROM employees WHERE department_id IS NOT NULL;
### union-union-all | UNION vs UNION ALL
Suppose HR pulls two lists of names from employees: everyone in Engineering (Ada and Chi), and everyone earning at least 100,000 (also Ada and Chi). Now you want to stack those two lists into one combined list, and decide whether Ada and Chi should show up once each or twice each.
UNION and UNION ALL are set operators that stack the rows from two compatible SELECT queries vertically on top of each other. UNION checks for duplicate rows across the combined result and removes repeats, while UNION ALL simply appends every row from both queries as-is, preserving duplicates.
Compare both operators on our Engineering list and high-salary list. Because both queries emit Ada and Chi, UNION eliminates the overlap and returns just 2 rows: Ada, Chi. UNION ALL skips duplicate removal and returns all 4 rows: Ada, Chi, Ada, Chi. When a query selects multiple columns, SQL checks equality across the entire row, not just the first column.
Always default to UNION ALL when you know duplicates are impossible or harmless, UNION forces the database to sort or hash the combined result just to spot duplicates, which costs extra memory and CPU. Also make sure both queries project the same number of columns with compatible types in the same order, and place any final ORDER BY at the very end of the combined query.
@ trace | Combine Engineer and high-salary lists | Operator | Result Multiset | Rows
UNION | Ada, Chi | 2
UNION ALL | Ada, Chi, Ada, Chi | 4
### intersect-except | INTERSECT & EXCEPT
Picture two rosters taped to a whiteboard: Sales staff (Ben and Dee), and everyone who owns at least one order (Ben, Chi, and Dee). You want to answer two quick questions without writing a join: which Salespeople have closed an order, and which order owners sit outside Sales?
INTERSECT and EXCEPT compare the full row outputs of two compatible SELECT queries. INTERSECT returns only the rows that appear in both queries (the overlap). EXCEPT (called MINUS in Oracle) takes the rows from the first query and removes any row that also appears in the second query (the difference).
Check all three expressions in the table below. Sales INTERSECT Owners keeps the shared names: Ben, Dee. Owners EXCEPT Sales starts with Ben, Chi, Dee and removes Ben and Dee, leaving Chi. Flipping the order to Sales EXCEPT Owners asks which Salespeople have zero orders, and since both Ben and Dee have orders, the result is empty.
Notice that unlike UNION and INTERSECT, EXCEPT is not symmetric: swapping the left and right queries completely changes the answer. Also watch out for comparing people by name alone in real apps, two different employees named "Alex" would collide under INTERSECT or EXCEPT, so include a unique id whenever identity matters.
@ table | Compare Sales and order owners | Expression | Result
Sales INTERSECT Owners | Ben, Dee
Owners EXCEPT Sales | Chi
Sales EXCEPT Owners | Empty

# Aggregations & Grouping
## Aggregates
? Which count includes rows whose target column is NULL? | COUNT(*) | COUNT(target_column) | SUM(target_column) | COUNT(*) counts rows independent of a column value.
? Which clause filters groups using SUM? | HAVING | WHERE | FROM | Aggregate values exist after grouping.
? Why can joining two one-to-many lists inflate SUM? | The join can duplicate each input fact across several pairs | SUM always rounds up | GROUP BY hides all join rows | Aggregate at the right grain before combining facts.
+ Find the total order amount for each employee ID. | SELECT employee_id, amount FROM orders; | SELECT employee_id, SUM(amount) AS total FROM orders GROUP BY employee_id ORDER BY employee_id;
+ Keep employee groups whose total order amount is at least 250. | SELECT employee_id, SUM(amount) FROM orders GROUP BY employee_id; | SELECT employee_id, SUM(amount) AS total FROM orders GROUP BY employee_id HAVING SUM(amount)>=250 ORDER BY total DESC;
### aggregate-functions | COUNT, SUM, AVG, MIN & MAX
Ben has two orders in the orders table: order 101 for 120 and order 103 for 80. Instead of reading every individual line item on a dashboard, his manager wants a single summary line answering how many orders he placed, how much he sold in total, his average order size, and his smallest and largest orders.
Aggregate functions collapse multiple rows into a single summary value. COUNT counts rows (or non-NULL values in a column), SUM adds values together, AVG computes the mean, MIN finds the lowest value, and MAX finds the highest. Except for COUNT(*), all standard aggregates quietly ignore NULL values instead of turning the answer into NULL.
Run all five functions over Ben's two amounts (120 and 80). COUNT(*) returns 2 rows, SUM(amount) adds 120 + 80 to get 200, AVG(amount) divides 200 / 2 to get 100, MIN(amount) picks 80, and MAX(amount) picks 120. If an input set happens to be completely empty (zero matching rows), COUNT(*) returns 0, whereas SUM, AVG, MIN, and MAX return NULL.
Watch out for a subtle bug called fan-out before you aggregate: if you join employees to both orders and another multi-row table (like support_tickets), each order row can get duplicated across multiple tickets and silently inflate SUM(amount). Always check what one row represents (the row grain) before summing across joined tables.
@ table | Aggregate order amounts 120 and 80 | Function | Result
COUNT(*) | 2
SUM(amount) | 200
AVG(amount) | 100
MIN(amount) | 80
MAX(amount) | 120
### group-by-having | GROUP BY, WHERE & HAVING
Suppose Sales wants a leaderboard of employees whose big orders (amount at least 100) add up to 250 or more. Here you have two completely different filters: one checks each individual order (amount >= 100) before grouping, and the other checks each employee's summed total (SUM(amount) >= 250) after grouping.
GROUP BY bundles rows that share the same key value so an aggregate like SUM or COUNT runs separately for each group. WHERE runs before grouping to discard unwanted individual rows, whereas HAVING runs after grouping to discard whole groups based on their aggregate result.
Watch the six orders rows move through those three stages. First, WHERE amount >= 100 removes Ben's 80 and Dee's 60, leaving four qualifying orders (120, 220, 220, 170). Next, GROUP BY employee_id builds three employee totals: Ben (2) has 120, Chi (3) has 220 + 170 = 390, and Dee (4) has 220. Finally, HAVING SUM(amount) >= 250 drops Ben and Dee, leaving only Chi (3: 390).
Never put a row-level filter in HAVING when it belongs in WHERE, filtering early drops unneeded rows before the database spends work grouping them. Also remember the classic GROUP BY rule: any ungrouped column in SELECT must sit inside an aggregate function like SUM or MAX, or SQL engines like PostgreSQL will reject the query as ambiguous.
@ trace | Total orders above the row threshold | Event | Input | Result
WHERE amount >= 100 | Six orders | Four qualifying orders
GROUP BY employee_id | Four qualifying orders | 2:120, 3:390, 4:220
HAVING SUM(amount) >= 250 | Three groups | 3:390

# Subqueries, CTEs & Window Functions
## Subqueries & CTEs
? What result shape does a scalar subquery provide? | A single value | An arbitrary table of named columns | A list that must have duplicates | A scalar subquery is used as one expression value.
? What stops a well-formed recursive CTE? | Its recursive term eventually emits no new rows | ORDER BY in an unrelated query | Taking any table lock | The recursion needs a stopping condition.
? What makes a subquery correlated? | It references a column from an outer row | It has two columns | It uses a GROUP BY | The inner expression depends on the outer context.
+ List employees who have at least one order using EXISTS. | SELECT name FROM employees e; | SELECT name FROM employees e WHERE EXISTS (SELECT 1 FROM orders o WHERE o.employee_id=e.id) ORDER BY e.id;
+ Walk the manager chain starting at Chi, including Chi. | SELECT id, name, manager_id FROM employees WHERE id=3; | WITH RECURSIVE chain(id,name,manager_id) AS (SELECT id,name,manager_id FROM employees WHERE id=3 UNION ALL SELECT e.id,e.name,e.manager_id FROM employees e JOIN chain c ON e.id=c.manager_id) SELECT name FROM chain;
### scalar-multi-correlated | Scalar, Multi-Row & Correlated Subqueries
Sometimes one query needs a helper question tucked inside it: compare every employee's salary to the company average, check whether an employee's ID appears in the list of order owners, or ask for each employee row individually whether that specific person has placed at least one order.
A subquery is simply a SELECT query nested inside another query, and it comes in three common shapes. A scalar subquery returns one single value (one row, one column) so it can sit right next to > or =. A multi-row subquery returns a column of values used with operators like IN. A correlated subquery depends on a column from the outer query row, so conceptually, it gets re-evaluated for each outer row.
Look at the three examples over our sample dataset in the table below. Computing (SELECT AVG(salary) FROM employees) produces one scalar number you can compare with salary > (...). Querying SELECT employee_id FROM orders emits the multi-row set 2, 3, 4, which works with WHERE id IN (...). And WHERE EXISTS (SELECT 1 FROM orders o WHERE o.employee_id = e.id) is correlated because e.id comes from the outer employees row, returning true for Chi (and Ben and Dee) as soon as one matching order is found.
Watch out for two classic gotchas. First, if a scalar subquery unexpectedly returns two or more rows, strict engines crash with a runtime error (and SQLite silently grabs just the first row, hiding the bug). Second, people often fear correlated EXISTS will always be slow, modern optimizers routinely rewrite EXISTS into a fast semi-join that stops scanning on the very first match.
@ table | Three uses of a subquery over the sample dataset | Form | Example Result | Used By
Scalar | AVG salary | Comparison operator
Multi-row | IDs 2, 3, 4 | IN
Correlated | True for Chi | EXISTS
### ctes-recursion | CTEs & Recursive CTEs
Earlier we saw that a single self join can only jump one step up the org chart, from Chi to Ada. But real company hierarchies can be three, ten, or fifty levels deep, and you should not have to copy-paste ten self joins just to walk from a junior engineer up to the CEO.
A CTE (Common Table Expression) introduced with WITH gives a temporary, named result set to a subquery so a complex query reads neatly top to bottom. A recursive CTE goes one step further: it pairs a starting query (the anchor term) with a self-referencing step (the recursive term) joined by UNION ALL, repeating until a round produces zero new rows.
Follow WITH RECURSIVE chain starting at Chi (id 3). The anchor emits one row: Chi, id 3, manager_id 1. On the first recursive step, SQL joins employees onto chain where e.id = c.manager_id, matching manager_id 1 to Ada (id 1, manager_id NULL). On the next iteration, it looks for an employee whose id matches NULL (finds zero rows) and stops automatically.
In real-world data, a bad edit where A manages B and B manages A creates an endless loop that will run until the database hits a recursion limit or runs out of memory. Protect production recursive CTEs with a depth counter (like depth < 20) or cycle detection whenever the graph is not guaranteed to be a clean tree.
@ trace | Follow Chi's manager chain | Event | Current Row | Next Manager
Anchor | Chi, id 3 | 1
Recursive join | Ada, id 1 | NULL
Next iteration | No rows | Stop

## Window Functions
? What does a window function preserve that GROUP BY commonly collapses? | Individual input rows | Only duplicate columns | Foreign key references in the result | A window adds a value per row.
? Which ranking function gives dense tie ranks with no gaps? | DENSE_RANK | ROW_NUMBER | RANK | Dense ranking advances once per distinct group.
? Why use a unique tie-break for a row-by-row running sum? | Peer order needs to be deterministic | The sum must reset every row | PARTITION BY cannot work with ties | An ordered ROWS frame depends on row sequence.
+ Rank employees by descending salary, sharing a rank on equal salary. | SELECT name, salary FROM employees; | SELECT name, salary, RANK() OVER (ORDER BY salary DESC) AS salary_rank FROM employees ORDER BY salary DESC, id;
+ Show a running order total per employee in date and ID order. | SELECT id, employee_id, amount FROM orders; | SELECT id, employee_id, amount, SUM(amount) OVER (PARTITION BY employee_id ORDER BY placed_on, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total FROM orders ORDER BY employee_id, placed_on, id;
### over-partition | OVER & PARTITION BY
With GROUP BY, asking for Engineering's average salary collapses Ada and Chi down into a single summary row, losing their names and individual salaries. What if HR wants to show Ada and Chi side by side with their department's average salary right next to them, so everyone can see how far above or below average they sit?
A window function computes an aggregate or ranking across a related set of rows (called a window) without collapsing the output into one row per group. The OVER (...) clause turns a function into a window function, and PARTITION BY inside OVER divides the rows into separate mini-groups (like departments) while still returning every original row.
Look at Engineering (department_id = 10), which has Ada (120,000) and Chi (100,000). Writing AVG(salary) OVER (PARTITION BY department_id) groups Ada and Chi together behind the scenes, calculates (120000 + 100000) / 2 = 110000, and stamps 110000 onto both Ada's row and Chi's row while keeping each person's name and salary intact.
Do not confuse the ORDER BY inside OVER (...) with the ORDER BY at the very end of the query: the one inside OVER only controls how the window sees rows, while the outer ORDER BY controls the display order of your final result. Also remember that WHERE runs before window functions, so you cannot filter on a window function inside WHERE, wrap it in a CTE or subquery first.
@ table | Keep names while showing the Engineering average | Name | Salary | Department Average
Ada | 120000 | 110000
Chi | 100000 | 110000
### rank-dense-row-number | ROW_NUMBER, RANK & DENSE_RANK
Look at our top five salaries: Ada earns 120,000, Chi earns 100,000, Ben and Dee are tied at 95,000, and Eli earns 75,000. That tie between Ben and Dee forces a design choice: should they get different numbers, share 3 and skip 4 (like Olympic medals), or share 3 and give Eli 4?
SQL gives you three ranking window functions to handle ties differently. ROW_NUMBER() assigns every single row a unique sequential integer (1, 2, 3, 4, 5) with no ties ever. RANK() gives tied rows the same rank and skips numbers after a tie (1, 2, 3, 3, 5). DENSE_RANK() gives tied rows the same rank with zero gaps (1, 2, 3, 3, 4).
Compare all three columns in the table below using OVER (ORDER BY salary DESC). Ada gets 1, 1, 1 and Chi gets 2, 2, 2 under every function. When Ben and Dee tie at 95,000, ROW_NUMBER gives them 3 and 4 (add id as a tie-breaker so Ben reliably gets 3), while both RANK and DENSE_RANK give them 3. Then Eli arrives at 75,000: RANK jumps past 4 to give him 5, while DENSE_RANK keeps going smoothly with 4.
Here is a classic interview trap: adding id inside RANK() OVER (ORDER BY salary DESC, id) breaks the tie before RANK runs, quietly turning RANK and DENSE_RANK into ROW_NUMBER! Keep ORDER BY salary DESC inside OVER to preserve tied peers, and put salary DESC, id only in the outer ORDER BY to keep display order consistent.
@ table | Ranking the leading salaries | Name | ROW_NUMBER | RANK | DENSE_RANK
Ada | 1 | 1 | 1
Chi | 2 | 2 | 2
Ben | 3 | 3 | 3
Dee | 4 | 3 | 3
Eli | 5 | 5 | 4
### lag-lead-running-totals | LAG, LEAD & Running Totals
Finance opens Ben's two orders in date order: order 101 for 120 on 2025-01-05, followed by order 103 for 80 on 2025-01-12. Next to each order, they want to see the previous order amount, the next order amount, and Ben's running cumulative total up to that point, all without writing a messy self join.
LAG() and LEAD() are window functions that peek backward or forward to a neighboring row inside the same ordered partition. To compute a running total with SUM(...) OVER (...), you can define a window frame (the slice of rows included in that row's calculation) using ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, meaning "from the very first row in this partition up to the current row."
Trace Ben (employee_id = 2) ordered by placed_on, id. On order 101 (120), there is no earlier order so LAG is NULL, LEAD peeks ahead to 80, and the running total is 120. On order 103 (80), LAG peeks back to 120, there is no later order so LEAD is NULL, and the running total adds 120 + 80 to reach 200.
Be careful with SQL's default window frame when you leave it out: most databases default to RANGE instead of ROWS. RANGE groups rows that share the exact same sort value into peers and sums them all at once, so two orders on the same date would jump together instead of stepping row by row. Spell out ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW (with a unique tie-breaker like id) whenever you want a true row-by-row running total.
@ trace | Employee 2, ordered by date then ID | Order | Amount | LAG | LEAD | Running Total
101 | 120 | NULL | 80 | 120
103 | 80 | 120 | NULL | 200

# Performance & Real-World SQL
## Optimization & Objects
? What can EXPLAIN help identify? | Whether a query uses an index or a scan | The exact row values stored in a table | Whether a foreign key is declared UNIQUE | It shows the planned access operations.
? What does a regular view usually store? | A query definition | An independent copy of every result row | A lock on every base table forever | A standard view is evaluated through its underlying query.
? Why should a trigger's behavior be tested inside transactions? | Its changes are part of the statement's transactional effects | Trigger changes always commit independently | It disables constraints globally | Side effects must obey commit and rollback behavior.
+ Create an index on orders(employee_id), then inspect the matching query plan. | EXPLAIN QUERY PLAN SELECT * FROM orders WHERE employee_id=3; | CREATE INDEX idx_orders_employee ON orders(employee_id); EXPLAIN QUERY PLAN SELECT * FROM orders WHERE employee_id=3;
+ Update an order inside a transaction, roll it back, then display its original amount. | SELECT amount FROM orders WHERE id=101; | BEGIN; UPDATE orders SET amount=999 WHERE id=101; ROLLBACK; SELECT amount FROM orders WHERE id=101;
### indexes-explain | Indexes & Reading EXPLAIN Plans
When a query like SELECT * FROM orders WHERE employee_id = 3 slows down as a table grows to millions of rows, the database is probably flipping through every single row one by one like reading a whole book just to find one name. Adding an index is like adding a sorted back-of-the-book directory that jumps straight to Chi's orders.
An index is a separate sorted lookup structure (usually a B-tree) built from one or more columns so the database can locate matching rows without scanning the entire table. EXPLAIN (and EXPLAIN QUERY PLAN in SQLite) asks the query planner to reveal the step-by-step access strategy it chose, showing whether it plans a slow full-table scan or a fast index search.
Compare the three plans for employee_id = 3 in the table below. With no secondary index, SQLite reports SCAN orders, meaning it checks every row in the table. After CREATE INDEX idx_orders_employee ON orders(employee_id), the plan switches to SEARCH orders USING INDEX, jumping straight to matching keys. And if the index itself contains every column the query asks for (a covering index), SQLite reports SEARCH USING COVERING INDEX, skipping the extra hop back to the main table entirely.
Indexes are never free: every INSERT, UPDATE, and DELETE has to update the index too, and each index takes extra disk space. Also remember that a query planner can choose to ignore an index on a tiny table or when a query matches most rows anyway, so always verify with EXPLAIN instead of guessing.
@ table | Compare plans for employee_id = 3 | Schema | Example Operation | Interpretation
No secondary index | SCAN orders | Inspect rows
Index on employee_id | SEARCH orders USING INDEX | Find matching keys
Covering index for projection | SEARCH USING COVERING INDEX | Can avoid base-row lookup
### views-triggers-transactions | Views, Triggers & Transactions
Suppose your app frequently prints an order summary per employee, wants to log changes automatically whenever an order amount is edited, and needs to test-update order 101 from 120 to 999 without leaving bad data behind if something goes wrong.
Three everyday SQL objects handle those jobs together. A view is a saved, named query that acts like a virtual table without storing a separate copy of the rows. A trigger is a stored rule that fires automatically when an event like INSERT, UPDATE, or DELETE happens on a table. A transaction wraps one or more statements between BEGIN and either COMMIT (save everything permanently) or ROLLBACK (undo everything back to the start).
Follow the rollback trace on order 101 (amount = 120). Starting with BEGIN opens a transaction while the amount is still 120. Running UPDATE orders SET amount = 999 WHERE id = 101 shows 999 inside your own transaction, though the permanent outcome is still pending. Calling ROLLBACK cleanly cancels the update, restoring 120 as the durable value, and if an AFTER UPDATE audit trigger wrote a log row during that transaction, ROLLBACK erases that audit row right along with it.
Do not assume a regular view caches results for speed, it reruns its underlying query every time you read it (use a materialized view if your engine offers one and you need stored results). Also keep triggers minimal and transparent: hidden side effects make bugs harder to trace, so enforce simple rules like non-negative order amounts directly with CHECK constraints instead.
! Follow a Trigger Through Rollback | Suppose an AFTER UPDATE trigger writes the old and new order amounts to an audit table. Update order 101 from 120 to 999 inside BEGIN. The transaction can see both the new amount and its audit row. ROLLBACK restores amount 120 and rolls back the audit insert as part of the same transaction. COMMIT would retain both changes.
@ trace | Roll back an example update to order 101 | Event | Amount in Transaction | Durable Outcome
BEGIN | 120 | 120
UPDATE amount = 999 | 999 | Pending
ROLLBACK | 120 | 120 retained
`)
