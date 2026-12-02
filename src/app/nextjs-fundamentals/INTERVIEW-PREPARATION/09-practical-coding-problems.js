// ============================================================
// NEXT.JS INTERVIEW PREP: 09 - Practical Coding Problems (All 9 Required Tasks)
// ============================================================
// Covers: Dynamic routes, Data fetching, Server & Client Components, Route Handlers,
// Server Actions, Loading & Error states, Search params, Metadata, Protected pages.
import React, { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { NextResponse } from "next/server";

// ------------------------------------------------------------
// 1. Dynamic Route + Metadata (`app/blog/[slug]/page.js`)
// Problem: Read `[slug]` asynchronously, generate dynamic title, and show 404 if missing.
// ------------------------------------------------------------
export async function generateBlogMetadata({ params }) {
  const { slug } = await params;
  return { title: `${slug.replaceAll("-", " ")} | Blog` };
}

export async function DynamicBlogPage({ params }) {
  const { slug } = await params;
  if (!slug || slug === "missing") notFound();
  return <article><h1>Post: {slug}</h1></article>;
}

// ------------------------------------------------------------
// 2 & 3. Data Fetching in Server Component + Parallel Fetch + Streaming `<Suspense>`
// Problem: Render fast page shell immediately while streaming slow comments.
// ------------------------------------------------------------
async function SlowComments() {
  const comments = await Promise.resolve(["Great post!", "Very clear!"]);
  return <ul>{comments.map((c, i) => <li key={i}>{c}</li>)}</ul>;
}

export function BlogWithStreaming() {
  return (
    <section>
      <h2>Article Content</h2>
      <Suspense fallback={<p>Loading comments...</p>}>
        <SlowComments />
      </Suspense>
    </section>
  );
}

// ------------------------------------------------------------
// 4. Server & Client Component Composition (`children` pattern)
// Problem: Wrap a Server Component inside an interactive Client toggle without
// turning the Server Component into client JS.
// ------------------------------------------------------------
export function ServerParentComposition({ ClientToggle, ServerDetails }) {
  return (
    <ClientToggle>
      <ServerDetails />
    </ClientToggle>
  );
}

// ------------------------------------------------------------
// 5. Route Handler (`POST /api/todos` with validation & status codes)
// ------------------------------------------------------------
export async function createTodoRouteHandler(request) {
  const body = await request.json().catch(() => null);
  const title = body?.title?.trim();
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  return NextResponse.json({ id: Date.now(), title, done: false }, { status: 201 });
}

// ------------------------------------------------------------
// 6. Server Action Form Submission (`"use server"` + validation + revalidation)
// ------------------------------------------------------------
export async function createFeedbackServerAction(_prevState, formData) {
  "use server";
  const text = String(formData.get("feedback") ?? "").trim();
  if (text.length < 3) return { ok: false, error: "Too short" };
  // await db.feedback.insert({ text });
  // revalidatePath("/feedback");
  return { ok: true, error: null };
}

// ------------------------------------------------------------
// 7. Loading & Error State Boundary (`loading.js` & `error.js` — note `"use client"` required on `error.js`!)
// ------------------------------------------------------------
export function RouteLoadingSkeleton() {
  return <p aria-busy="true">Loading data...</p>;
}
export function RouteErrorFallback({ error, retry, reset }) {
  return (
    <div role="alert">
      <p>Error: {error?.message || `Digest: ${error?.digest ?? "n/a"}`}</p>
      <button onClick={() => (retry ? retry() : reset())}>Retry</button>
    </div>
  );
}

// ------------------------------------------------------------
// 8. Search Parameters Filtering (`await searchParams` in Server Component)
// ------------------------------------------------------------
export async function SearchResultsPage({ searchParams }) {
  const { q = "", page = "1" } = await searchParams;
  const pageNum = Math.max(1, Number(page) || 1);
  return <p>Showing results for &quot;{q}&quot; on page {pageNum}</p>;
}

// ------------------------------------------------------------
// 9. Protected Server Page Basics (`await cookies()` + `redirect`)
// ------------------------------------------------------------
export async function ProtectedAdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  if (!token) redirect("/login");
  return <h1>Protected Admin Dashboard</h1>;
}
