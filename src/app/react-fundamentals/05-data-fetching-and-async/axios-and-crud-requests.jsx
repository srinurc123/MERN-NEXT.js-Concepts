"use client";

// ============================================================
// A. CONCEPT NAME: Axios Basics, CRUD Requests (GET/POST/PUT/PATCH/DELETE) & Reusable API Helper
// ============================================================

/*
B. WHAT IS IT?
Frontend apps talk to backend APIs using HTTP methods:
- `GET`: Read data
- `POST`: Create new resource
- `PUT`: Replace an entire resource
- `PATCH`: Update specific fields of a resource
- `DELETE`: Remove a resource
Developers use either the built-in **Fetch API** or **Axios** (a popular HTTP
client that auto-parses JSON, rejects on 4xx/5xx errors, and supports baseURL/interceptors).

C. WHY DO WE NEED IT?
Knowing Fetch vs Axios AND extracting a reusable API helper avoids repeating
headers, `baseURL`, and error checks in every component.

D. REAL-LIFE EXAMPLE
A reusable delivery service (`apiRequest` / `axios.create`) where your office
address (`baseURL`) and standard packaging (`Content-Type: application/json`)
are pre-filled once.

E. SYNTAX
// Fetch reusable helper:
// const data = await apiClient("/users", { method: "POST", body: { name: "Asha" } });
//
// Axios equivalent (when `axios` is installed):
// const api = axios.create({ baseURL: "/api", timeout: 5000 });
// const { data } = await api.post("/users", { name: "Asha" });
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

// Example 1: Reusable Fetch API Client (Works Everywhere with Zero Packages!)
export async function apiRequest(endpoint, { method = "GET", body, signal } = {}) {
  const res = await fetch(`/api${endpoint}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || `HTTP Error ${res.status}`);
  }
  return data;
}

// Example 2: CRUD Actions Using Reusable Helper + Axios Comparison Reference
/*
// Equivalent Axios setup if using `npm install axios`:
// import axios from "axios";
// const api = axios.create({ baseURL: "/api", headers: { "Content-Type": "application/json" } });
// await api.get("/todos");
// await api.post("/todos", { title: "Learn Axios" });
// await api.patch("/todos/1", { done: true });
// await api.delete("/todos/1");
*/

export function TodoCrudActions() {
  const [status, setStatus] = useState("Idle");

  async function runAction(label, fn) {
    setStatus(`${label}...`);
    try {
      await fn();
      setStatus(`${label} succeeded`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  }

  return (
    <div>
      <p>Status: {status}</p>
      <button onClick={() => runAction("GET", () => apiRequest("/todos"))}>Load</button>
      <button onClick={() => runAction("POST", () => apiRequest("/todos", { method: "POST", body: { title: "Task" } }))}>Create</button>
      <button onClick={() => runAction("PATCH", () => apiRequest("/todos/1", { method: "PATCH", body: { done: true } }))}>Toggle</button>
      <button onClick={() => runAction("PUT", () => apiRequest("/todos/1", { method: "PUT", body: { title: "Replaced", done: false } }))}>Replace</button>
      <button onClick={() => runAction("DELETE", () => apiRequest("/todos/1", { method: "DELETE" }))}>Delete</button>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. `apiRequest` centralizes `/api` prefix, JSON headers, `JSON.stringify`, and
   checks `!res.ok` so 4xx/5xx responses throw cleanly just like Axios does!
2. `TodoCrudActions` triggers GET/POST/PATCH/PUT/DELETE with clean loading/error state.

H. COMMON MISTAKES
- Mistake 1: Using `PUT` when you only want to update one field (e.g., `done: true`)—use `PATCH`!
- Mistake 2: Forgetting `if (!res.ok) throw ...` in `fetch` (Axios throws automatically on 404/500, `fetch` does NOT!).

I. WHEN SHOULD I USE IT?
Always extract a shared `apiRequest` (Fetch) or `axios.create()` instance into `src/lib/api.js`.

J. IMPORTANT INTERVIEW POINTS
1. `fetch` vs `axios`:
   - `fetch` is built-in (zero bundle size), needs manual `res.json()` and `!res.ok` check.
   - `axios` auto-parses JSON, rejects on 4xx/5xx, supports interceptors & timeouts easily.
2. `PUT` vs `PATCH`: `PUT` replaces the entire resource; `PATCH` updates partial fields.

K. QUICK REVISION
- Centralize API calls in one reusable client (`apiRequest` or `axios.create`).
- `GET` read, `POST` create, `PUT` full replace, `PATCH` partial update, `DELETE` remove.
- `fetch` doesn't reject on 404/500—always check `res.ok`.

L. PRACTICE QUESTIONS
1. Add an `Authorization: Bearer <token>` header option to `apiRequest`.
2. Name 3 differences between `fetch()` and `axios`.
*/
