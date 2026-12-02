"use client";

// ============================================================
// A. CONCEPT NAME: Optimistic UI Updates & Pagination
// ============================================================

/*
B. WHAT IS IT?
- Optimistic UI: Updating the UI IMMEDIATELY when the user clicks "Like" or "Delete"
  (assuming the API call will succeed), and rolling back to the previous state ONLY
  if the API fails.
- Pagination: Loading lists page by page (`page`, `pageSize`, `hasMore`) instead
  of fetching 50,000 database records at once.

C. WHY DO WE NEED IT?
Optimistic UI makes apps feel instant (like Instagram/X Likes). Pagination keeps
APIs fast and prevents browser memory spikes.

D. REAL-LIFE EXAMPLE
Checking off a to-do item with a pencil immediately (`optimistic`) so the app feels
snappy, and only erasing the checkmark (`rollback`) if the server says "offline".

E. SYNTAX
const prev = items;
setItems(optimisticNext);
try { await apiCall(); } catch { setItems(prev); } // Rollback on failure!
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useState } from "react";

// Example 1 (Optimistic UI): Instant Like Toggle with Safe Rollback
export function OptimisticLikeButton({ initialLikes = 10, shouldFail = false }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(initialLikes);
  const [error, setError] = useState("");

  async function handleToggleLike() {
    const prevLiked = liked;
    const prevLikes = likes;

    // 1. Update UI immediately!
    setError("");
    setLiked(!prevLiked);
    setLikes(prevLiked ? prevLikes - 1 : prevLikes + 1);

    try {
      // 2. Sync with backend
      await new Promise((res, rej) =>
        setTimeout(() => (shouldFail ? rej(new Error("Network error")) : res()), 150)
      );
    } catch {
      // 3. Rollback to exact previous state if server fails
      setLiked(prevLiked);
      setLikes(prevLikes);
      setError("Could not save like. Reverted.");
    }
  }

  return (
    <div>
      <button onClick={handleToggleLike}>
        {liked ? "❤️" : "🤍"} {likes}
      </button>
      {error && <p>{error}</p>}
    </div>
  );
}

// Example 2 (Pagination): Clean Client-Side / API Page Slicing
export function PaginatedList({ items, pageSize = 5 }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const start = (page - 1) * pageSize;
  const visibleItems = items.slice(start, start + pageSize);

  return (
    <div>
      <ul>{visibleItems.map((item) => <li key={item}>{item}</li>)}</ul>
      <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
      <span> Page {page} of {totalPages} </span>
      <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
    </div>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. Clicking `❤️` immediately updates `liked` and `likes` before the 150ms request completes.
2. If `shouldFail` is `true`, `catch` restores `prevLiked` and `prevLikes` cleanly.
3. In `PaginatedList`, `items.slice((page - 1) * pageSize, start + pageSize)` computes
   the current slice without duplicating items in state.

H. COMMON MISTAKES
- Mistake 1: Using optimistic UI on critical actions like payments or irreversible
  deletes (users must wait for server confirmation on money/destructive actions!).
- Mistake 2: Storing `visibleItems` in its own `useState` alongside `page` and `items`
  (compute `visibleItems` during render instead!).

I. WHEN SHOULD I USE IT?
- Optimistic UI: Likes, bookmarks, toggling todo checkmarks, UI reordering.
- Pagination: Search results, admin tables, comment feeds, notifications.

J. IMPORTANT INTERVIEW POINTS
1. What is an Optimistic Update and when should you NOT use it? Instant UI update
   before server response with rollback on error; avoid for payments/critical actions.
2. Offset pagination (`?page=2&limit=10`) vs Cursor pagination (`?cursor=abc`):
   Offset is simple for numbered pages; Cursor prevents skipped/duplicate rows on
   live feeds (like Twitter/Instagram).

K. QUICK REVISION
- Save previous state before optimistic update, and rollback inside `catch`.
- Derive `visibleItems` and `totalPages` directly during render—don't duplicate in state.

L. PRACTICE QUESTIONS
1. What happens in `PaginatedList` if `items` shrinks (e.g. via a filter) while `page` is `5`?
   (Always reset `setPage(1)` when filters/search change!)
2. Name 1 action where optimistic UI is great and 1 where it's risky.
*/
