"use client";

// ============================================================
// A. CONCEPT NAME: Race Conditions & AbortController in useEffect
// ============================================================

/*
B. WHAT IS IT?
A race condition happens when two API requests start in order (Request #1 for
`"user 1"`, then Request #2 for `"user 2"`), but Request #1 finishes SLOWER and
overwrites the newer UI with stale data!
`AbortController` lets `useEffect`'s cleanup cancel the old in-flight `fetch`
request whenever dependencies change or the component unmounts.

C. WHY DO WE NEED IT?
Without cancelling stale requests, clicking tabs quickly or typing fast in a
search bar shows the wrong user/results on screen!

D. REAL-LIFE EXAMPLE
Ordering pizza #1, then immediately changing your mind to pizza #2—if you don't
cancel order #1 (`controller.abort()`), delivery #1 might arrive last and replace
your pizza #2 on the table!

E. SYNTAX
useEffect(() => {
  const controller = new AbortController();
  fetch(url, { signal: controller.signal }).then(...);
  return () => controller.abort();
}, [url]);
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useEffect, useState } from "react";

export function TabbedPostViewer({ postId }) {
  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPost() {
      setError(null);
      try {
        const res = await fetch(`/api/posts/${postId}`, {
          signal: controller.signal, // Connects fetch to AbortController
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setPost(data);
      } catch (err) {
        // Aborting throws `AbortError`—that's expected cleanup, NOT a real error!
        if (err.name === "AbortError") return;
        setError(err.message);
      }
    }

    loadPost();

    // Cleanup runs right before the next `postId` effect or on unmount
    return () => controller.abort();
  }, [postId]);

  if (error) return <p>Error: {error}</p>;
  return <div>{post ? <h4>{post.title}</h4> : "Loading post..."}</div>;
}

/*
G. STEP-BY-STEP EXECUTION
1. `postId` is `1` -> Effect starts `fetch("/api/posts/1")` with `controller1.signal`.
2. User immediately clicks Tab `2` (`postId = 2`) before #1 finishes.
3. React runs cleanup `() => controller1.abort()`, cancelling request #1 (`AbortError`
   is ignored in `catch`), then starts request #2 cleanly!

H. COMMON MISTAKES
- Mistake 1: Showing an error banner when `err.name === "AbortError"`! Always ignore `AbortError`.
- Mistake 2: Creating `const controller = new AbortController()` outside `useEffect`
  (once aborted, a controller stays aborted forever—create a fresh one per effect run!).

I. WHEN SHOULD I USE IT?
Whenever `useEffect` fetches data based on changing props/state (`id`, `searchQuery`,
`page`, `filters`).

J. IMPORTANT INTERVIEW POINTS
1. How do you prevent race conditions in React `useEffect` data fetching?
   Either `AbortController` (`controller.abort()` in cleanup) or a boolean `ignore` flag.
2. What error name does an aborted `fetch` throw? `"AbortError"`.

K. QUICK REVISION
- Create a fresh `new AbortController()` inside `useEffect`.
- Pass `{ signal: controller.signal }` to `fetch` and call `controller.abort()` in cleanup.
- Ignore `err.name === "AbortError"` in `catch`.

L. PRACTICE QUESTIONS
1. Why must `new AbortController()` be created INSIDE `useEffect` rather than outside?
2. What happens in React Strict Mode in dev if your `fetch` uses `AbortController`?
   (The first dev mount's fetch aborts cleanly, and the second runs normally!)
*/
