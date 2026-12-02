// ============================================================
// 1. CONCEPT NAME: Basic Routing with Pure Node.js `http`
// ============================================================

/*
2. WHAT IS IT?
Routing means checking `req.method` + URL `pathname` to decide which handler
logic runs (`GET /api/tasks`, `POST /api/tasks`, `404 Not Found`)—using plain
Node.js `http` without Express!

3. WHY DO WE NEED IT?
Demonstrates how routing actually works under the hood before any framework
magic is involved.

4. WHAT PROBLEM DOES IT SOLVE?
Organizes multiple endpoints cleanly in one HTTP server.

5. SIMPLE REAL-LIFE ANALOGY
A front-desk receptionist checking BOTH what you want (`GET` vs `POST`) and
which room you asked for (`/users` vs `/orders`) and directing you accordingly.

6. BASIC SYNTAX
if (req.method === "GET" && pathname === "/users") { ... }
else if (req.method === "POST" && pathname === "/users") { ... }
else { sendJson(res, 404, { error: "Not Found" }); }
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const http = require("node:http");

const books = [{ id: 1, title: "Node.js Guide" }];

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

async function readJson(req, maxBytes = 1024 * 64) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) throw new Error("Payload too large");
    chunks.push(chunk);
  }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  try {
    if (req.method === "GET" && pathname === "/") {
      return sendJson(res, 200, { message: "Welcome to Book API" });
    }
    if (req.method === "GET" && pathname === "/api/books") {
      return sendJson(res, 200, { books });
    }
    // Dynamic route param: GET /api/books/:id
    const idMatch = req.method === "GET" && pathname.match(/^\/api\/books\/(\d+)$/);
    if (idMatch) {
      const book = books.find((b) => b.id === Number(idMatch[1]));
      return book ? sendJson(res, 200, book) : sendJson(res, 404, { error: "Book not found" });
    }
    if (req.method === "POST" && pathname === "/api/books") {
      const body = await readJson(req);
      if (!body.title) return sendJson(res, 400, { error: "title is required" });
      const newBook = { id: books.length + 1, title: body.title };
      books.push(newBook);
      return sendJson(res, 201, newBook);
    }
    return sendJson(res, 404, { error: "Route not found" });
  } catch (err) {
    return sendJson(res, 400, { error: err.message });
  }
});

// Self-test GET, POST, and 404 cleanly
server.listen(0, "127.0.0.1", async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const postRes = await fetch(`${base}/api/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Event Loop Mastery" }),
  });
  console.log("POST /api/books ->", postRes.status, await postRes.json());

  const listRes = await fetch(`${base}/api/books`);
  console.log("GET /api/books ->", listRes.status, await listRes.json());

  server.close();
});

/*
8. LINE-BY-LINE EXPLANATION
- `for await (const chunk of req)` iterates the `req` Readable stream cleanly using `async/await`.
- Matches `(req.method, pathname)` for `GET /`, `GET /api/books`, `POST /api/books`,
  returning `400` on missing `title`, `201` on creation, and `404` for unknown routes.

9. EXPECTED OUTPUT
POST /api/books -> 201 { id: 2, title: 'Event Loop Mastery' }
GET /api/books -> 200 { books: [ { id: 1, title: 'Node.js Guide' }, { id: 2, title: 'Event Loop Mastery' } ] }

10. HOW NODE.JS EXECUTES THIS
Each request runs the async listener independently while `books` remains in memory.

11. COMMON MISTAKES
- Mistake: Matching `req.url === "/api/books"` without stripping query params—
  `/api/books?page=1` won't equal `"/api/books"`! Always parse `pathname` with `new URL(...)`.

12. WHEN TO USE IT IN REAL PROJECTS
Simple internal APIs, CLI preview servers, webhook receivers, or coding interviews!

13. IMPORTANT INTERVIEW POINTS
1. How do you match routes with dynamic IDs like `/api/books/2` in pure `node:http`?
   Use a regex or `pathname.split("/")` (e.g., `pathname.match(/^\/api\/books\/(\d+)$/)`).
2. Why use `for await (const chunk of req)`? Readable streams implement async iteration natively!

14. QUICK REVISION NOTES
- Always extract `pathname` using `new URL(...)` before matching routes.
- Match BOTH `req.method` and `pathname`.
- Return `400` for invalid client payloads, `201` for created items, `404` for unknown routes.

15. PRACTICE EXERCISES
1. Add `GET /api/books/:id` matching `/api/books/1` and returning `404` if not found.
2. Add `DELETE /api/books/:id` returning `200` or `404`.
*/
