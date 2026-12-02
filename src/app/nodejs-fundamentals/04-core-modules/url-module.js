// ============================================================
// 1. CONCEPT NAME: The `URL` and `URLSearchParams` Core API
// ============================================================

/*
2. WHAT IS IT?
Node.js provides the standard WHATWG `URL` and `URLSearchParams` classes (globally
available or via `require("node:url")`) to safely parse, read, and modify web
URLs and query strings (`?page=2&sort=price`).

3. WHY DO WE NEED IT?
Manually splitting `req.url` with `.split("?")` and `.split("&")` breaks easily
on encoded characters (`%20`, `&`, `+`) or missing query parameters.

4. WHAT PROBLEM DOES IT SOLVE?
Safely extracts pathname, hostname, and query params—and properly URL-encodes values.

5. SIMPLE REAL-LIFE ANALOGY
An envelope parser that cleanly separates Country (`protocol`/`host`), Street
Address (`pathname`), and Apartment/Notes (`searchParams`) automatically.

6. BASIC SYNTAX
const url = new URL("https://example.com/products?category=books&page=2");
console.log(url.pathname);                    // "/products"
console.log(url.searchParams.get("page"));    // "2"
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Parsing a Full URL and Query Parameters
const apiUrl = new URL("https://api.shop.dev:8080/v1/items?search=usb%20hub&page=2");
console.log("Hostname:", apiUrl.hostname);
console.log("Port:", apiUrl.port);
console.log("Pathname:", apiUrl.pathname);
console.log("search param:", apiUrl.searchParams.get("search")); // Automatically decodes %20!
console.log("page param:", apiUrl.searchParams.get("page"));

// Example 2 (Real Node.js Usage): Parsing Incoming `http` `req.url` + Building Query Strings
function parseIncomingRequestUrl(reqUrl, host = "localhost:3000") {
  // `req.url` in Node HTTP is relative (e.g. "/users?role=admin&limit=10"),
  // so pass a base URL as the 2nd argument!
  const parsed = new URL(reqUrl, `http://${host}`);
  return {
    pathname: parsed.pathname,
    query: Object.fromEntries(parsed.searchParams.entries()),
  };
}

console.log("Parsed HTTP req:", parseIncomingRequestUrl("/users?role=admin&limit=10"));

const outParams = new URLSearchParams({ q: "c++ & node", page: "1" });
console.log("Encoded query string:", outParams.toString());

/*
8. LINE-BY-LINE EXPLANATION
- `new URL(str)` breaks the URL into clean properties (`hostname`, `pathname`, `searchParams`).
- Because `req.url` in `http.createServer` has no domain (`"/users?role=admin"`),
  passing `"http://localhost:3000"` as the 2nd arg makes `new URL(req.url, base)` work!
- `URLSearchParams` automatically encodes special characters (`&`, `+`, spaces).

9. EXPECTED OUTPUT
Hostname: api.shop.dev
Port: 8080
Pathname: /v1/items
search param: usb hub
page param: 2
Parsed HTTP req: { pathname: '/users', query: { role: 'admin', limit: '10' } }
Encoded query string: q=c%2B%2B+%26+node&page=1

10. HOW NODE.JS EXECUTES THIS
Uses Node's built-in WHATWG URL parser (shared standard with browsers).

11. COMMON MISTAKES
- Mistake 1: Calling `new URL("/users?a=1")` WITHOUT a base URL -> throws `TypeError: Invalid URL`!
- Mistake 2: Using legacy `url.parse()` instead of modern `new URL(...)`.

12. WHEN TO USE IT IN REAL PROJECTS
In every pure `node:http` server to read `pathname` and query parameters, or when
constructing external API URLs safely.

13. IMPORTANT INTERVIEW POINTS
1. How do you parse `req.url` in a raw Node.js HTTP server? `new URL(req.url, "http://localhost")`.
2. What type does `searchParams.get("page")` return? Always a `string` (or `null` if missing)!

14. QUICK REVISION NOTES
- Use `new URL(req.url, base)` instead of string `.split("?")`.
- `searchParams.get()` returns a string or `null`.
- `URLSearchParams` safely handles encoding (`&`, spaces, `+`).

15. PRACTICE EXERCISES
1. Parse `"/orders?status=paid&sort=desc"` and extract `status` and `sort`.
2. Build a query string for `{ tag: "node js", limit: 20 }` using `URLSearchParams`.
*/
