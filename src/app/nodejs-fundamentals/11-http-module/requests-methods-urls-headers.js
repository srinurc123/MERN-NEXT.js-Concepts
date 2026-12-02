// ============================================================
// 1. CONCEPT NAME: HTTP Requests (Methods, URLs, Headers, and Body)
// ============================================================

/*
2. WHAT IS IT?
Inspecting what the client sent inside `req`:
- `req.method`: HTTP verb (`"GET"`, `"POST"`, `"PUT"`, `"DELETE"`).
- `req.url`: Request path + query string (`"/users?role=admin"`).
- `req.headers`: Lowercased header object (`req.headers["content-type"]`, `authorization`).
- Request Body: Because `req` is a **Readable Stream**, POST/PUT JSON bodies
  arrive in chunks (`req.on("data", ...)` -> `req.on("end", ...)`).

3. WHY DO WE NEED IT?
Real APIs must distinguish `GET /users` vs `POST /users`, read query filters,
check headers, and parse incoming JSON request bodies safely.

4. WHAT PROBLEM DOES IT SOLVE?
Extracts all incoming client request data cleanly without external body-parser packages.

5. SIMPLE REAL-LIFE ANALOGY
Opening a customer mail order: check the request type (`method`), destination desk
(`url`), envelope stamps (`headers`), and read the letter inside chunk-by-chunk (`req` stream).

6. BASIC SYNTAX
const { pathname, searchParams } = new URL(req.url, `http://${req.headers.host}`);
// Reading JSON body from `req` stream:
const chunks = [];
req.on("data", (chunk) => chunks.push(chunk));
req.on("end", () => { const body = JSON.parse(Buffer.concat(chunks).toString()); });
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const http = require("node:http");

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const body = req.method === "POST" ? await readJsonBody(req) : null;

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      method: req.method,
      pathname: parsedUrl.pathname,
      query: Object.fromEntries(parsedUrl.searchParams),
      customHeader: req.headers["x-client-app"],
      receivedBody: body,
    })
  );
});

// Self-test sending a POST request with query params, header, and JSON body
server.listen(0, "127.0.0.1", () => {
  const { port } = server.address();
  const payload = JSON.stringify({ name: "Asha" });

  const clientReq = http.request(
    {
      hostname: "127.0.0.1",
      port,
      path: "/api/users?active=true",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payload),
        "X-Client-App": "NodeTest",
      },
    },
    (clientRes) => {
      let data = "";
      clientRes.on("data", (c) => (data += c));
      clientRes.on("end", () => {
        console.log("Server echoed:", JSON.parse(data));
        server.close();
      });
    }
  );
  clientReq.end(payload);
});

/*
8. LINE-BY-LINE EXPLANATION
- `req.headers` keys are ALWAYS lowercased by Node (`"X-Client-App"` -> `req.headers["x-client-app"]`).
- `readJsonBody(req)` collects Buffer chunks, merges via `Buffer.concat`, and parses JSON.
- `new URL(req.url, ...)` extracts `pathname` and `searchParams`.

9. EXPECTED OUTPUT
Server echoed: {
  method: 'POST',
  pathname: '/api/users',
  query: { active: 'true' },
  customHeader: 'NodeTest',
  receivedBody: { name: 'Asha' }
}

10. HOW NODE.JS EXECUTES THIS
Node parses the HTTP status line & headers first, invokes your callback, and
streams any request body bytes asynchronously via `"data"` and `"end"` events.

11. COMMON MISTAKES
- Mistake 1: Looking up `req.headers["Content-Type"]` with capital letters—returns `undefined`!
  Node always lowercases header names (`req.headers["content-type"]`).
- Mistake 2: Trying to read `req.body` directly in pure `node:http`—`req.body` is
  NOT built in; you must read the `req` stream!

12. WHEN TO USE IT IN REAL PROJECTS
Parsing query strings, checking `Authorization` headers, reading JSON payloads safely.

13. IMPORTANT INTERVIEW POINTS
1. Why doesn't raw `node:http` have `req.body`? Because `req` is a Readable Stream—
   you read chunks via `"data"` + `"end"` (or `for await (const chunk of req)`).
2. What case are keys in `req.headers`? Always lowercase!

14. QUICK REVISION NOTES
- `req.method`, `req.url`, `req.headers` (always lowercase keys!).
- Use `new URL(req.url, base)` for pathname & query parameters.
- Read POST body via `req` stream chunks (`Buffer.concat`) + `JSON.parse` in `try/catch`.

15. PRACTICE EXERCISES
1. Add a 1MB body size guard inside `readJsonBody` that rejects if payload gets too large.
2. Rewrite `readJsonBody` using `for await (const chunk of req)`!
*/
