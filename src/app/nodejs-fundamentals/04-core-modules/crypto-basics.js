// ============================================================
// 1. CONCEPT NAME: `node:crypto` Basics (UUIDs, Random Bytes, Hashing)
// ============================================================

/*
2. WHAT IS IT?
The built-in `node:crypto` module provides cryptographic helpers—most commonly
generating unique IDs (`randomUUID`), secure random tokens (`randomBytes`), and
one-way hashes (`createHash("sha256")`, `scrypt`).

3. WHY DO WE NEED IT?
Generating tokens with `Math.random()` is insecure and predictable. `crypto` uses
OS-level cryptographic randomness.

4. WHAT PROBLEM DOES IT SOLVE?
Creates unpredictable IDs/tokens, verifies file/webhook integrity (checksums/HMAC),
and hashes data without needing third-party npm packages.

5. SIMPLE REAL-LIFE ANALOGY
`createHash` is a paper shredder / fingerprint generator: easy to compute the
same fingerprint from an input, impossible to turn the fingerprint back into the
original document!

6. BASIC SYNTAX
const crypto = require("node:crypto");
const id = crypto.randomUUID();
const token = crypto.randomBytes(16).toString("hex");
const hash = crypto.createHash("sha256").update("hello").digest("hex");
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const crypto = require("node:crypto");

// Example 1 (Simple): Generating UUIDs & Secure Random Tokens
console.log("1. UUID v4:", crypto.randomUUID());
console.log("2. Random reset token:", crypto.randomBytes(16).toString("hex"));

// Example 2 (Real Node.js Usage): Hashing Data & Checking Integrity (SHA-256)
function sha256(text) {
  return crypto.createHash("sha256").update(text).digest("hex");
}

const payload = JSON.stringify({ orderId: 101, total: 499 });
const digest1 = sha256(payload);
const digest2 = sha256(payload);
console.log("3. SHA-256 deterministic?", digest1 === digest2, "| len:", digest1.length);

// Example 3: Salted password hashing (`scryptSync`), Webhook HMAC & timingSafeEqual
const salt = crypto.randomBytes(16).toString("hex");
const derivedHash = crypto.scryptSync("myPassword123", salt, 32).toString("hex");
const checkHash = crypto.scryptSync("myPassword123", salt, 32).toString("hex");
const passwordMatch = crypto.timingSafeEqual(
  Buffer.from(derivedHash, "hex"),
  Buffer.from(checkHash, "hex")
);
const webhookSig = crypto.createHmac("sha256", "webhook-secret").update(payload).digest("hex");
console.log("4. scrypt timingSafeEqual match?", passwordMatch, "| HMAC len:", webhookSig.length);

/*
8. LINE-BY-LINE EXPLANATION
- `crypto.randomUUID()` creates a standard v4 UUID (`xxxxxxxx-xxxx-4xxx-...`).
- `crypto.randomBytes(16).toString("hex")` generates 16 secure bytes as a 32-char hex string.
- `createHash("sha256").update(text).digest("hex")` produces a fixed 64-char hash.

9. EXPECTED OUTPUT
1. UUID v4: <uuid-v4>
2. Random reset token: <32-hex-chars>
3. SHA-256 deterministic? true | len: 64

10. HOW NODE.JS EXECUTES THIS
Node delegates cryptographic operations to the bundled **OpenSSL** C library.

11. COMMON MISTAKES
- Mistake 1: Using `Math.random()` for security tokens/OTPs (always use `crypto.randomBytes` or `crypto.randomInt`!).
- Mistake 2: Using fast plain `sha256` directly for user passwords (use slow salted
  KDFs like `crypto.scrypt` in Node, because fast SHA-256 is easy to brute-force!).

12. WHEN TO USE IT IN REAL PROJECTS
IDs (`randomUUID`), API/OTP tokens (`randomBytes`/`randomInt`), webhook HMAC
verification, file checksums.

13. IMPORTANT INTERVIEW POINTS
1. Hashing vs Encryption: Hashing (`sha256`) is ONE-WAY (cannot decrypt);
   Encryption (`AES`) is TWO-WAY (can decrypt with a key).
2. Why never use `Math.random()` for tokens? It is not cryptographically random.

14. QUICK REVISION NOTES
- `crypto.randomUUID()` for unique IDs; `crypto.randomBytes()` for tokens.
- `createHash("sha256")` produces deterministic one-way hashes.
- Use `crypto.scrypt` (salted & slow) instead of plain SHA-256 for passwords.

15. PRACTICE EXERCISES
1. Generate a 6-digit random OTP using `crypto.randomInt(100000, 1000000)`.
2. Hash `"hello"` and `"Hello"` with SHA-256 and see how completely different the hashes are.
*/
