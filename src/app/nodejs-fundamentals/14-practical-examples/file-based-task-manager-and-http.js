// ============================================================
// 1. CONCEPT NAME: File-Based Task Manager + Pure `node:http` Server
// ============================================================

/*
2. WHAT IS IT?
A complete mini backend built using ONLY Node.js built-ins (`http`, `fs/promises`,
`path`, `crypto`)—storing tasks in a JSON file and exposing `GET /tasks` and
`POST /tasks` endpoints with proper validation and error handling!

3. WHY DO WE NEED IT?
Brings together everything in this library (`http`, `fs/promises`, `path`, `crypto`,
`URL`, `async/await`, `try/catch`, `Buffer`, graceful close) in one realistic app!

4. WHAT PROBLEM DOES IT SOLVE?
Proves you can build a working API with persistent storage using pure Node.js
fundamentals without relying blindly on frameworks.

5. SIMPLE REAL-LIFE ANALOGY
A small reception desk (`http.createServer`) that reads and writes appointments
in a physical binder (`tasks.json`).

6. BASIC SYNTAX
// GET  /tasks -> reads tasks.json -> returns 200 JSON array
// POST /tasks -> validates body -> appends task -> writes tasks.json -> returns 201
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const http = require("node:http");
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {};
}

async function createTaskServer(dbPath) {
  async function loadTasks() {
    try {
      return JSON.parse(await fsp.readFile(dbPath, "utf8"));
    } catch (err) {
      if (err.code === "ENOENT") return [];
      throw err;
    }
  }

  return http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://localhost");
    try {
      if (req.method === "GET" && pathname === "/tasks") {
        const tasks = await loadTasks();
        return sendJson(res, 200, { tasks });
      }
      if (req.method === "POST" && pathname === "/tasks") {
        let body;
        try {
          body = await readJsonBody(req);
        } catch {
          return sendJson(res, 400, { error: "Invalid JSON body" });
        }
        if (!body.title?.trim()) {
          return sendJson(res, 400, { error: "Task title is required" });
        }
        const tasks = await loadTasks();
        const newTask = { id: crypto.randomUUID(), title: body.title.trim(), done: false };
        tasks.push(newTask);
        await fsp.writeFile(dbPath, JSON.stringify(tasks, null, 2), "utf8");
        return sendJson(res, 201, newTask);
      }
      return sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  });
}

// Self-test end-to-end against temp JSON file, then clean up!
async function main() {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "node-task-api-"));
  const dbPath = path.join(dir, "tasks.json");
  const server = await createTaskServer(dbPath);

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const createRes = await fetch(`${baseUrl}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Master Node.js built-ins" }),
  });
  console.log("POST /tasks ->", createRes.status, await createRes.json());

  const listRes = await fetch(`${baseUrl}/tasks`);
  console.log("GET /tasks ->", listRes.status, await listRes.json());

  await new Promise((resolve) => server.close(resolve));
  await fsp.rm(dir, { recursive: true, force: true });
}

main();

/*
8. LINE-BY-LINE EXPLANATION
- `loadTasks()` safely returns `[]` on `ENOENT` if `tasks.json` hasn't been created yet.
- `POST /tasks` reads streamed JSON body, validates `title`, assigns a UUID via
  `crypto.randomUUID()`, saves to disk, and returns `201 Created`.
- `GET /tasks` reads persisted tasks and returns `200 OK`.

9. EXPECTED OUTPUT
POST /tasks -> 201 { id: '<uuid>', title: 'Master Node.js built-ins', done: false }
GET /tasks -> 200 { tasks: [ { id: '<uuid>', title: 'Master Node.js built-ins', done: false } ] }

10. HOW NODE.JS EXECUTES THIS
Handles incoming HTTP connections via `node:http` while delegating file reads/writes
non-blockingly via `fs/promises` + Libuv.

11. COMMON MISTAKES
- Mistake: Using `fs.readFileSync` / `writeFileSync` inside `createServer` handlers,
  blocking every concurrent HTTP user!

12. WHEN TO USE IT IN REAL PROJECTS
Great foundation before learning frameworks, and a classic 1-year Node.js take-home/live task!

13. IMPORTANT INTERVIEW POINTS
1. Which built-in modules did this mini API use? `node:http`, `node:fs/promises`,
   `node:path`, `node:crypto`, and `URL`.
2. What happens if two `POST /tasks` requests arrive at the exact same millisecond?
   Concurrent read-modify-write on a single JSON file can race (which is why real
   production apps eventually move to a database or write queue!).

14. QUICK REVISION NOTES
- Pure Node.js can build complete JSON APIs using `http` + `fs/promises` + `URL`.
- Always validate payloads (`400`), catch errors (`500`), and call `res.end()`.

15. PRACTICE EXERCISES
1. Add `PATCH /tasks/:id` to toggle `done: true/false`.
2. Add `DELETE /tasks/:id` to remove a task from `tasks.json`.
*/
