// ============================================================
// A. CONCEPT NAME: Working with API Data Safely
// ============================================================

/*
B. WHAT IS IT?
Real API responses can be slow, fail, return partial/null fields, or arrive as
empty arrays. Working with API data cleanly means managing:
- States: `loading`, `error`, `empty`, `success`
- Defensive reading (`?.`, `??`, `Array.isArray`)
- Normalizing backend field names (`snake_case` -> `camelCase`) in one place.

C. WHY DO WE NEED IT?
Most frontend crashes (`Cannot read properties of undefined (reading 'map')`)
happen when developers assume API data is always present and perfectly shaped.

D. REAL-LIFE EXAMPLE
Checking a delivery box before serving guests: verify it arrived (`!res.ok`),
check nothing is broken (`try/catch`), and handle an empty box gracefully.

E. SYNTAX
function normalizeUser(raw) {
  return {
    id: raw?.id ?? "",
    fullName: raw?.full_name ?? "Guest",
    roles: Array.isArray(raw?.roles) ? raw.roles : [],
  };
}
*/

// ============================================================
// F. EXAMPLES
// ============================================================

function normalizeProductsResponse(apiPayload) {
  const rawItems = Array.isArray(apiPayload?.data?.items) ? apiPayload.data.items : [];

  return rawItems.map((item) => ({
    id: item.product_id,
    title: item.title?.trim() || "Untitled Product",
    price: typeof item.price_cents === "number" ? item.price_cents / 100 : 0,
    thumbnail: item.images?.[0] ?? "/placeholder.png",
  }));
}

async function fetchDashboardState(mockApiFn) {
  const state = { status: "loading", data: [], error: null };

  try {
    const res = await mockApiFn();
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    const json = await res.json();
    const items = normalizeProductsResponse(json);

    return {
      status: items.length === 0 ? "empty" : "success",
      data: items,
      error: null,
    };
  } catch (err) {
    return { ...state, status: "error", error: err.message };
  }
}

// Test with messy API data (missing image, snake_case keys)
fetchDashboardState(async () => ({
  ok: true,
  status: 200,
  json: async () => ({
    data: {
      items: [{ product_id: "p1", title: "  USB-C Hub ", price_cents: 1999, images: [] }],
    },
  }),
})).then((res) => console.log("Dashboard state:", res));

/*
G. STEP-BY-STEP EXECUTION
1. `fetchDashboardState` checks `res.ok`, parses JSON, and passes it to `normalizeProductsResponse`.
2. `Array.isArray(...)` prevents `.map()` from crashing if `items` is missing/null.
3. Missing `images[0]` safely falls back to `"/placeholder.png"`.
4. Returns a predictable `{ status, data, error }` object for the UI.

Expected Output:
Dashboard state: {
  status: 'success',
  data: [ { id: 'p1', title: 'USB-C Hub', price: 19.99, thumbnail: '/placeholder.png' } ],
  error: null
}
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Doing `data.items.map(...)` without checking `Array.isArray(data?.items)`.
// Mistake 2: Scattering `raw.user_profile?.first_name` across 15 components instead
//   of normalizing API data once right after `fetch()`.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// In every API service / React custom hook (`useUsers`, React Query `select`, Next.js fetchers).

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. What 4 UI states should every async API screen handle? Loading, Error, Empty, Success.
// 2. Why normalize API responses? Keeps UI components clean and shields them from backend renames.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Always guard API arrays with `Array.isArray(...)` and objects with `?.` + `??`.
// - Normalize `snake_case` -> `camelCase` in one adapter function.
// - Explicitly handle loading, error, empty, and success states.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Call `fetchDashboardState` with `{ ok: true, json: async () => ({ data: {} }) }` -> what is `status`? (`"empty"`)
// 2. Why is `typeof x === "number"` safer than `x || 0` for price? (Preserves `0`!)
