/*
===============================================================================
  FILE: 19-pagination-and-search.js
  TOPICS: Offset Pagination (skip/limit) vs Cursor/Keyset Pagination, Text Search ($text), Atlas Search
  QUESTIONS:
   37. Pagination: skip/limit vs cursor (range) based
   38. Text search and Atlas Search basics
===============================================================================
*/

// ============================================================================
// QUESTION 37: Pagination: skip/limit vs cursor (range) based (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests why `.skip(100000).limit(20)` collapses at scale (scanning and discarding
   100,000 rows!), how **Cursor / Keyset Pagination** stays constant O(log n) at page 10,000,
   and tie-breaker handling when timestamps collide!

3. What problem it solves:
   Keeps infinite feeds, activity logs, and large tables fast at deep pages AND
   prevents duplicate/skipped items when new records are inserted while paging!

4. Explanation in simple English:
   - **Offset Pagination (`skip` + `limit`)**:
     "Skip the first 100,000 rows, then give me 20."
     MongoDB STILL walks past all 100,000 index/doc entries to count them—getting slower
     every page (`O(skip + limit)`), AND new inserts shift page boundaries (causing duplicates!).
   - **Cursor (Keyset / Range) Pagination**:
     Remember the last item seen on Page 1 (`lastCreatedAt`, `lastId`), and ask for:
     *"Give me the next 20 items strictly AFTER `(lastCreatedAt, lastId)`!"*
     With an index `{ createdAt: -1, _id: -1 }`, MongoDB jumps directly in O(log n) regardless of depth!

5. Sample data (`use feed_db`):
*/
const sampleFeed = [
  { _id: "m4", title: "Post 4", createdAt: new Date("2026-04-04T10:00:00Z") },
  { _id: "m3", title: "Post 3", createdAt: new Date("2026-04-03T10:00:00Z") },
  { _id: "m2", title: "Post 2", createdAt: new Date("2026-04-03T10:00:00Z") }, // Same timestamp tie as m3!
  { _id: "m1", title: "Post 1", createdAt: new Date("2026-04-01T10:00:00Z") },
];

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right tie-breaker cursor):

   // --- mongosh (fresh database setup) ---
   use feed_db;
   db.posts.insertMany([
     { _id: "m4", title: "Post 4", createdAt: ISODate("2026-04-04T10:00:00Z") },
     { _id: "m3", title: "Post 3", createdAt: ISODate("2026-04-03T10:00:00Z") },
     { _id: "m2", title: "Post 2", createdAt: ISODate("2026-04-03T10:00:00Z") },
     { _id: "m1", title: "Post 1", createdAt: ISODate("2026-04-01T10:00:00Z") }
   ]);
   db.posts.createIndex({ createdAt: -1, _id: -1 });

   // Offset pagination (OK for small admin tables <= 1000 rows, slow for deep pages!)
   db.posts.find().sort({ createdAt: -1, _id: -1 }).skip(2).limit(2);

   // WRONG WAY (Cursor without `_id` tie-breaker!):
   // Page 1 returns [m4, m3]. Next cursor uses `createdAt < m3.createdAt` -> SKIPS `m2` permanently!
   // db.posts.find({ createdAt: { $lt: ISODate("2026-04-03T10:00:00Z") } }).sort({ createdAt: -1 }).limit(2);

   // RIGHT WAY (Keyset / Cursor pagination WITH `_id` tie-breaker!):
   // Page 1 (limit 2): returns [m4, m3]
   db.posts.find().sort({ createdAt: -1, _id: -1 }).limit(2);

   // Page 2 using last item `m3` (`createdAt: 2026-04-03T10:00:00Z, _id: "m3"`):
   db.posts.find({
     $or: [
       { createdAt: { $lt: ISODate("2026-04-03T10:00:00Z") } },
       { createdAt: ISODate("2026-04-03T10:00:00Z"), _id: { $lt: "m3" } }
     ]
   }).sort({ createdAt: -1, _id: -1 }).limit(2);

   // --- Node.js (`mongodb` driver) clean `limit + 1` helper for `hasMore` ---
   // async function getFeedPage(db, cursor = null, limit = 20) {
   //   const filter = cursor
   //     ? { $or: [{ createdAt: { $lt: cursor.createdAt } }, { createdAt: cursor.createdAt, _id: { $lt: cursor.id } }] }
   //     : {};
   //   // Fetch limit + 1 to detect `hasMore` WITHOUT running a separate `countDocuments()` query!
   //   const rows = await db.collection("posts").find(filter).sort({ createdAt: -1, _id: -1 }).limit(limit + 1).toArray();
   //   const hasMore = rows.length > limit;
   //   const items = hasMore ? rows.slice(0, limit) : rows;
   //   const last = items[items.length - 1];
   //   return {
   //     items,
   //     hasMore,
   //     nextCursor: hasMore && last ? { createdAt: last.createdAt, id: last._id } : null,
   //   };
   // }

