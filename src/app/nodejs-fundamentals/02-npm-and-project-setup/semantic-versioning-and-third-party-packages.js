// ============================================================
// 1. CONCEPT NAME: Semantic Versioning (SemVer) & Third-Party Packages
// ============================================================

/*
2. WHAT IS IT?
Every npm package uses **Semantic Versioning (SemVer)**: `MAJOR.MINOR.PATCH`
(for example, `4.18.2`):
- **MAJOR** (`4`): Breaking changes (code might break if you upgrade).
- **MINOR** (`18`): New backward-compatible features added.
- **PATCH** (`2`): Backward-compatible bug fixes.

Version range prefixes in `package.json`:
- `^4.18.2` (Caret — default): Allows `MINOR` and `PATCH` updates (`4.x.x`, `< 5.0.0`).
- `~4.18.2` (Tilde): Allows ONLY `PATCH` updates (`4.18.x`, `< 4.19.0`).
- `4.18.2` (Exact): Locks strictly to `4.18.2`.

3. WHY DO WE NEED IT?
Lets teams receive safe bug fixes automatically without accidentally pulling
breaking major versions (`5.0.0`).

4. WHAT PROBLEM DOES IT SOLVE?
Communicates clearly whether an upgrade is safe or has breaking changes.

5. SIMPLE REAL-LIFE ANALOGY
Like software updates: `v2.1.3` -> `v2.1.4` (patch/bugfix), `v2.2.0` (new feature),
`v3.0.0` (major redesign—might break old plugins!).

6. BASIC SYNTAX
// "^16.4.6" -> >=16.4.6 and <17.0.0
// "~16.4.6" -> >=16.4.6 and <16.5.0
// "16.4.6"  -> exact match only
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Parsing & Comparing SemVer Strings
function parseSemver(versionStr) {
  const clean = versionStr.replace(/^[~^]/, "");
  const [major, minor, patch] = clean.split(".").map(Number);
  return { major, minor, patch };
}

console.log("Parsed ^16.4.6:", parseSemver("^16.4.6"));

// Example 2 (Real Node.js Usage): Checking Caret (`^`) vs Tilde (`~`) Compatibility
function isAllowedByRange(range, candidate) {
  const prefix = range[0];
  const base = parseSemver(range);
  const next = parseSemver(candidate);

  if (prefix === "^") {
    return next.major === base.major && (next.minor > base.minor || (next.minor === base.minor && next.patch >= base.patch));
  }
  if (prefix === "~") {
    return next.major === base.major && next.minor === base.minor && next.patch >= base.patch;
  }
  return base.major === next.major && base.minor === next.minor && base.patch === next.patch;
}

console.log("^1.2.3 accepts 1.9.0?", isAllowedByRange("^1.2.3", "1.9.0")); // true
console.log("^1.2.3 accepts 2.0.0?", isAllowedByRange("^1.2.3", "2.0.0")); // false
console.log("~1.2.3 accepts 1.3.0?", isAllowedByRange("~1.2.3", "1.3.0")); // false
console.log("~1.2.3 accepts 1.2.9?", isAllowedByRange("~1.2.3", "1.2.9")); // true

/*
8. LINE-BY-LINE EXPLANATION
- `parseSemver` strips leading `^` or `~` and splits into `{ major, minor, patch }`.
- `^1.2.3` allows `1.9.0` (same major `1`) but blocks `2.0.0` (new major).
- `~1.2.3` blocks `1.3.0` (different minor) and only allows `1.2.x` patches.

9. EXPECTED OUTPUT
Parsed ^16.4.6: { major: 16, minor: 4, patch: 6 }
^1.2.3 accepts 1.9.0? true
^1.2.3 accepts 2.0.0? false
~1.2.3 accepts 1.3.0? false
~1.2.3 accepts 1.2.9? true

10. HOW NODE.JS EXECUTES THIS
When installing packages, `npm` checks SemVer rules against the registry and
writes the exact chosen version into `package-lock.json`.

11. COMMON MISTAKES
- Mistake: Using `"*"` or `"latest"` in `package.json` -> any future breaking major
  update can silently break your app!
- Note on `0.x.y` versions: Before `1.0.0`, `^0.2.3` only allows `0.2.x` because `0.x`
  minor releases may still have breaking changes!

12. WHEN TO USE IT IN REAL PROJECTS
Keep default `^` in `package.json` combined with `package-lock.json`; check
`npm outdated` and package changelogs before bumping MAJOR versions.

13. IMPORTANT INTERVIEW POINTS
1. What does `MAJOR.MINOR.PATCH` mean? Breaking / New feature / Bugfix.
2. Difference between `^` (caret) and `~` (tilde)? `^` locks MAJOR; `~` locks MAJOR+MINOR.

14. QUICK REVISION NOTES
- SemVer = `MAJOR.MINOR.PATCH`.
- `^` allows minor + patch updates; `~` allows patch updates only.
- Check download count, maintenance, and GitHub stars before trusting a new npm package.

15. PRACTICE EXERCISES
1. Which versions match `^2.4.1`: `2.4.9`, `2.5.0`, `3.0.0`? (First two yes, `3.0.0` no.)
2. Which versions match `~2.4.1`: `2.4.9`, `2.5.0`? (`2.4.9` yes, `2.5.0` no.)
*/
