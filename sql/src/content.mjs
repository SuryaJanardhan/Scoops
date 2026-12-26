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
An employee database needs a table, an inserted row, restricted access, and an update that can be rolled back.
DDL defines schema objects, DML reads or changes data in common usage, DCL controls permissions, and TCL manages transactions. Some curricula call SELECT its own DQL category.
CREATE TABLE establishes shape and constraints. INSERT and UPDATE change rows. A server DBMS can GRANT privileges; SQLite's embedded engine uses file and application access instead of server GRANT. COMMIT or ROLLBACK controls a transaction's outcome.
These categories describe intent. Transactional behavior of DDL varies across systems. Run the SQLite exercises on the fresh dataset to see changes within a run.
@ table | Four command families in one employee workflow | Family | Example | Effect
DDL | CREATE TABLE staff (name TEXT) | Schema object
DML | INSERT INTO staff VALUES ('Ada') | New row
DCL | GRANT SELECT ON staff TO analyst | Server permission
TCL | ROLLBACK | Discard transaction work
### sql-logical-order | SQL Logical Query Order
Count orders above 100 by employee, keep counts above one, and sort the result.
SQL's logical processing defines each clause's input. FROM makes a source, WHERE filters rows, GROUP BY forms groups, HAVING filters groups, SELECT projects results, and ORDER BY sorts them.
Orders 101, 102, 104, and 106 exceed 100. Employee 3 has two such orders. Employees 2 and 4 each have one, so HAVING COUNT(*) > 1 keeps only employee 3.
Optimizers can implement an equivalent physical order. An alias introduced in SELECT is usually usable for ORDER BY, with dialect caveats for other clauses.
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
Choose department IDs for employees earning at least 95,000 and return each qualifying ID once.
SELECT projects expressions, WHERE keeps rows satisfying a predicate, and DISTINCT removes duplicate projected rows.
Ada, Ben, Chi, and Dee satisfy salary >= 95000. Their department IDs are 10, 20, 10, and 20. Projecting the ID and applying DISTINCT yields 10 and 20.
DISTINCT applies to the entire projected tuple. Adding the employee name keeps separately named rows. Add ORDER BY if presentation order matters.
@ trace | Employees with salary at least 95,000 | Event | Rows | Department Values
Read employees | Six | 10, 20, 10, 20, 30, NULL
Filter salary | Ada, Ben, Chi, Dee | 10, 20, 10, 20
Project DISTINCT | Two values | 10 and 20
### null-three-valued-logic | NULL & Three-Valued Logic
Gia has no department assigned. A query using department_id <> 10 omits her along with Engineering employees.
NULL represents missing or inapplicable information. Comparisons with NULL generally yield UNKNOWN. IS NULL tests for it, and COALESCE returns the first non-NULL argument.
To include unassigned employees, test department_id <> 10 OR department_id IS NULL. Give a missing value a display fallback with COALESCE when that fallback preserves the intended meaning.
Replacing missing values changes query meaning. COUNT(column) ignores NULL, while COUNT(*) counts rows. A NOT IN list containing NULL also needs care.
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
Display two hires per page ordered by hiring date, with ID breaking ties.
ORDER BY defines the requested result order. LIMIT caps rows returned and OFFSET skips rows before the cap is applied.
With the seed employees, the first page is Ada and Ben. OFFSET 2 returns Chi and Dee. Because Dee and Eli share a date, ID controls which one appears first.
A large offset can require scanning past many rows. Inserts or deletes just before the current page can move boundaries between queries.
@ table | Two rows per page sorted by hired_on then id | LIMIT | OFFSET | Result
2 | 0 | Ada, Ben
2 | 2 | Chi, Dee
2 | 4 | Eli, Gia
### keyset-pagination | Keyset Pagination
A user sees Chi as the last hire on a page. The next request uses Chi's date and ID as the cursor.
Keyset pagination selects rows lexicographically after or before a cursor of ordered key values rather than skipping a numeric number of rows.
Use (hired_on, id) > ('2024-02-15', 3) with ascending ORDER BY hired_on, id and LIMIT 2. Dee and Eli are next. A matching index can help locate the range.
Use a stable unique ordering. Descending or mixed sort directions require matching comparison logic. A changed sort key may still move a row across pages.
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
Join assigned employees to departments. Then consider pairing every employee with every department to construct a checklist.
INNER JOIN returns pairs satisfying the join predicate. CROSS JOIN returns the Cartesian product of its inputs.
Matching employee.department_id to department.id yields five assigned employees in this dataset. Crossing six employee rows with four department rows produces 24 pairs.
Some queries intentionally use the Cartesian product, for example generating combinations. An omitted predicate can silently multiply rows when the intent was a key match.
@ table | Employee and department pair counts | Operation | Rule | Rows
INNER JOIN | Match department IDs | 5
CROSS JOIN | All six times four | 24
### outer-joins | LEFT, RIGHT & FULL OUTER JOIN
Gia has no department, while Operations has no employees. Which rows survive depends on which inputs the join preserves.
Outer joins keep unmatched rows from one or both inputs. They fill missing columns from the opposite side with NULL.
LEFT employees to departments keeps Gia. RIGHT keeps Operations. FULL keeps both the unmatched employee and empty department. In all three cases matched pairs remain.
A WHERE predicate on the nullable side can remove padded rows after the join. Put a condition in ON when it defines eligible matches while retaining unmatched preserved rows.
@ trace | Match employees to departments by ID | Join | Gia | Operations
LEFT | Preserved | Excluded
RIGHT | Excluded | Preserved
FULL | Preserved | Preserved
### self-join | Self Join
Chi reports to Ada. Both people are stored in employees, so the query uses the table twice.
A self join gives two references to the same relation distinct aliases. Each alias represents a different role in the relationship.
Alias the reporting employee as e and the manager as m. Join e.manager_id to m.id. A left join includes employees with no manager and shows NULL in the manager column.
Use a recursive CTE for a hierarchy of unknown depth. A single self join follows one edge in the reporting structure.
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
Engineering returns Ada and Chi. The high-salary query also returns Ada and Chi. Decide whether each person should appear once or twice.
UNION combines compatible query results and removes duplicates. UNION ALL combines results with multiplicity preserved.
The two inputs here contain the same two names. UNION yields two rows. UNION ALL yields four. For different two-column rows, equality is checked across the entire selected row.
Project compatible columns in the same order. Use an outer ORDER BY for the compound result instead of relying on source ordering.
@ trace | Combine Engineer and high-salary lists | Operator | Result Multiset | Rows
UNION | Ada, Chi | 2
UNION ALL | Ada, Chi, Ada, Chi | 4
### intersect-except | INTERSECT & EXCEPT
Sales staff are Ben and Dee. Order owners are Ben, Chi, and Dee. Find Sales staff with orders and staff without orders.
INTERSECT keeps rows common to both inputs. EXCEPT removes rows found on the right from the left result.
Intersect sales names with order-owner names to get Ben and Dee. Taking all employees EXCEPT order owners returns Ada, Eli, and Gia. The selected columns determine equality.
Use IDs for entity identity if names need not be unique. Duplicate semantics and support for ALL variants vary across SQL engines.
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
Ben has orders of 120 and 80. A single aggregate row can describe both sales without returning the input rows.
Aggregate functions compute a result over input rows. COUNT counts rows or non-NULL values, while SUM, AVG, MIN, and MAX commonly ignore NULL arguments.
Ben has count 2, total 200, mean 100, minimum 80, and maximum 120. On an empty input COUNT returns zero; SUM typically returns NULL.
Inspect the row grain before aggregating. Joining another one-to-many source can multiply values before the aggregate sees them.
@ table | Aggregate order amounts 120 and 80 | Function | Result
COUNT(*) | 2
SUM(amount) | 200
AVG(amount) | 100
MIN(amount) | 80
MAX(amount) | 120
### group-by-having | GROUP BY, WHERE & HAVING
For each order owner, sum only orders at least 100 and return groups with a total of at least 250.
GROUP BY makes rows with equal grouping keys into one aggregate input. WHERE filters rows first. HAVING filters grouped results afterward.
After filtering, Ben contributes 120, Dee 220, and Chi 220 plus 170. Their totals are 120, 220, and 390. HAVING keeps only Chi.
When an ungrouped column is neither aggregated nor functionally determined as the dialect permits, its value can be rejected or ambiguous. Include deterministic sorting for ranked results.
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
Classify salaries against the company average, find order owners from a list, or test each employee for the presence of an order.
A scalar subquery produces an expression value, a multi-row subquery supplies a set of rows, and a correlated subquery refers to columns in its surrounding query.
Use a scalar AVG for a threshold, IN for matching a returned ID set, or EXISTS with orders.employee_id = employees.id for existence. The optimizer can sometimes rewrite a correlated query as a join-like operation.
Scalar subqueries with multiple rows behave differently across dialects and can hide bugs. If a single row is intended, enforce uniqueness or use an explicit aggregate.
@ table | Three uses of a subquery over the sample dataset | Form | Example Result | Used By
Scalar | AVG salary | Comparison operator
Multi-row | IDs 2, 3, 4 | IN
Correlated | True for Chi | EXISTS
### ctes-recursion | CTEs & Recursive CTEs
Start at Chi, then follow manager_id to Ada and stop at the top of the chain.
A common table expression names an intermediate relation. A recursive CTE combines an anchor query with a recursive term that consumes previous results.
The anchor emits Chi and her manager ID 1. The recursive term finds Ada by that ID. Ada's manager is NULL, so the next expansion returns no row.
Include a depth or cycle rule when real data can contain loops. Query planners may inline or materialize a nonrecursive CTE depending on the system and options.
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
Show each employee alongside the average salary of that employee's department.
A window function evaluates over a set of related rows for each result row. PARTITION BY divides rows into separate windows without grouping the output into a single row per partition.
Ada and Chi have department 10 salaries 120,000 and 100,000. AVG(salary) OVER (PARTITION BY department_id) returns 110,000 for both rows while retaining names and salaries.
ORDER BY inside OVER controls window ordering. The outer ORDER BY controls the displayed result. Some functions also depend on the choice of frame.
@ table | Keep names while showing the Engineering average | Name | Salary | Department Average
Ada | 120000 | 110000
Chi | 100000 | 110000
### rank-dense-row-number | ROW_NUMBER, RANK & DENSE_RANK
Salary order starts with Ada at 120,000, Chi at 100,000, then Ben and Dee tied at 95,000.
ROW_NUMBER assigns each row a unique sequence. RANK gives tied rows the same rank and leaves gaps. DENSE_RANK gives tied rows the same rank without gaps.
Order RANK and DENSE_RANK by salary alone to keep Ben and Dee in the same peer group. For deterministic ROW_NUMBER use salary and ID. The next salary after the tie gets rank 5 or dense rank 4.
Adding an ID to the ranking order changes which rows count as peers. Use a separate final ORDER BY to display ties consistently while preserving the ranking definition.
@ table | Ranking the leading salaries | Name | ROW_NUMBER | RANK | DENSE_RANK
Ada | 1 | 1 | 1
Chi | 2 | 2 | 2
Ben | 3 | 3 | 3
Dee | 4 | 3 | 3
Eli | 5 | 5 | 4
### lag-lead-running-totals | LAG, LEAD & Running Totals
Ben places orders of 120 and 80 in date order. Show the previous amount and current cumulative amount for each order.
LAG and LEAD access prior or subsequent rows within an ordered partition. Aggregate window functions can operate over a frame such as all preceding rows plus the current row.
For Ben's first order, LAG is NULL and the cumulative total is 120. For the second, LAG is 120 and the total is 200. Use placed_on and id for a stable ordering.
A default RANGE frame can include peers at the same order key. Spell out ROWS for a row-by-row running total, and choose a tie-breaker if exact sequence matters.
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
A query frequently selects orders with employee_id = 3. Compare the plan before and after an index on employee_id.
An index is an auxiliary access structure. EXPLAIN shows a proposed plan, and engine-specific analysis variants can report execution details.
Before the index, SQLite may scan orders. After CREATE INDEX idx_orders_employee ON orders(employee_id), the same predicate can become an index search. Verify the actual plan rather than assuming an index must be chosen.
An index adds write and storage costs. Selectivity, sort order, compound key prefixes, covering columns, and table size all affect planner choices.
@ table | Compare plans for employee_id = 3 | Schema | Example Operation | Interpretation
No secondary index | SCAN orders | Inspect rows
Index on employee_id | SEARCH orders USING INDEX | Find matching keys
Covering index for projection | SEARCH USING COVERING INDEX | Can avoid base-row lookup
### views-triggers-transactions | Views, Triggers & Transactions
An app wants a reusable order summary and needs to undo a test update before it becomes permanent.
A view names a query, a trigger runs in response to a configured event, and a transaction groups changes under commit or rollback.
A view can provide totals per employee. An audit trigger can record changes in an audit table when configured. In a transaction, an update and its transactional trigger side effects are rolled back together if that transaction aborts.
A view does not automatically store results or accept updates. Trigger timing and recursion vary by DBMS. Prefer constraints for invariants that the schema can express directly.
! Follow a Trigger Through Rollback | Suppose an AFTER UPDATE trigger writes the old and new order amounts to an audit table. Update order 101 from 120 to 999 inside BEGIN. The transaction can see both the new amount and its audit row. ROLLBACK restores amount 120 and rolls back the audit insert as part of the same transaction. COMMIT would retain both changes.
@ trace | Roll back an example update to order 101 | Event | Amount in Transaction | Durable Outcome
BEGIN | 120 | 120
UPDATE amount = 999 | 999 | Pending
ROLLBACK | 120 | 120 retained
`)