7. Expected output:
   - Page 1 (`limit 2`): `[ m4, m3 ]`.
   - Wrong cursor (`createdAt < 2026-04-03`): returns `[ m1 ]` (**`m2` was skipped!**).
   - Right cursor with `$or` tie-breaker (`_id < "m3"`): returns `[ m2, m1 ]` (**zero skipped items!**).

8. How it works internally:
   - Offset `skip(100000)` still walks 100,000 B-tree leaf entries sequentially and discards them before returning 20.
   - Cursor pagination seeks directly into `{ createdAt: -1, _id: -1 }` at the cursor position in O(log N) and reads only `limit + 1` keys!

9. Edge cases and gotchas:
   - **Tied sort values**: Two posts created in the same millisecond crash naive `createdAt < last` cursors (`m2` skipped!)—always pair with unique `_id`!
   - **Arbitrary page jumps ("Jump to Page 47")**: Cursor pagination only supports Next/Prev, NOT random page jumping—that's the trade-off! Use Offset pagination for small admin tables that require numbered page jumps.
   - **Detecting `hasMore` cheaply**: Request `limit + 1` docs; if `rows.length > limit`, `hasMore = true` (zero extra `countDocuments` query!).

10. Performance notes:
    - Index `{ createdAt: -1, _id: -1 }` ensures both `$or` branches use `IXSCAN` with zero `SORT` stage.
    - SQL comparison: `WHERE (created_at, id) < ('2026-04-03', 'm3') ORDER BY created_at DESC, id DESC LIMIT 2;` (Keyset/Seek pagination).

11. Common follow-up questions:
    - Q: Why not use `_id` (`ObjectId`) alone as the cursor?
      A: If sorting by creation order only, `_id` alone works great (`{ _id: { $lt: lastId } }`) with NO `$or` needed! You only need the compound `(sortField, _id)` cursor when sorting by another field (`createdAt`, `price`, `likes`) that can have ties or edits!
    - Q: Why does `countDocuments({})` get slow on 50M rows?
      A: Exact `countDocuments(filter)` scans matching index/collection entries; use `estimatedDocumentCount()` for collection totals or `limit + 1` for infinite scroll `hasMore`.
    - Q: How do you safely pass a cursor to a frontend client?
      A: Encode `{ createdAt, id }` as opaque Base64 JSON (`Buffer.from(JSON.stringify(...)).toString("base64url")`) and validate on the server.

12. Mistakes to avoid:
    - Using `.skip(page * limit)` on million-row infinite feeds.
    - Writing cursor pagination on non-unique `createdAt` without `_id` as a tie-breaker.

13. One-line answer:
    "Use `skip`/`limit` only for small datasets needing arbitrary page jumps (since `skip` scans and discards skipped rows), and use cursor/keyset pagination (`(sortField, _id)` with an index + `limit + 1`) for constant-time deep feeds."
*/


// ============================================================================
// QUESTION 38: Text search and Atlas Search basics (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests knowing built-in MongoDB `$text` index capabilities AND its limitations
   (why production apps use **Atlas Search** / Lucene for fuzzy typos, autocomplete,
   and partial word matching instead of `$regex` or basic `$text`).

3. What problem it solves:
   Implementing full-text keyword search, relevance ranking (`textScore`), and typo-tolerant
   autocomplete across product catalogs, docs, and articles.

4. Explanation in simple English:
   - **Built-in `$text` Search**:
     - Create ONE `"text"` index per collection: `db.articles.createIndex({ title: "text", body: "text" }, { weights: { title: 5, body: 1 } })`.
     - Tokenizes words, removes stop words (`"the"`, `"a"`), and stems words (`"running"` -> `"run"`).
     - Sort by relevance using `{ score: { $meta: "textScore" } }`.
     - *Limitations*: NO fuzzy typo tolerance (`"monogdb"` won't match `"mongodb"`), NO prefix/substring autocomplete (`"java"` won't match `"javascript"`), only 1 text index per collection!
   - **MongoDB Atlas Search (`$search` aggregation stage)**:
     - Powered by **Apache Lucene** right inside MongoDB Atlas (no separate Elasticsearch sync pipeline needed!).
     - Supports fuzzy typo matching (`fuzzy: { maxEdits: 1 }`), n-gram autocomplete, synonyms, facets, and highlight snippets!

5. Sample data (`use search_db`):
*/
const sampleArticles = [
  { _id: "a1", title: "MongoDB Indexing Guide", body: "Learn compound indexes and ESR rules." },
  { _id: "a2", title: "Running Node.js in Production", body: "Connection pooling and error handling." },
  { _id: "a3", title: "React Hooks Deep Dive", body: "Master useState, useEffect, and indexing lists." },
];

