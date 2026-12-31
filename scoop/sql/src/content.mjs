import { readCourse } from '../../packages/core/src/course-data.mjs'

export const sqlGroups = readCourse(`
# SQL Foundations
## Language & Structure
? Which family includes CREATE TABLE? | DDL | DML | TCL | CREATE changes the table structure, not the rows inside it.
? Which clause ordinarily filters grouped results? | HAVING | FROM | WHERE | HAVING runs after GROUP BY so it can test an aggregate.
? Why is WHERE the wrong place for COUNT(*) > 1 over each department? | WHERE filters individual input rows before aggregation | WHERE only accepts string equality predicates | GROUP BY discards every row accepted by WHERE | The group count does not exist yet while WHERE is running.
+ Create a temporary staff table, insert Ada, and display the row. | CREATE TEMP TABLE staff (name TEXT); | CREATE TEMP TABLE staff (name TEXT); INSERT INTO staff VALUES ('Ada'); SELECT name FROM staff;
+ Keep support salaries above 70000, then count how many rows remain. | SELECT COUNT(*) FROM employees; | SELECT COUNT(*) AS n FROM employees WHERE department_id=30 AND salary>70000;
### ddl-dml-dcl-tcl | DDL, DML, DCL & TCL
Start with one staff member, Ada, who helps manage a small chain of neighbourhood kirana shops. Before you can record her sales or any kirana shop orders, the database needs a table to hold her name. After that, you have to add her row, decide who is allowed to read it, and choose whether to save or undo the change.
SQL groups its commands into four families based on what they change. A column defines one field, and a row stores one record. Data definition language (DDL) creates or reshapes tables. Data manipulation language (DML) reads, adds, updates, or deletes rows. Data control language (DCL) manages user permissions. Transaction control language (TCL) permanently saves or discards a batch of pending changes.
Trace Ada's row through all four families. First, CREATE TABLE staff (name TEXT) is DDL because it defines the table shape while leaving zero rows inside. Next, INSERT INTO staff VALUES ('Ada') is DML because it adds Ada's record. On a shared server, GRANT SELECT ON staff TO analyst is DCL, letting an analyst read the table without editing it (SQLite lives in a single file, so it uses operating-system file permissions instead of GRANT). Finally, ROLLBACK is TCL because it throws away uncommitted work inside the current transaction and leaves the table without Ada's new row.
A classic interview mistake is claiming ROLLBACK undoes every SQL statement in every database. In MySQL and Oracle, DDL commands like DROP TABLE or ALTER TABLE implicitly commit right away and cannot be rolled back. SQLite and PostgreSQL do let you roll back most DDL inside a transaction, so test your target engine before trusting a rollback. Quick check: if you run INSERT INTO staff VALUES ('Ada') and then ROLLBACK inside a transaction, how many rows remain in staff? Zero.
@ table | Four command families in one employee workflow | Family | Example | Effect
DDL | CREATE TABLE staff (name TEXT) | Schema object
DML | INSERT INTO staff VALUES ('Ada') | New row
DCL | GRANT SELECT ON staff TO analyst | Server permission
TCL | ROLLBACK | Discard transaction work
### sql-logical-order | SQL Logical Query Order
Your kirana shop owner wants a short list of staff members who handled more than one big order above ₹100, sorted from highest count to lowest. Even though you write SELECT at the top of the query, the database cannot pick or sort summary columns until it has loaded the orders, dropped small bills, and grouped the rest by employee.
SQL evaluates a query in a fixed conceptual sequence called logical query processing order. Each clause hands its result to the next one: FROM loads the input table, WHERE drops unwanted individual rows, GROUP BY bundles rows that share a key, HAVING drops unwanted groups, SELECT computes and names the output columns, and ORDER BY sorts the finished result.
Before switching through the interactive pipeline above, predict which rows survive WHERE amount > 100 and which employee survives HAVING COUNT(*) > 1. Now trace all six kirana shop orders (101 through 106). FROM orders loads all 6 rows. WHERE amount > 100 drops Ben's ₹80 order (103) and Dee's ₹60 order (105), leaving 4 rows: 101 (₹120), 102 (₹220), 104 (₹220), and 106 (₹170). GROUP BY employee_id forms 3 groups: Ben (2) with 1 order, Chi (3) with 2 orders, and Dee (4) with 1 order. HAVING COUNT(*) > 1 keeps only Chi (employee_id 3, count 2). SELECT employee_id, COUNT(*) AS count projects that single row, and ORDER BY count DESC outputs the final answer.
Logical order explains a frequent beginner error: writing SELECT employee_id, COUNT(*) AS count and then trying to filter count > 1 inside WHERE fails because WHERE runs before SELECT even creates the alias count. By contrast, ORDER BY runs last, so sorting by count works cleanly. Behind the scenes, the query optimizer may reorder physical steps for speed, but it must always match this logical result.
@ trace | Kirana orders above ₹100 by employee | Event | Rows or Groups | Kept
FROM orders | 6 order rows | 101 to 106 (all orders)
WHERE amount > 100 | 4 order rows | 101, 102, 104, 106
GROUP BY employee_id | 3 employee groups | Ben:1, Chi:2, Dee:1
HAVING COUNT(*) > 1 | 1 group | Chi (3): 2
SELECT employee_id, COUNT(*) AS count | 1 projected row | employee_id=3, count=2
ORDER BY count DESC | 1 ordered row | 3:2

# Querying & Filtering
## Filtering
? How does WHERE treat UNKNOWN? | The row is excluded | It behaves as TRUE | The row is counted twice | WHERE keeps a row only when its predicate evaluates strictly to TRUE.
? Which test finds absent department IDs? | department_id IS NULL | department_id = NULL | department_id <> NULL | Standard equality returns UNKNOWN for NULL, so use IS NULL.
? Why can DISTINCT on two columns return more rows than DISTINCT on one? | Uniqueness applies to the selected pair | It adds a duplicate for every input | The second column is ignored | Two different pairs can share the same value in the first column.
+ Return distinct non-null department IDs in ascending order. | SELECT department_id FROM employees; | SELECT DISTINCT department_id FROM employees WHERE department_id IS NOT NULL ORDER BY department_id;
+ Show each employee and a display department ID of 0 for unassigned employees. | SELECT name, department_id FROM employees; | SELECT name, COALESCE(department_id, 0) AS display_department FROM employees ORDER BY id;
### select-distinct-where | SELECT, DISTINCT, WHERE & Operators
Payroll asks for a clean list of department IDs that have at least one staff member earning a monthly salary of ₹95,000 or more, with each department listed only once. Both Ada and Chi work in department 10, and both Ben and Dee work in department 20, so you need to filter rows first and then remove repeated department IDs.
In SQL, these three clauses perform three separate jobs. WHERE tests each individual row against a condition (a predicate) and keeps only rows that pass. SELECT picks which columns or expressions to show (called projection). DISTINCT removes duplicate rows from that finished output.
Trace the six staff rows from employees. Their starting department IDs are 10, 20, 10, 20, 30, and NULL. Running WHERE salary >= 95000 drops Eli (₹75,000) and Gia (₹72,000), leaving Ada (₹120,000), Ben (₹95,000), Chi (₹100,000), and Dee (₹95,000), whose department IDs are 10, 20, 10, and 20. Next, SELECT DISTINCT department_id collapses those repeated values into just two unique rows: 10 and 20.
Do not assume DISTINCT checks only the single column directly beside it. DISTINCT compares the entire projected row, so SELECT DISTINCT department_id, name keeps all four rows because (10, Ada) and (10, Chi) are different pairs. Also add ORDER BY whenever display order matters, because DISTINCT alone makes no promise about sorted output. Quick check: if you changed the filter to salary >= 100000, which distinct department ID would remain? Only 10.
@ trace | Staff earning at least ₹95,000 per month | Event | Rows | Department Values
Read employees | Six rows | 10, 20, 10, 20, 30, NULL
WHERE salary >= 95000 | Ada, Ben, Chi, Dee | 10, 20, 10, 20
SELECT DISTINCT department_id | Two rows | 10 and 20
### null-three-valued-logic | NULL & Three-Valued Logic
Gia just joined the kirana chain team and has not been assigned to a department yet, so her department_id is empty. You run a report asking for everyone outside Engineering with WHERE department_id <> 10, expecting to see Ben, Dee, Eli, and Gia. Instead, Gia vanishes silently along with Ada and Chi.
SQL represents a missing or unknown value as NULL. Because a missing value cannot be compared like a normal number, SQL uses three-valued logic: predicates evaluate to TRUE, FALSE, or UNKNOWN. Testing NULL with =, <>, or < always yields UNKNOWN. WHERE keeps a row only when the test is strictly TRUE, so UNKNOWN rows are quietly dropped. Use IS NULL or IS NOT NULL to check for missingness, and COALESCE(col, fallback) when you want a safe display default such as 0.
Before changing the widget above, predict what NULL = NULL and NULL IS NULL evaluate to. Now follow WHERE department_id <> 10 row by row. For Ada (department 10), 10 <> 10 is FALSE, so she is dropped. For Ben (department 20), 20 <> 10 is TRUE, so he is kept. For Gia (NULL), NULL <> 10 is UNKNOWN, so WHERE drops her too. To keep Gia alongside Sales and Support, write WHERE department_id <> 10 OR department_id IS NULL.
That same UNKNOWN rule causes a well-known interview bug with NOT IN: if the list inside NOT IN (10, NULL) contains even one NULL, every row evaluates to UNKNOWN and the whole query returns zero rows. Counts differ too: COUNT(department_id) skips Gia's NULL and returns 5, whereas COUNT(*) counts every row and returns 6.
@ table | Compare department_id against 10 | Input | Predicate <> 10 | WHERE Keeps?
10 | FALSE | No
20 | TRUE | Yes
NULL | UNKNOWN | No

## Sorting & Paging
? Which clause guarantees result order? | ORDER BY | LIMIT | WHERE | LIMIT alone makes no guarantee about which order rows arrive in.
? Why add id after hired_on in a paging sort? | It breaks ties deterministically | It erases the dates | It removes the need for paging | A unique tie-breaker locks tied rows into one repeatable order.
? What is a keyset cursor based on? | The last returned sort keys | The number of rows in the whole database | The SQL file name | The next query filters for rows strictly after the previous page's final key.
+ Return the next two rows after skipping the first two in hired_on, id order. | SELECT id, name, hired_on FROM employees ORDER BY hired_on, id; | SELECT id, name, hired_on FROM employees ORDER BY hired_on, id LIMIT 2 OFFSET 2;
+ Return the next two hires after the cursor (2024-02-15, 3). | SELECT id, name, hired_on FROM employees; | SELECT id, name, hired_on FROM employees WHERE (hired_on, id) > ('2024-02-15', 3) ORDER BY hired_on, id LIMIT 2;
### order-limit-offset | ORDER BY, LIMIT & OFFSET
The staff dashboard shows two hires per page, sorted from earliest join date to newest. Ada joined on 2023-01-10, Ben on 2023-03-01, Chi on 2024-02-15, Dee and Eli both joined on 2024-06-01, and Gia arrived on 2025-01-10. Because Dee and Eli share the exact same hire date, leaving out a tie-breaker lets the database swap them between page requests.
ORDER BY specifies the exact sequence of rows. LIMIT caps how many rows a single request returns. OFFSET skips a fixed count of rows before starting that cap. Pairing ORDER BY hired_on, id with LIMIT 2 and OFFSET produces numbered pages, and putting the unique primary key id last guarantees tied dates stay in a fixed order.
Test this on the quiet case first. Page 1 (OFFSET 0, LIMIT 2) returns Ada and Ben. Page 2 (OFFSET 2, LIMIT 2) skips Ada and Ben and returns Chi and Dee (Dee comes first because id 4 is below Eli's id 5). Page 3 (OFFSET 4, LIMIT 2) skips four rows and finishes with Eli and Gia. Now insert one backdated hire between page 1 and page 2: Farah (2023-02-01, id 7). Toggle "Insert Farah" in the diagram above and watch the list shift down. Farah takes slot 2, pushing Ben into slot 3. When the app runs OFFSET 2 again, it skips Ada and Farah and returns Ben and Chi. Ben shows up a second time, and Farah is never seen.
OFFSET has a second cost at scale: skipping 100,000 rows usually forces the database to walk past and discard all 100,000 rows first. Deletes shift rows in the opposite direction too: removing Ada before page 2 pushes Chi into slot 2, so OFFSET 2 skips Chi completely. Quick check: with Farah inserted, which two people does OFFSET 2 return? Ben and Chi.
@ table | Two rows per page sorted by hired_on then id (no inserts) | LIMIT | OFFSET | Result
2 | 0 | Ada, Ben
2 | 2 | Chi, Dee
2 | 4 | Eli, Gia
### keyset-pagination | Keyset Pagination
After page 1 hands back Ada (2023-01-10, id 1) and Ben (2023-03-01, id 2), the app already knows the exact record where it stopped. Instead of asking the database to count and skip two rows, it can ask directly for the next two hires who sort strictly after Ben's (hired_on, id) key.
Keyset pagination (also called cursor pagination) fetches the next slice using the sort-key values of the last row returned by the previous page, rather than a numeric OFFSET. Because an index on (hired_on, id) can seek straight to that key, page depth barely slows the query down even on millions of rows.
Run the same mid-scroll test using the diagram above. Page 1 returns Ada and Ben, so the app saves Ben's cursor: ('2023-03-01', 2). Between page 1 and page 2, Farah (2023-02-01, id 7) is inserted earlier in the timeline. The next query executes WHERE (hired_on, id) > ('2023-03-01', 2) ORDER BY hired_on, id LIMIT 2. Both Farah (2023-02-01) and Ben (2023-03-01, 2) fail that comparison, so page 2 cleanly returns Chi and Dee with zero repeated rows. For page 3, the app sends Dee's full cursor ('2024-06-01', 4): Eli shares Dee's hire date, yet id 5 is greater than 4, so Eli arrives right before Gia.
Keyset pagination requires both fields in the cursor whenever the primary sort column can tie. Filtering only WHERE hired_on > '2024-06-01' would silently drop Eli. The trade-off is that keyset paging excels at Next and Previous scrolling, not jumping directly to page 47, because you need the previous boundary row. Also keep sort directions aligned: mixing DESC on one column and ASC on the tie-breaker breaks a single tuple comparison (a, b) > (?, ?).
@ trace | Advance through hires using a (hired_on, id) cursor | Event | Cursor | Next Rows
Begin | Before first row | Ada, Ben
After Ben (even with Farah inserted) | 2023-03-01, 2 | Chi, Dee
After Dee (breaks 2024-06-01 tie) | 2024-06-01, 4 | Eli, Gia

# Joins & Set Operations
## Joins
? What does INNER JOIN return for an unassigned employee? | No row for that employee when joining by department ID | A row with a synthetic department | Every department | Unmatched rows are dropped when the join condition is not satisfied.
? What does LEFT JOIN preserve? | Every left row, padding unmatched right columns with NULL | Every right row only | Only rows where both sides match | LEFT JOIN keeps all rows from the table named on the left.
? Why alias both references in a self join? | To distinguish the employee row from its manager row | To copy data physically | To suppress all duplicates | Each alias gives the same table its own role and column prefix.
+ List employee names and department names, retaining Gia. | SELECT e.name, d.name FROM employees e JOIN departments d ON d.id=e.department_id; | SELECT e.name, d.name AS department FROM employees e LEFT JOIN departments d ON d.id=e.department_id ORDER BY e.id;
+ Display each employee with the name of their manager, if one is assigned. | SELECT e.name, e.manager_id FROM employees e; | SELECT e.name, m.name AS manager FROM employees e LEFT JOIN employees m ON m.id=e.manager_id ORDER BY e.id;
### inner-cross-join | INNER JOIN & CROSS JOIN
Your staff table stores only numeric department_id values like 10 and 20, while the department names Engineering and Sales live in departments. For a normal roster you want only staff matched to an actual department. For an annual audit checklist, however, you might want every staff member paired with every single department.
An INNER JOIN combines rows from two tables wherever the ON condition evaluates to true, dropping unmatched rows from both sides. A CROSS JOIN has no ON condition at all: it returns the Cartesian product, pairing every row on the left with every row on the right.
Before toggling the join matcher above, predict how many rows INNER JOIN and CROSS JOIN return for 6 employees and 4 departments. Under INNER JOIN on d.id = e.department_id, five employees match a department (for example, Ada pairs with Engineering as Ada, Engineering). Gia (NULL department_id) and Operations (id 40, zero employees) have no partner, so both drop out, leaving 5 rows. Under CROSS JOIN, all 6 employees pair with all 4 departments, producing 6 × 4 = 24 rows.
Forgetting the ON condition in production turns a harmless lookup into a huge row explosion: crossing a 10,000-row orders table with a 1,000-row catalog creates 10,000,000 rows in a heartbeat. Whenever a joined query suddenly multiplies its row count, check your join key first.
@ table | Employee and department pair counts | Operation | Rule | Rows
INNER JOIN | Match d.id = e.department_id | 5
CROSS JOIN | Pair all 6 employees × 4 departments | 24
### outer-joins | LEFT, RIGHT & FULL OUTER JOIN
Two records in our company tables have no partner on the other side: Gia (id 6) has NULL as her department_id, and Operations (id 40) has zero employees assigned to it. An INNER JOIN hides both of them. To keep one or both unmatched records visible in a report, you need to tell SQL which side must survive.
Outer joins preserve unmatched rows from one or both sides, filling missing columns from the opposite table with NULL. A LEFT JOIN keeps every row from the left table, a RIGHT JOIN keeps every row from the right table, and a FULL OUTER JOIN keeps unmatched rows from both sides. (Writing OUTER is optional in SQL, so LEFT JOIN means LEFT OUTER JOIN.)
Use the join matcher above to compare LEFT, RIGHT, and FULL on employees and departments. All three keep the 5 matched pairs, such as Ben paired with Sales. Beyond those 5, LEFT JOIN keeps Gia with NULL for department name (6 rows total) and drops Operations. RIGHT JOIN keeps Operations with NULL for employee columns (6 rows total) and drops Gia. FULL OUTER JOIN keeps both Gia and Operations (7 rows total).
One of the most common SQL bugs happens when you filter the right table inside WHERE after a LEFT JOIN, for example WHERE d.name = 'Sales'. On Gia's padded row, d.name is NULL, so the WHERE test evaluates to UNKNOWN and drops her, quietly turning your LEFT JOIN back into an INNER JOIN. Move optional matching rules into the ON clause whenever you want unmatched left rows to survive.
@ trace | Match employees to departments by ID | Join | Gia (no dept) | Operations (empty) | Total Rows
LEFT | Preserved (NULL dept) | Excluded | 6
RIGHT | Excluded | Preserved (NULL emp) | 6
FULL | Preserved (NULL dept) | Preserved (NULL emp) | 7
### self-join | Self Join
You want a directory showing each staff member next to their manager's name. There is no separate managers table because managers are employees themselves. In employees, Chi (id 3) has manager_id = 1, which points right back to Ada's id in the very same table.
A self join connects a table to itself by referencing it twice under two different aliases (short temporary names). One alias represents the employee role (e) and the second alias represents the manager role (m), letting SQL compare e.manager_id against m.id without confusing the two rows.
Read the query FROM employees e LEFT JOIN employees m ON m.id = e.manager_id. For Chi (manager_id 1), m locates Ada and produces (Chi, Ada). For Dee (manager_id 2), m locates Ben and produces (Dee, Ben). For Ada (manager_id NULL), using LEFT JOIN rather than INNER JOIN keeps Ada in the output with NULL as her manager instead of dropping the head of Engineering.
A single self join climbs exactly one hop up the chart: it finds Chi's direct manager, not her manager's manager. Whenever a hierarchy has an unknown number of levels, such as a deep org chart or nested product categories, use a recursive CTE instead.
@ table | One hop in the reporting hierarchy | Employee (e) | Manager ID | Manager (m)
Chi | 1 | Ada
Dee | 2 | Ben
Ada | NULL | NULL

## Set Operations
? Which SQL operator preserves duplicates from both inputs? | UNION ALL | UNION | EXCEPT | UNION ALL appends rows from both queries without removing repeats.
? Is EXCEPT symmetric? | No, reversing inputs can change the result | Yes, order never matters | Only when SELECT lacks an ORDER BY | EXCEPT keeps left rows missing from the right, so swapping sides changes the question.
? Why might UNION rather than UNION ALL need extra work? | It has to identify duplicates | It reads only one input | It always requires more columns | Deduplication requires sorting or hashing the combined rows.
+ Combine names of department 10 employees and people earning at least 100000, showing duplicates once. | SELECT name FROM employees; | SELECT name FROM employees WHERE department_id=10 UNION SELECT name FROM employees WHERE salary>=100000 ORDER BY name;
+ Find department IDs with no assigned employees. | SELECT id FROM departments; | SELECT id FROM departments EXCEPT SELECT department_id FROM employees WHERE department_id IS NOT NULL;
### union-union-all | UNION vs UNION ALL
HR exports two lists of employee names: everyone in Engineering (Ada, Chi), and everyone earning at least ₹100,000 per month (also Ada, Chi). Now you want to stack those two lists into one combined column, choosing whether Ada and Chi appear once each or twice each.
UNION and UNION ALL are set operators that stack rows vertically from two compatible SELECT queries (same column count and compatible types in the same order). UNION compares full output rows and removes duplicates across the combined result. UNION ALL appends every row from both queries straight through, keeping duplicates intact.
Compare both operators on the Engineering and ₹100,000+ lists. Both queries output Ada and Chi, so UNION deduplicates the overlap and returns 2 rows: Ada and Chi. UNION ALL keeps every emitted row and returns 4 rows: Ada, Chi, Ada, and Chi. If you select two columns, such as (department_id, name), deduplication checks the entire row pair rather than just the first column.
Prefer UNION ALL whenever duplicates are impossible or acceptable, because UNION forces the database to sort or hash the full combined set just to check for repeats. Also place any final ORDER BY once at the very end of the combined query, since it sorts the stacked output. Quick check: if Ben (department 20, ₹95,000) were added only to the first query, how many rows would UNION vs UNION ALL return? UNION returns 3, UNION ALL returns 5.
@ trace | Combine Engineering and ₹100,000+ name lists | Operator | Result Rows | Row Count
UNION | Ada, Chi | 2
UNION ALL | Ada, Chi, Ada, Chi | 4
### intersect-except | INTERSECT & EXCEPT
Look at two small lists from our team: Sales staff (Ben and Dee), and everyone who owns at least one kirana shop order in orders (Ben, Chi, and Dee). Without writing a join, you can find who appears on both lists and who appears on only one of them.
INTERSECT and EXCEPT compare full rows across two compatible SELECT queries. INTERSECT keeps only rows present in both queries (the overlap). EXCEPT (named MINUS in Oracle) starts with the left query and removes any row that also appears in the right query (the difference).
Verify all three expressions below. Sales INTERSECT Owners keeps the people on both lists: Ben and Dee. Owners EXCEPT Sales starts with Ben, Chi, and Dee and removes Ben and Dee, leaving Chi (an engineer who handled orders 104 and 106). Swapping the sides to Sales EXCEPT Owners asks which Sales staff have zero orders, returning an empty result because both Ben and Dee have orders.
Unlike UNION and INTERSECT, EXCEPT is not symmetric: reversing the left and right queries changes the answer completely. Also avoid matching people purely by first name in production, because two different staff members named Priya would collide; include a unique id column so deduplication compares real identity.
@ table | Compare Sales staff and order owners | Expression | Result
Sales INTERSECT Owners | Ben, Dee
Owners EXCEPT Sales | Chi
Sales EXCEPT Owners | Empty (0 rows)

# Aggregations & Grouping
## Aggregates
? Which count includes rows whose target column is NULL? | COUNT(*) | COUNT(target_column) | SUM(target_column) | COUNT(*) counts rows regardless of NULL values inside columns.
? Which clause filters groups using SUM? | HAVING | WHERE | FROM | Sums per group exist only after GROUP BY finishes.
? Why can joining two one-to-many lists inflate SUM? | The join can duplicate each input fact across several pairs | SUM always rounds up | GROUP BY hides all join rows | Aggregate each fact table at its own grain before combining them.
+ Find the total order amount for each employee ID. | SELECT employee_id, amount FROM orders; | SELECT employee_id, SUM(amount) AS total FROM orders GROUP BY employee_id ORDER BY employee_id;
+ Keep employee groups whose total order amount is at least 250. | SELECT employee_id, SUM(amount) FROM orders GROUP BY employee_id; | SELECT employee_id, SUM(amount) AS total FROM orders GROUP BY employee_id HAVING SUM(amount)>=250 ORDER BY total DESC;
### aggregate-functions | COUNT, SUM, AVG, MIN & MAX
Ben handled two kirana shop orders: order 101 for ₹120 and order 103 for ₹80. Instead of scanning every line item on a register receipt, the shop manager wants one summary line showing order count, total rupee sales, average bill size, smallest bill, and largest bill.
Aggregate functions collapse many rows into a single summary number. COUNT counts rows (or non-NULL entries in a column), SUM adds values, AVG calculates the arithmetic mean, MIN returns the smallest value, and MAX returns the largest. Every standard aggregate ignores NULL values except COUNT(*), which counts rows even if a column is NULL.
Run all five aggregates over Ben's two orders (₹120 and ₹80). COUNT(*) returns 2. SUM(amount) adds 120 + 80 to produce ₹200. AVG(amount) divides 200 by 2 to give ₹100. MIN(amount) returns ₹80, and MAX(amount) returns ₹120. If a filter matches zero rows, COUNT(*) returns 0, while SUM, AVG, MIN, and MAX return NULL because no values exist to summarize.
Be careful about join fan-out before summing: joining employees to both orders and another many-row table (such as delivery_notes) duplicates an order once per matching note and silently inflates SUM(amount). Always check what a single row represents (the grain) before aggregating across joins.
@ table | Aggregate Ben's kirana orders (₹120 and ₹80) | Function | Result
COUNT(*) | 2
SUM(amount) | ₹200
AVG(amount) | ₹100
MIN(amount) | ₹80
MAX(amount) | ₹120
### group-by-having | GROUP BY, WHERE & HAVING
The kirana chain wants to reward employees whose qualifying orders (each order at least ₹100) total ₹250 or more. Notice there are two different tests: one checks each individual bill (amount >= 100) before grouping, and the other checks each person's summed total (SUM(amount) >= 250) after grouping.
GROUP BY collects rows with the same key into one group so aggregates like SUM run per group. WHERE filters individual input rows before grouping begins. HAVING filters whole groups after GROUP BY has already computed each group's summary.
Before clicking through the pipeline above, predict which order IDs WHERE removes and which employees survive HAVING. Start with all six kirana orders: 101 (Ben, ₹120), 102 (Dee, ₹220), 103 (Ben, ₹80), 104 (Chi, ₹220), 105 (Dee, ₹60), and 106 (Chi, ₹170). WHERE amount >= 100 removes orders 103 (₹80) and 105 (₹60), leaving 4 orders. GROUP BY employee_id sums those remaining bills per person: Ben (2) has ₹120, Chi (3) has ₹220 + ₹170 = ₹390, and Dee (4) has ₹220. Finally, HAVING SUM(amount) >= 250 removes Ben and Dee, leaving only Chi (employee_id 3, ₹390).
Putting amount >= 100 inside HAVING is slower and sometimes invalid because the database has to group unneeded rows first. Also follow the GROUP BY rule: every non-aggregated column in SELECT must appear in GROUP BY, otherwise strict engines like PostgreSQL reject the query because they do not know which row's value to display. Quick check: if the threshold dropped to HAVING SUM(amount) >= 200, who would survive? Chi (₹390) and Dee (₹220).
@ trace | Qualifying kirana orders (≥ ₹100) summed per employee | Event | Input | Result
WHERE amount >= 100 | 6 orders (101 to 106) | Drops 103 (₹80), 105 (₹60); keeps 4
GROUP BY employee_id | 4 qualifying orders | Ben: ₹120, Chi: ₹390, Dee: ₹220
HAVING SUM(amount) >= 250 | 3 employee groups | Chi (3): ₹390

# Subqueries, CTEs & Window Functions
## Subqueries & CTEs
? What result shape does a scalar subquery provide? | A single value | An arbitrary table of named columns | A list that must have duplicates | A scalar subquery stands in for one expression value.
? What stops a well-formed recursive CTE? | Its recursive term eventually emits no new rows | ORDER BY in an unrelated query | Taking any table lock | Recursion halts when the latest step produces zero new rows.
? What makes a subquery correlated? | It references a column from an outer row | It has two columns | It uses a GROUP BY | The inner test depends on the current outer row.
+ List employees who have at least one order using EXISTS. | SELECT name FROM employees e; | SELECT name FROM employees e WHERE EXISTS (SELECT 1 FROM orders o WHERE o.employee_id=e.id) ORDER BY e.id;
+ Walk the manager chain starting at Chi, including Chi. | SELECT id, name, manager_id FROM employees WHERE id=3; | WITH RECURSIVE chain(id,name,manager_id) AS (SELECT id,name,manager_id FROM employees WHERE id=3 UNION ALL SELECT e.id,e.name,e.manager_id FROM employees e JOIN chain c ON e.id=c.manager_id) SELECT name FROM chain;
### scalar-multi-correlated | Scalar, Multi-Row & Correlated Subqueries
Sometimes answering one question requires a helper question tucked inside it: compare every employee's monthly salary to the company average, test whether a staff ID appears among order owners, or check for each employee individually whether that specific person has at least one kirana shop order.
A subquery is a SELECT nested inside another SQL statement. A scalar subquery returns one row and one column, so it plugs right into comparisons like >. A multi-row subquery returns a column of values suited for IN. A correlated subquery references a column from the outer query row, meaning its test depends on whichever outer row is currently being inspected.
Compare all three shapes on our dataset. First, (SELECT AVG(salary) FROM employees) evaluates once to the scalar value ₹92,833.33, so WHERE salary > (...) keeps Ada, Ben, Chi, and Dee. Second, (SELECT employee_id FROM orders) returns the multi-row set 2, 3, and 4, used with WHERE id IN (...). Third, WHERE EXISTS (SELECT 1 FROM orders o WHERE o.employee_id = e.id) is correlated because it reads e.id from the outer employees row; for Chi (id 3), it stops as soon as it spots order 104 and returns TRUE.
Two common traps trip people up. First, if a scalar subquery unexpectedly emits two or more rows, PostgreSQL throws a runtime error, while SQLite quietly returns the first row and hides the mistake. Second, correlated EXISTS is not automatically slow: modern optimizers often rewrite it into a semi-join that halts at the very first matching order.
@ table | Three subquery shapes on our dataset | Form | Example Result | Used By
Scalar | ₹92,833.33 (AVG salary) | > or =
Multi-row | IDs 2, 3, 4 | IN
Correlated | True for Chi (order 104) | EXISTS
### ctes-recursion | CTEs & Recursive CTEs
One self join moves only a single step up the reporting chart, from Chi to Ada. Real organizations can be five, ten, or thirty layers deep, and copying ten self joins is fragile because you never know the exact depth in advance.
A CTE (Common Table Expression) begins with WITH and gives a temporary name to a subquery so multi-step logic reads cleanly top to bottom. A recursive CTE pairs an anchor query (the starting rows) with a recursive query that references the CTE itself, combined via UNION ALL. SQL repeats the recursive step until an iteration produces zero new rows.
Follow WITH RECURSIVE chain starting at Chi (id 3). The anchor emits one row: (3, Chi, manager_id 1). Round 1 joins employees onto chain where e.id = c.manager_id, matching manager_id 1 to Ada: (1, Ada, manager_id NULL). Round 2 looks for an employee whose id equals NULL, emits zero rows, and stops cleanly.
Watch out for dirty data cycles: if a bad edit sets Ada's manager_id to Chi, the recursion spins forever until the database hits a limit or fails. Always add a depth guard (such as depth < 20) or track visited IDs when walking real hierarchies that might contain a loop. Quick check: if Ben had manager_id 6 (Gia) and Gia already has manager_id 1 (Ada), how many rows would a chain starting at Ben emit? Three (Ben, Gia, Ada).
@ trace | Walk Chi's manager chain | Event | Current Row | Next Manager ID
Anchor | Chi (id 3) | 1
Recursive step 1 | Ada (id 1) | NULL
Recursive step 2 | No rows emitted | Stop

## Window Functions
? What does a window function preserve that GROUP BY commonly collapses? | Individual input rows | Only duplicate columns | Foreign key references in the result | Window functions attach a computed value to each existing row.
? Which ranking function gives dense tie ranks with no gaps? | DENSE_RANK | ROW_NUMBER | RANK | DENSE_RANK advances by 1 per distinct value after a tie.
? Why use a unique tie-break for a row-by-row running sum? | Peer order needs to be deterministic | The sum must reset every row | PARTITION BY cannot work with ties | An ordered ROWS frame depends on the exact position of each row.
+ Rank employees by descending salary, sharing a rank on equal salary. | SELECT name, salary FROM employees; | SELECT name, salary, RANK() OVER (ORDER BY salary DESC) AS salary_rank FROM employees ORDER BY salary DESC, id;
+ Show a running order total per employee in date and ID order. | SELECT id, employee_id, amount FROM orders; | SELECT id, employee_id, amount, SUM(amount) OVER (PARTITION BY employee_id ORDER BY placed_on, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total FROM orders ORDER BY employee_id, placed_on, id;
### over-partition | OVER & PARTITION BY
Using GROUP BY department_id collapses Engineering's two staff members into a single summary row, hiding Ada's and Chi's individual names and salaries. Often you want both side by side: each person's own salary right next to their department's average, so you can see immediately who sits above or below average.
A window function runs an aggregate or ranking calculation over a related slice of rows (the window) without collapsing the result. Adding OVER (...) marks a function as a window function. Inside OVER, PARTITION BY splits rows into separate groups (such as departments) while preserving every original input row.
Before toggling the Engineering query above, predict how many rows GROUP BY returns compared to OVER (PARTITION BY department_id). Engineering (department_id 10) contains Ada (₹120,000) and Chi (₹100,000). GROUP BY shrinks them into 1 row: (10, ₹110,000). Writing AVG(salary) OVER (PARTITION BY department_id) calculates (120000 + 100000) / 2 = ₹110,000 behind the scenes and attaches ₹110,000 to both Ada's row and Chi's row, keeping 2 rows.
Keep the two ORDER BY clauses separate in your head: ORDER BY inside OVER defines row order solely for the window calculation, whereas the outer ORDER BY sorts the final output. Also remember that WHERE runs before window functions, so you cannot write WHERE RANK() OVER (...) = 1 directly; compute the window in a CTE first, then filter in the outer query.
@ table | Engineering salaries beside their department average | Name | Salary | Department Average
Ada | ₹120,000 | ₹110,000
Chi | ₹100,000 | ₹110,000
### rank-dense-row-number | ROW_NUMBER, RANK & DENSE_RANK
Look at the top five monthly salaries in employees: Ada earns ₹120,000, Chi earns ₹100,000, Ben and Dee tie at ₹95,000, and Eli earns ₹75,000. That tie between Ben and Dee creates a practical question: should they get different numbers, share rank 3 and skip 4, or share rank 3 and give Eli 4?
SQL provides three ranking window functions for those three rules. ROW_NUMBER() hands out unique sequential numbers (1, 2, 3, 4, 5) with no ties allowed. RANK() gives tied peers the same number and skips ahead afterward (1, 2, 3, 3, 5), just like Olympic medals. DENSE_RANK() gives tied peers the same number with zero gaps (1, 2, 3, 3, 4).
Compare all three outputs below using OVER (ORDER BY salary DESC). Ada receives 1 across all three columns, and Chi receives 2. At ₹95,000, ROW_NUMBER separates Ben and Dee into 3 and 4 (adding id as a tie-breaker in the outer query locks the order cleanly), while RANK and DENSE_RANK both give Ben and Dee rank 3. Next comes Eli at ₹75,000: RANK skips 4 and assigns 5, whereas DENSE_RANK advances by one to assign 4.
A common interview mistake is writing RANK() OVER (ORDER BY salary DESC, id). Adding the unique id inside OVER breaks the tie before RANK runs, quietly turning RANK and DENSE_RANK into ROW_NUMBER. Keep only salary DESC inside OVER to respect ties, and place salary DESC, id in the outer ORDER BY for repeatable display order.
@ table | Ranking the top five monthly salaries | Name | Salary | ROW_NUMBER | RANK | DENSE_RANK
Ada | ₹120,000 | 1 | 1 | 1
Chi | ₹100,000 | 2 | 2 | 2
Ben | ₹95,000 | 3 | 3 | 3
Dee | ₹95,000 | 4 | 3 | 3
Eli | ₹75,000 | 5 | 5 | 4
### lag-lead-running-totals | LAG, LEAD & Running Totals
Ben handled two kirana shop orders: order 101 for ₹120 on 2025-01-05, and order 103 for ₹80 on 2025-01-12. Next to each bill, the store ledger wants the previous bill amount, the next bill amount, and Ben's cumulative running total up to that row, all without writing a complex self join.
LAG() looks backward to the preceding row inside the same ordered partition, and LEAD() looks forward to the following row. A window frame defines which rows enter a running aggregate such as SUM(amount). Using ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW adds everything from the first row in the partition strictly up to the current row position.
Before switching orders above, predict which neighbor returns NULL on order 101 and on order 103. Trace Ben (employee_id 2) ordered by placed_on, id. On order 101 (₹120), no earlier order exists so LAG is NULL, LEAD peeks ahead to ₹80, and the running total is ₹120. On order 103 (₹80), LAG peeks back to ₹120, no later order exists so LEAD is NULL, and the running total adds 120 + 80 to reach ₹200.
Watch out for SQL's default frame when you omit ROWS: most databases default to RANGE instead of ROWS. Expand the tied-salary explorer above to see why: under RANGE, Ben and Dee (both ₹95,000) are treated as peers and summed together at ₹337k on both rows, whereas ROWS stops at Ben's position for ₹242k and includes Dee only on Dee's row for ₹337k. Always specify ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW with a unique tie-breaker like id for true row-by-row running totals.
@ trace | Ben's kirana orders (employee 2) by date then ID | Order | Amount | LAG | LEAD | Running Total
101 | ₹120 | NULL | ₹80 | ₹120
103 | ₹80 | ₹120 | NULL | ₹200

# Performance & Real-World SQL
## Optimization & Objects
? What can EXPLAIN help identify? | Whether a query uses an index or a scan | The exact row values stored in a table | Whether a foreign key is declared UNIQUE | EXPLAIN exposes the planner's chosen access path.
? What does a regular view usually store? | A query definition | An independent copy of every result row | A lock on every base table forever | A standard view executes its saved query when read.
? Why should a trigger's behavior be tested inside transactions? | Its changes are part of the statement's transactional effects | Trigger changes always commit independently | It disables constraints globally | Audit or side-effect writes must commit or roll back with the triggering statement.
+ Create an index on orders(employee_id), then inspect the matching query plan. | EXPLAIN QUERY PLAN SELECT * FROM orders WHERE employee_id=3; | CREATE INDEX idx_orders_employee ON orders(employee_id); EXPLAIN QUERY PLAN SELECT * FROM orders WHERE employee_id=3;
+ Update an order inside a transaction, roll it back, then display its original amount. | SELECT amount FROM orders WHERE id=101; | BEGIN; UPDATE orders SET amount=999 WHERE id=101; ROLLBACK; SELECT amount FROM orders WHERE id=101;
### indexes-explain | Indexes & Reading EXPLAIN Plans
Looking up Chi's kirana orders with SELECT * FROM orders WHERE employee_id = 3 feels instant on six rows. When that same orders table grows to millions of bills, reading every single row one by one turns into a slow scan, much like flipping through an entire ledger from page one to find one clerk's name.
An index is a separate sorted lookup structure (typically a B-tree) built from one or more columns so the database can jump straight to matching keys. Running EXPLAIN (or EXPLAIN QUERY PLAN in SQLite) asks the query planner to print the strategy it plans to execute, showing whether it will scan the whole table or search an index.
Compare the three plans below for employee_id = 3. Without a secondary index, SQLite reports SCAN orders, meaning it inspects every row in the table. After CREATE INDEX idx_orders_employee ON orders(employee_id), the plan changes to SEARCH orders USING INDEX, jumping directly to Chi's matching entries. If an index already contains every column the query reads (a covering index), SQLite prints SEARCH USING COVERING INDEX and skips the extra lookup back into the base table altogether.
Indexes are a trade-off, never free speed. Every INSERT, UPDATE, and DELETE must keep each index updated, and every index consumes extra storage. The planner may also skip an index on very small tables or when a query matches most rows anyway, so verify your actual plan with EXPLAIN before and after adding an index.
@ table | Compare plans for WHERE employee_id = 3 | Schema | Example Operation | Interpretation
No secondary index | SCAN orders | Inspects every row
Index on employee_id | SEARCH orders USING INDEX | Jumps to matching keys
Covering index for projection | SEARCH USING COVERING INDEX | Avoids base-row lookup
### views-triggers-transactions | Views, Triggers & Transactions
Your kirana shop app needs three conveniences at once: a reusable order summary query, an automatic audit log whenever someone edits an order amount, and a safe way to test changing order 101 from ₹120 to ₹999 without keeping bad data if an error strikes mid-update.
Three SQL features handle those jobs. A view is a saved, named query that behaves like a virtual table without storing a separate copy of the rows; updating an underlying base row immediately shows up the next time you query the view. A trigger is a stored rule that runs automatically on INSERT, UPDATE, or DELETE. A transaction groups statements between BEGIN and either COMMIT (save permanently) or ROLLBACK (undo back to the start).
Trace order 101 (₹120) through a rollback. BEGIN opens the transaction while the bill is ₹120. UPDATE orders SET amount = 999 WHERE id = 101 changes the visible amount inside your transaction to ₹999, leaving the durable outcome pending. Running ROLLBACK cancels that update and restores ₹120. If an AFTER UPDATE audit trigger logged the edit during the same transaction, ROLLBACK erases that audit row right along with the ₹999 update.
Do not assume a standard view caches results for speed: it reruns its underlying query on every read (engines like PostgreSQL offer separate materialized views when you want stored snapshots). Keep triggers small and obvious too, because hidden writes complicate debugging; enforce simple rules like non-negative order amounts directly with CHECK (amount >= 0) constraints instead.
! Follow a Trigger Through Rollback | Suppose an AFTER UPDATE trigger writes old and new kirana order amounts to an audit table. Update order 101 from ₹120 to ₹999 inside BEGIN. Inside that open transaction, you see both ₹999 and the new audit row. Calling ROLLBACK restores ₹120 and deletes the audit row as part of the exact same transaction. Calling COMMIT would keep both changes permanently.
@ trace | Roll back an update to order 101 (₹120) | Event | Amount in Transaction | Durable Outcome
BEGIN | ₹120 | ₹120
UPDATE amount = 999 | ₹999 | Pending
ROLLBACK | ₹120 | ₹120 retained
`)
