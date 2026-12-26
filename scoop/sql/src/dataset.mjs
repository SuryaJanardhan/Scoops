export const dataset = `
PRAGMA foreign_keys = ON;
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE employees (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, department_id INTEGER REFERENCES departments(id),
  manager_id INTEGER REFERENCES employees(id), salary INTEGER NOT NULL, hired_on TEXT NOT NULL
);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY, employee_id INTEGER NOT NULL REFERENCES employees(id),
  amount INTEGER NOT NULL CHECK (amount >= 0), placed_on TEXT NOT NULL
);
INSERT INTO departments VALUES (10,'Engineering'),(20,'Sales'),(30,'Support'),(40,'Operations');
INSERT INTO employees VALUES
  (1,'Ada',10,NULL,120000,'2023-01-10'),(2,'Ben',20,NULL,95000,'2023-03-01'),
  (3,'Chi',10,1,100000,'2024-02-15'),(4,'Dee',20,2,95000,'2024-06-01'),
  (5,'Eli',30,NULL,75000,'2024-06-01'),(6,'Gia',NULL,1,72000,'2025-01-10');
INSERT INTO orders VALUES
  (101,2,120,'2025-01-05'),(102,4,220,'2025-01-08'),(103,2,80,'2025-01-12'),
  (104,3,220,'2025-02-01'),(105,4,60,'2025-02-07'),(106,3,170,'2025-02-08');
`