/*
6. Query / code (mongosh `$text` search + Atlas Search `$search` aggregation + Wrong vs Right):

   // --- mongosh (fresh database setup for built-in `$text`) ---
   use search_db;
   db.articles.insertMany([
     { _id: "a1", title: "MongoDB Indexing Guide", body: "Learn compound indexes and ESR rules." },
     { _id: "a2", title: "Running Node.js in Production", body: "Connection pooling and error handling." },
     { _id: "a3", title: "React Hooks Deep Dive", body: "Master useState, useEffect, and indexing lists." }
   ]);

   // Create weighted text index (title matches count 5x more than body matches!)
   db.articles.createIndex(
     { title: "text", body: "text" },
     { weights: { title: 5, body: 1 }, name: "articles_text_idx" }
   );

   // WRONG WAY: Using unanchored `$regex: /index/i` on millions of docs -> forces full COLLSCAN!
   // RIGHT WAY 1 (Self-hosted / Built-in `$text`): Search "index" (matches "Indexing" & "indexes" via stemming!)
   db.articles
     .find(
       { $text: { $search: "index" } },
       { score: { $meta: "textScore" }, title: 1 }
     )
     .sort({ score: { $meta: "textScore" } });

   // RIGHT WAY 2 (MongoDB Atlas Search `$search` stage — requires Atlas cluster + Search Index `default`):
   // db.articles.aggregate([
   //   {
   //     $search: {
   //       index: "default",
   //       text: {
   //         query: "monogdb index",       // Typo "monogdb" STILL matches "MongoDB"!
   //         path: ["title", "body"],
   //         fuzzy: { maxEdits: 1 }
   //       }
   //     }
   //   },
   //   { $limit: 10 },
   //   { $project: { title: 1, score: { $meta: "searchScore" } } }
   // ]);

   // --- Node.js (`mongodb` driver) equivalent for `$text` ---
   // const hits = await db.collection("articles")
   //   .find({ $text: { $search: "index" } }, { projection: { score: { $meta: "textScore" }, title: 1 } })
   //   .sort({ score: { $meta: "textScore" } })
   //   .toArray();

7. Expected output:
   Built-in `$text` query for `"index"`:
   `[ { _id: "a1", title: "MongoDB Indexing Guide", score: 4.5 }, { _id: "a3", title: "React Hooks Deep Dive", score: 0.66 } ]`
   (`a1` ranks much higher because `"Indexing"` matched in `title` with weight `5`, while `a3` matched `"indexing"` only in `body` with weight `1`!).

8. How it works internally:
   - Built-in `$text` builds an inverted-like B-tree of stemmed lowercase tokens (excluding stop words like `"and"`, `"in"`) inside `mongod`.
   - **Atlas Search** runs an Apache Lucene engine (`mongot`) alongside `mongod`, automatically syncing collection changes asynchronously via change streams so you get Elasticsearch-grade search without managing dual-write ETL pipelines!

9. Edge cases and gotchas:
   - **Phrase search & negation in `$text`**: `"\"compound indexes\" -react"` requires exact phrase `"compound indexes"` and excludes `"react"`.
   - **Prefix/partial match fails in `$text`**: Searching `"mong"` does NOT match `"MongoDB"` in built-in `$text` (requires Atlas Search `autocomplete` analyzer or anchored `$regex`!).
   - **`$text` index size**: Text indexes can grow large and slow down inserts—only index fields users actually search!

10. Performance notes:
    - Always combine `$text` with equality compound prefix (`db.articles.createIndex({ status: 1, title: "text" })`) if filtering by `status: "published"` first!
    - SQL comparison: PostgreSQL `tsvector` / `GIN` index (`WHERE to_tsvector('english', body) @@ to_tsquery('index')`).

11. Common follow-up questions:
    - Q: When does built-in `$text` fall short, and what do you use instead?
      A: `$text` lacks fuzzy typo tolerance, substring/prefix autocomplete, and multi-index flexibility—use **MongoDB Atlas Search** (`$search` / Lucene) or an external engine like Elasticsearch/Meilisearch.
    - Q: Can you create two separate `$text` indexes on the same collection (one on `title`, one on `tags`)?
      A: No! MongoDB allows **at most ONE `$text` index per collection** (use a single compound text index with weights instead).
    - Q: In Atlas Search, what must be the FIRST stage of the aggregation pipeline?
      A: `$search` (or `$searchMeta`) MUST be the very first stage in `.aggregate([...])`!

12. Mistakes to avoid:
    - Expecting `$text: { $search: "mon" }` to behave like autocomplete for `"MongoDB"`.
    - Using unanchored `.*keyword.*` regexes in production instead of `$text` or Atlas Search.

13. One-line answer:
    "MongoDB's built-in `$text` index offers stemmed keyword search and `textScore` ranking (limited to 1 index per collection with no fuzzy/autocomplete), whereas Atlas Search embeds Apache Lucene (`$search`) for typo tolerance, autocomplete, and rich relevance scoring."
*/

if (require.main === module) {
  console.log("19-pagination-and-search loaded:");
  console.log("Cursor page 2 after m3:", sampleFeed.filter((p) => p.createdAt < sampleFeed[1].createdAt || (p.createdAt.getTime() === sampleFeed[1].createdAt.getTime() && p._id < "m3")).map((p) => p._id));
  console.log("Articles matching 'index':", sampleArticles.filter((a) => /index/i.test(a.title + " " + a.body)).map((a) => a._id));
}
