import { readCourse } from '../../packages/core/src/course-data.mjs'

export const backendGroups = readCourse(`
# API & Server Foundations
## Request Lifecycle
? Which HTTP method is both safe (does not change server state) and idempotent? | GET | POST | PATCH | GET only reads data and leaves server state unchanged no matter how many times it runs.
? A client sends a valid request with a missing required email field. Which HTTP status code is the best fit? | 400 Bad Request | 401 Unauthorized | 503 Service Unavailable | 400 signals a malformed or invalid client payload, while 401 is for missing or invalid authentication.
? In an Express-style middleware pipeline, what happens if an authentication middleware returns 401 without calling next()? | The request short-circuits and later route handlers never execute | The server automatically retries the route handler once | Express ignores the response and continues to the error handler | Not calling next() ends the request cycle right at that stage.
### rest-api-design | REST, HTTP Methods & Status Codes
Picture Maya ordering coffee at a busy counter. Instead of shouting vague instructions, she names what she wants (an espresso), the action (place order or check status), and the barista replies with a standard number on the ticket system telling her whether it is ready, out of stock, or paid.
REST (Representational State Transfer) is a style of designing web APIs around resources identified by URLs, like /orders or /users/42. Clients use HTTP methods to say what action they want, and the server replies with standard numeric status codes explaining the result: 2xx means success, 4xx means a client mistake, and 5xx means a server failure.
Look at the table below showing the core HTTP methods and how safely they can be repeated. A method is idempotent if sending the exact same request ten times leaves the server in the same state as sending it once. GET, PUT, and DELETE are idempotent by design, whereas POST creates a new record each time unless you add extra safeguards.
A classic API design mistake is returning 200 OK with an error message hidden inside the JSON body. Monitoring tools, HTTP caches, and client retry logic rely on real status codes like 400, 404, or 500 to behave correctly.
@ table | Core HTTP methods and safety properties | Method | Typical Action | Safe? | Idempotent? | Common Success Code
GET | Read a resource | Yes | Yes | 200 OK
POST | Create a new resource | No | No | 201 Created
PUT | Replace a resource completely | No | Yes | 200 OK
PATCH | Update part of a resource | No | Sometimes | 200 OK
DELETE | Remove a resource | No | Yes | 204 No Content
### middleware-routing | Middleware Pipelines & Error Handling
Think of walking through airport security before boarding your flight. First, a clerk logs your arrival time, then a scanner checks your ticket and ID, and only after every gate approves do you reach your boarding gate. If a ticket fails the scan, you are turned back immediately without ever stepping onto the plane.
A middleware pipeline is an ordered chain of functions that every HTTP request passes through before reaching the final route handler. Each middleware inspects or enriches the request (such as parsing JSON, logging, checking auth, or limiting rate), then either calls next() to pass control forward or responds immediately to short-circuit the request.
Trace the steps in the table below as a request flows toward GET /orders. First, logging attaches a request ID. Next, the rate limiter checks recent traffic, and auth verifies the caller's token. If any stage fails, it replies right away and skips the handler. If the handler itself throws an exception, control jumps straight to the centralized error-handling middleware so the client gets a clean JSON error instead of a hung connection.
Never leak raw stack traces, SQL queries, or secret environment variables inside 500 error responses in production. Log full diagnostic details privately on the server and return a safe message with a request ID to the caller.
@ trace | Request flowing through a middleware pipeline | Stage | Normal Flow | If Stage Fails | Control Goes To
Logger | Adds request ID & timer | Rarely fails | Next middleware
Rate Limiter | Counts recent hits | Returns 429 Too Many Requests | Response sent (short-circuit)
Auth Check | Verifies token, sets user | Returns 401 Unauthorized | Response sent (short-circuit)
Route Handler | Queries DB, returns 200 | Throws unexpected error | Central error middleware
Error Handler | Skipped on success | Logs stack, returns 500 | Safe JSON error response

## Data & Persistence
? Why should you validate incoming request payloads at the API boundary even when the database has constraints? | To reject bad input early with clear 400 errors and protect business logic from unexpected types | Because databases ignore type errors during writes | Because validation schemas automatically encrypt passwords | Checking input before running handlers prevents confusing 500 errors and partial side effects.
? What is the main drawback of deep OFFSET pagination (like OFFSET 100000 LIMIT 20) on a large table? | The database still scans and discards the first 100000 rows before returning 20 | OFFSET cannot be combined with ORDER BY in SQL | OFFSET returns duplicate rows even on static tables | Large offsets cause growing latency as the table expands.
? A feed receives frequent new posts while a user scrolls through pages. Which pagination strategy prevents skipped or repeated items? | Cursor (keyset) pagination using a stable sort key like created_at and id | OFFSET pagination with a larger page size | Random sampling per page request | Anchoring to the last seen key keeps page boundaries steady even when rows are inserted.
### schema-validation-orm | Input Validation, ORMs & Migrations
Imagine a careful chef receiving deliveries at the back door of a restaurant. Before anything enters the kitchen, the chef checks that every box is labeled, fresh, and the right weight, then records the recipe changes in a dated binder so tomorrow's shift cooks the exact same dish.
Schema validation checks incoming API data against strict rules (required fields, types, string lengths) before your handler runs. An ORM (Object-Relational Mapper) lets backend code query database tables using familiar objects and parameterized queries, and migrations are versioned scripts that evolve table schemas step by step across environments.
Follow the comparison table below to see what each layer protects. Validation catches malformed JSON and extra unexpected fields right at the door. The ORM maps rows to typed objects and uses parameterized queries to block SQL injection. Migrations keep your laptop, staging, and production databases in sync without anyone running ad-hoc ALTER TABLE commands by hand.
Do not trust ORM convenience blindly. Watch out for the N+1 query problem, fetching a list of orders and then firing a separate database query for each order's customer inside a loop, and always inspect the generated SQL for hot endpoints.
@ table | Responsibilities from API boundary to database | Layer | What It Checks or Does | Failure Caught | Example Tooling
Input Validation | Shape, types, ranges of JSON body | Missing email or negative price | Zod / Joi / Pydantic
ORM Query Layer | Maps rows to objects safely | SQL injection via string concat | Prisma / Drizzle / SQLAlchemy
DB Constraints | Uniqueness, foreign keys, NOT NULL | Duplicate email under race | PostgreSQL constraints
Migrations | Versioned schema change scripts | Staging vs prod table drift | Prisma Migrate / Flyway
### pagination-filtering | Offset vs Cursor Pagination & Filtering
Think of finding page 500 in a massive printed phone book. One person starts from page 1 and flips 499 pages every single time they want the next sheet. Another person keeps a bookmark on the last name they read and opens directly to the very next entry.
Pagination breaks large query results into small pages so a single request never loads millions of rows into memory. Offset pagination skips a fixed number of rows (OFFSET N LIMIT M), whereas cursor (keyset) pagination asks for rows strictly after a stable marker value (such as the last row's timestamp and ID) backed by an index.
Compare both approaches in the table below. Offset pagination is simple to build and lets users jump straight to page 7, which works well for small admin tables. Cursor pagination stays fast at any depth because the database jumps straight to the indexed cursor value instead of counting and throwing away tens of thousands of earlier rows.
When using cursor pagination, never sort by a non-unique column like created_at alone. Two rows created at the exact same millisecond can be skipped or duplicated unless you include a unique tie-breaker column such as id.
@ table | Offset pagination vs Cursor pagination | Property | Offset Pagination | Cursor (Keyset) Pagination
SQL Pattern | OFFSET 10000 LIMIT 20 | WHERE id > last_id LIMIT 20
Deep Page Speed | Slower (scans & discards skipped rows) | Fast (uses index seek directly)
Jump to Arbitrary Page | Easy (page 5 works directly) | Hard (must walk from cursor)
Concurrent Inserts | Can repeat or skip rows | Stable across new inserts

# Security & Identity
## Auth & Sessions
? Why does storing a server-side session ID in a cookie make instant logout easier than using a stateless JWT alone? | Deleting the session record from the store immediately invalidates the cookie | Cookies cannot be copied by browsers | Sessions automatically rotate secret keys every request | With server-side sessions, every request checks the live store.
? Which cookie flags help protect a session cookie from JavaScript theft (XSS) and accidental cross-site sending (CSRF)? | HttpOnly and SameSite | Max-Age and Domain | Secure and Accept-Encoding | HttpOnly blocks document.cookie reads and SameSite limits cross-site cookie attachment.
? Why is a JWT payload readable by anyone who intercepts it unless it is separately encrypted? | A standard JWS JWT is signed and base64url-encoded, not encrypted | Browsers automatically decrypt JWTs before display | The header always includes the raw signing secret | Signing proves integrity and authenticity, not confidentiality.
### sessions-vs-jwt | Cookies, Sessions & JWTs
Picture two ways a concert venue handles re-entry. In the coat-check style, you hand over your jacket, receive a numbered ticket, and the attendant checks the rack ledger every time you walk back in. In the stamped-wristband style, security checks your ID once at the gate, stamps your wrist with tamper-evident ink, and every guard trusts the stamp on sight.
A server-side session stores a user's login data in a central store (like Redis or Postgres) and sends the browser only a random session ID inside a cookie. A JWT (JSON Web Token) is a self-contained, cryptographically signed token holding claims like user ID and expiration time, allowing any server with the signing key to verify it without checking a session database.
Trace the trade-offs in the table below. Sessions make instant revocation effortless, delete one row in Redis and the user is logged out everywhere. Stateless JWTs avoid a session-store lookup on every request, which scales cleanly across services, but revoking a stolen JWT before it expires requires a short lifetime plus a refresh token flow or a denylist.
Always avoid putting passwords, payment details, or private secrets inside a JWT payload. Standard JWTs are only base64url-encoded and signed, meaning anyone holding the token can decode and read every field inside it.
@ table | Server-side sessions vs Stateless JWTs | Dimension | Server-Side Session | Stateless JWT
Where State Lives | Central store (Redis / DB) | Inside the token claims
Per-Request Lookup | Yes (reads session store) | No (verifies signature locally)
Instant Revocation | Easy (delete session record) | Harder (needs short TTL / denylist)
Cookie / Header | HttpOnly Secure SameSite cookie | Authorization Bearer header
### oauth-rbac | Password Hashing, RBAC & OAuth Basics
Think of running a hospital. Front-desk staff check your ID and issue a color-coded badge: a visitor badge opens only the lobby, a nurse badge opens the ward, and a surgeon badge opens the operating room. Meanwhile, nobody writes down patients' locker combinations in plain ink on a sticky note.
Password hashing turns a plain password into a one-way scrambled value using a slow, salted algorithm (like Argon2 or bcrypt) so stolen database dumps do not expose real passwords. RBAC (Role-Based Access Control) grants permissions to roles like admin or viewer rather than individual users. OAuth 2.0 lets a user delegate limited access to an app (like Sign in with Google) without sharing their password with that app.
Follow the table below separating authentication, authorization, and hashing. First, authentication answers who you are, often via password verification against a salted hash or an OAuth flow that exchanges a short-lived authorization code for an access token. Next, authorization answers what you are allowed to do by checking your role or explicit ownership rule on the target resource.
Always check object ownership on the server in addition to role checks. Verifying that a user has the role customer is not enough if they request GET /orders/999 belonging to a different customer, that broken check is one of the most common real-world vulnerabilities.
@ table | Core security building blocks in backend APIs | Mechanism | Question It Answers | Key Best Practice
Password Hashing | Is this password real? | Use Argon2 or bcrypt with unique salt
OAuth 2.0 / OIDC | Can this provider vouch for you? | Use Authorization Code flow with PKCE
RBAC | Does this role allow this action? | Default-deny and least privilege
Ownership Check | Does this user own this record? | Always filter queries by user or tenant ID

# Reliability & Scale
## Production Patterns
? A mobile client times out during checkout and retries POST /payments. What server-side pattern prevents charging the customer twice? | Require an idempotency key stored with the original transaction result | Increase the browser timeout to 5 minutes | Disable retries on all HTTP clients | Storing the idempotency key lets the server return the original result on retry.
? Why do production retry loops add random jitter to exponential backoff? | To spread out retries and avoid a synchronized thundering herd slamming a recovering service | To encrypt retry payloads in transit | To guarantee every retry succeeds on the second attempt | Without jitter, thousands of clients retry at the exact same second.
? In the cache-aside pattern, what happens right after a cache miss on GET /products/42? | The app reads from the database, stores the result in cache with a TTL, and returns it | The cache automatically queries the database on its own | The app returns 404 until a nightly batch fills the cache | Cache-aside puts the application in charge of filling the cache on misses.
### idempotency-retries | Idempotency Keys, Timeouts & Backoff
Imagine pressing the elevator call button when the lobby is crowded. Even if you tap it five times out of impatience, the building sends one elevator, not five identical cars. Payment APIs need that exact same safety guarantee when shaky mobile networks force clients to retry a request.
An idempotency key is a unique client-generated ID sent with a write request (like POST /payments) so the server remembers the first execution and returns the saved response on duplicates instead of charging twice. Timeouts cap how long a server waits on a slow downstream dependency, and exponential backoff with jitter waits progressively longer plus a random delay before each retry.
Trace the retry sequence below. When the first checkout call succeeds on the server but the response drops in transit, the client safely retries with the same idempotency key. The server sees that key already committed in its store, skips the payment gateway call, and immediately returns the original 201 receipt.
Never retry blindly without both a timeout and a retry cap. Unbounded retries against an already struggling database amplify traffic and turn a small slowdown into a full outage.
@ trace | Safe payment retry using an idempotency key | Attempt | Client Sends | Server Sees in Key Store | Outcome
Attempt 1 | Key: req-84a, $50 | Not found | Charges once, saves receipt, response drops
Attempt 2 (1s) | Key: req-84a, $50 | Found (completed) | Skips charge, returns saved 201 receipt
Conflict case | Key: req-84a, $90 | Found (different body) | Rejects with 409/422 payload mismatch
Slow downstream | Timeout after 3s | Wait + jitter before retry | Protects threads from hanging forever
### rate-limiting-caching | Rate Limiting & Cache-Aside
Picture a popular bakery with a single oven. A velvet rope limits how many customers can enter per minute so the baker never gets overwhelmed, and a warm glass display case near the register keeps the best-selling croissants ready so the baker does not have to fetch them from the back kitchen for every single order.
Rate limiting caps how many requests a client or IP can send in a time window (using algorithms like token bucket or sliding window) and replies with 429 Too Many Requests when exceeded. Cache-aside is a caching pattern where the application checks a fast cache (like Redis) first, falls back to the database on a miss, and writes the fetched value back into the cache with a TTL (time to live).
Follow the request path in the table below. On a hot read, the rate limiter admits the caller, the cache returns the product instantly in sub-millisecond time, and the database stays quiet. On a write or update, the application updates the database first and then deletes (invalidates) the stale cache entry so the next read refills fresh data.
Be careful with cache stampedes when a very popular key expires all at once. Adding a small random jitter to TTLs or using request coalescing ensures hundreds of concurrent misses do not hit the database at the exact same millisecond.
@ table | Request outcomes with rate limiting and cache-aside | Case | Rate Limit Check | Cache Result | Database Load
Normal hot read | Under limit (allow) | Hit (Redis) | Zero DB queries
First read / expired | Under limit (allow) | Miss -> load & store | 1 DB read
Product updated | Under limit (allow) | Invalidate key | 1 DB write
Abusive burst | Over limit -> 429 | Skipped completely | Protected (zero load)
`)
