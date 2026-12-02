// ============================================================
// 1. CONCEPT NAME: Installing MongoDB, Atlas, Compass & `mongosh` Shell Basics
// ============================================================

/*
2. WHAT IS IT?
Ways to run and interact with MongoDB:
1. **Local MongoDB Community Server**: Runs `mongod` on `localhost:27017`.
2. **MongoDB Atlas**: Official cloud-hosted MongoDB service (has a free M0 tier—
   most common for MERN/Next.js projects and deployments!).
3. **MongoDB Compass**: Official visual GUI app to browse collections, run
   queries, inspect indexes, and test aggregations visually.
4. **MongoDB Shell (`mongosh`)**: Interactive JavaScript terminal CLI for running
   queries directly (`mongosh "mongodb://localhost:27017"`).

3. WHY DO WE NEED IT?
Helps you set up local or cloud databases quickly and inspect/verify data with
Compass or `mongosh` while building Node.js APIs.

4. WHAT PROBLEM DOES IT SOLVE?
Gives both visual inspection (Compass) and quick command-line control (`mongosh`)
without needing to write an entire backend app first.

5. SIMPLE REAL-LIFE ANALOGY
- `mongod` / Atlas: The actual bank vault storing money (local vs cloud vault).
- MongoDB Compass: Visual ATM screen to view records easily.
- `mongosh`: Direct command terminal for quick admin commands.

6. SYNTAX
// Connection String Formats (NEVER hardcode real passwords in code!):
// Local: mongodb://127.0.0.1:27017/myapp
// Atlas: mongodb+srv://<username>:<password>@<cluster>.mongodb.net/myapp
//
// Essential mongosh commands:
// mongosh                     -> connect to local MongoDB
// show dbs                    -> list databases
// use shop_db                 -> switch database
// show collections            -> list collections in current DB
// db.users.find().limit(5)    -> preview 5 documents
// exit                        -> quit shell
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 & 2: Connection String Structure & Safe Environment Config Reference
function buildSafeConnectionHint(env = process.env) {
  // Always read connection URI from environment variable (.env / .env.local)!
  const uri = env.MONGODB_URI || "mongodb://127.0.0.1:27017/fundamentals_demo";
  const isAtlasSrv = uri.startsWith("mongodb+srv://");
  return {
    mode: isAtlasSrv ? "MongoDB Atlas (Cloud)" : "Local MongoDB Server",
    maskedUri: uri.replace(/\/\/([^:]+):([^@]+)@/, "//<user>:<hidden>@"),
  };
}

console.log("Local default:", buildSafeConnectionHint({}));
console.log(
  "Atlas masked:",
  buildSafeConnectionHint({ MONGODB_URI: "mongodb+srv://devuser:secret123@cluster0.example.mongodb.net/app" })
);

/*
8. STEP-BY-STEP CODE EXPLANATION
- `buildSafeConnectionHint` reads `process.env.MONGODB_URI` (defaulting to local `127.0.0.1:27017`).
- Masks any `username:password` before logging so credentials never leak into logs!

9. EXPECTED OUTPUT
Local default: { mode: 'Local MongoDB Server', maskedUri: 'mongodb://127.0.0.1:27017/fundamentals_demo' }
Atlas masked: { mode: 'MongoDB Atlas (Cloud)', maskedUri: 'mongodb+srv://<user>:<hidden>@cluster0.example.mongodb.net/app' }

10. REAL-WORLD USAGE
Use MongoDB Atlas (free tier) + Compass locally during dev, storing `MONGODB_URI`
in `.env` / `.env.local`.

11. COMMON MISTAKES
- Mistake 1: Pushing `mongodb+srv://user:realPassword@...` to GitHub (bots scan
  public repos within seconds!). Always use `process.env.MONGODB_URI`!
- Mistake 2: Forgetting to whitelist your IP (Network Access) in MongoDB Atlas ->
  connection times out!

12. INTERVIEW POINTS
1. Difference between `mongodb://` and `mongodb+srv://`: `mongodb+srv://` uses
   DNS SRV records (used by MongoDB Atlas clusters) so you don't list every node host/port manually.
2. What tools do developers use to inspect MongoDB? `mongosh` (CLI) and **MongoDB Compass** (GUI).

13. QUICK REVISION
- `mongod` = database server; `mongosh` = CLI shell; Compass = visual GUI; Atlas = cloud DB.
- Store connection URI in `.env` (`MONGODB_URI`) and mask credentials in logs.
- Check Atlas Network Access IP whitelist if connection hangs.

14. PRACTICE EXERCISES
1. Practice running `show dbs`, `use test_db`, and `show collections` in `mongosh` (or Compass).
2. Add `MONGODB_URI=mongodb://127.0.0.1:27017/mydb` to a `.env.example` template.
*/
