/**
 * File: 23-testing.js
 * Install: npm install --save-dev jest supertest
 * Topics Covered: Unit & Integration Testing (Jest + Supertest + node:test), Mocking/Stubbing/Spying, Testing Pyramid
 * Node.js Version: Node.js 18+ (`node:test` built-in test runner stabilized in Node 20+, `mock` helper built-in!)
 *
 * Questions in this file:
 * (45) Unit and integration testing with Jest and Supertest
 * (46) Mocking, stubbing and spying, and the testing pyramid
 */

"use strict";

const assert = require("node:assert/strict");
const http = require("node:http");

// ============================================================================
// QUESTION 45: Unit and integration testing with Jest and Supertest (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Unit and integration testing with Jest and Supertest (Medium)

2. Why interviewers ask this
   Production Node services break when refactored without automated tests. Interviewers check if you
   can cleanly separate pure unit-testable functions from HTTP integration tests without binding fixed
   ports or leaking handles that hang CI!

3. What problem it solves
   Verifies business math/logic in milliseconds (unit tests) AND tests real HTTP middleware, routing,
   validation, and status codes end-to-end (Supertest / `node:http` integration tests).

4. Explanation in simple English
   - **Unit Test**: Tests ONE small function/service in complete isolation with dependencies mocked/faked
     (e.g., `calculateDiscount(100, 'VIP10') === 90`). Extremely fast!
   - **Integration Test**: Wires Express app (`routes + validation + controller + error handler`) and
     sends real HTTP requests via **Supertest** (`request(app).post('/orders').send(...)`) without
     needing you to start a port manually!
   - **Crucial Architecture Rule**: Export `app` from `app.js`, and keep `app.listen(3000)` ONLY inside
     `server.js`! If `app.js` calls `.listen(3000)` at top level, parallel Jest suites collide on `EADDRINUSE`!
   - Note on Node 18+/20+: Node now includes a built-in zero-dependency runner (`node --test` using
     `require('node:test')` and `node:assert/strict`)!

5. Code: Production Jest + Supertest Suite Reference + Live Runnable Unit & HTTP Integration Tests
*/

// Pure Unit Under Test
function applyOrderDiscount(subtotalCents, couponCode) {
  if (subtotalCents < 0) throw new RangeError("Subtotal cannot be negative");
  if (couponCode === "SAVE20") return Math.round(subtotalCents * 0.8);
  return subtotalCents;
}

// App Factory (Notice: NO `.listen()` inside app factory -> safe for Supertest & parallel tests!)
function createCheckoutApp(pricingService = { calculate: applyOrderDiscount }) {
  return http.createServer(async (req, res) => {
    if (req.method === "POST" && req.url === "/checkout") {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
      if (typeof body.subtotal !== "number" || body.subtotal < 0) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid subtotal" }));
        return;
      }
      const finalCents = pricingService.calculate(body.subtotal, body.coupon);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ finalCents }));
      return;
    }
    res.writeHead(404).end();
  });
}

/*
// Equivalent Jest + Supertest (`*.test.js`):
// const request = require("supertest");
// const app = require("../src/app");
//
// describe("POST /checkout", () => {
//   it("applies SAVE20 coupon and returns 200", async () => {
//     const res = await request(app).post("/checkout").send({ subtotal: 1000, coupon: "SAVE20" });
//     expect(res.status).toBe(200);
//     expect(res.body.finalCents).toBe(800);
//   });
// });
*/

/*
6. How it works internally / flow
   Supertest accepts an Express `app` function (or `http.Server`), temporarily binds it to an ephemeral
   port `0`, fires an HTTP request over loopback TCP, runs assertions against headers/status/body,
   and closes the server automatically when finished.

7. Expected output
   Runs live unit assertions on `applyOrderDiscount` AND live ephemeral HTTP integration requests against
   `createCheckoutApp()`, confirming 200/400 status codes and payloads before closing cleanly.

8. Edge cases and gotchas
   - Jest hanging after tests finish ("Jest did not exit one second after the test run"): caused by
     unclosed DB/Redis pools or `setInterval` timers -> always close resources in `afterAll(async () => ...)`!
   - Flaky shared-DB state between tests: wipe/reset DB collections or wrap each test in a transaction
     rollback so test order never affects pass/fail.

9. Performance and security notes
   - For CI speed, test against isolated ephemeral test containers (Testcontainers) or a dedicated local
     test database (`*_test`), NEVER your staging or production DB!

10. Common follow-up questions
    Q1: Why does Supertest work without calling `app.listen(3000)`?
    A1: Supertest calls `http.createServer(app).listen(0)` internally, assigns a free random OS port,
        runs the request, and shuts the server down automatically!
    Q2: What built-in Node alternative exists to Jest?
    A2: Node 18+/20+ includes `node:test` + `node:assert/strict` (`node --test`), requiring zero npm install.

11. Mistakes to avoid
    - Calling `app.listen()` inside `app.js` instead of `server.js`.
    - Leaving open DB/Redis/timer handles after tests (`--detectOpenHandles` catches them!).

12. One-line answer
    Keep `app.js` separate from `server.js` so unit tests verify pure business logic in milliseconds
    while Supertest integration tests exercise real HTTP routes without port conflicts.
*/


// ============================================================================
// QUESTION 46: Mocking, stubbing and spying, and the testing pyramid (Easy)
// ============================================================================

/*
1. Question title + difficulty
   Mocking, stubbing and spying, and the testing pyramid (Easy)

2. Why interviewers ask this
   Tests shouldn't actually charge Stripe credit cards or email real users! Yet over-mocking makes
   tests uselessly pass even when SQL queries or HTTP wiring are completely broken.

3. What problem it solves
   Defines clear boundaries on WHEN to use test doubles (spies, stubs, mocks, fakes) and balances test
   suites using the **Testing Pyramid** for high confidence + fast CI.

4. Explanation in simple English
   - Test Doubles vocabulary:
     - **Spy**: Wraps a real function (or records calls) to verify HOW many times and WITH what args
       it was invoked (e.g., `expect(mailerSpy).toHaveBeenCalledWith(...)`), while optionally letting
       real behavior pass through.
     - **Stub**: Replaces a dependency with a hardcoded canned return value/error (e.g., stubbing
       `paymentGateway.charge` to throw `TimeoutError` to test retry logic!).
     - **Mock**: A pre-programmed fake object with built-in expectations that asserts it was called
       correctly; in Jest, `jest.fn()` and `jest.mock('./mod')` cover spies, stubs, and mocks.
     - **Fake**: Working lightweight implementation (e.g. `InMemoryUserRepo` replacing MongoDB in tests).
   - **The Testing Pyramid**:
     - Base (~70%, fast & cheap): **Unit Tests** (services, validators, utils).
     - Middle (~20%, medium speed): **Integration Tests** (Supertest + real DB/API boundaries).
     - Top (~10%, slow & brittle): **E2E Tests** (Playwright/Cypress full browser + real stack).

5. Code: Runnable Spy, Stub & Fake Dependency Injection Demo (Zero External Test Library Needed!)
*/

// Simple zero-dependency Spy/Stub helper (conceptually equivalent to `jest.fn()` or `node:test` `mock.fn()`)
function createSpyStub(impl = () => undefined) {
  const calls = [];
  const fn = async (...args) => {
    calls.push(args);
    return impl(...args);
  };
  fn.calls = calls;
  fn.mockImplementationOnce = (nextImpl) => {
    const prev = impl;
    impl = async (...args) => {
      impl = prev;
      return nextImpl(...args);
    };
  };
  return fn;
}

// Service under test: uses dependency injection so tests can inject a Spy/Stub without touching real SMTP!
async function registerAndNotifyUser({ email, userRepo, emailClient }) {
  const user = await userRepo.create({ email });
  await emailClient.sendWelcome(user.email);
  return user;
}

/*
6. How it works internally / flow
   Jest module mocking (`jest.mock(...)`) intercepts Node's module loader before test execution. A
   cleaner pattern is **constructor/argument Dependency Injection**, where production passes the real
   SMTP/Stripe client and tests pass a lightweight `createSpyStub` recording `.calls` cleanly.

7. Expected output
   Verifies via `assert` that the unit test stubs DB `create` cleanly, spies on `emailClient.sendWelcome`
   being called exactly once with `"sam@example.com"`, and stubs an SMTP failure cleanly.

8. Edge cases and gotchas
   - **Mocking the unit under test**: Never mock the DB *AND* the validation *AND* the service inside an
     integration test—you end up only testing your own mocks!
   - **Mock pollution across tests**: Forgetting `jest.restoreAllMocks()` / `mock.restoreAll()` leaks
     stubbed failures into unrelated tests!

9. Performance and security notes
   - Mocking external third-party HTTP APIs (Stripe, Twilio, OAuth providers) using `msw` / `nock` or
     injected interfaces avoids rate limits, costs, and flaky CI network failures.

10. Common follow-up questions
    Q1: Difference between a Stub and a Spy?
    A1: A Stub controls indirect inputs by returning canned values/errors; a Spy records indirect outputs
        (call count, arguments) often while delegating to the real implementation.
    Q2: What happens if you invert the testing pyramid (ice-cream cone anti-pattern: 90% E2E)?
    A2: CI builds take 45+ minutes, flake constantly from timing/UI shifts, and developers stop trusting tests.

11. Mistakes to avoid
    - Over-mocking internal helpers instead of testing observable behavior.
    - Forgetting `restoreAllMocks()` / `afterEach` cleanup between tests.

12. One-line answer
    Follow the testing pyramid (many fast unit tests, solid API integration tests, few E2E tests),
    using stubs for canned inputs, spies to assert calls, and mocks/fakes at external boundaries.
*/

// --- Executable Demo ---
async function main() {
  console.log("=== Q45: Unit & HTTP Integration Tests ===");
  assert.equal(applyOrderDiscount(1000, "SAVE20"), 800);
  assert.equal(applyOrderDiscount(1000, "NONE"), 1000);
  assert.throws(() => applyOrderDiscount(-5, "SAVE20"), RangeError);
  console.log("Unit assertions passed!");

  const app = createCheckoutApp();
  const port = await new Promise((r) => app.listen(0, "127.0.0.1", () => r(app.address().port)));
  try {
    const okRes = await fetch(`http://127.0.0.1:${port}/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subtotal: 2500, coupon: "SAVE20" }),
    });
    assert.equal(okRes.status, 200);
    assert.deepEqual(await okRes.json(), { finalCents: 2000 });

    const badRes = await fetch(`http://127.0.0.1:${port}/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subtotal: -10 }),
    });
    assert.equal(badRes.status, 400);
    console.log("Integration HTTP assertions (200 & 400) passed!");
  } finally {
    await new Promise((r) => app.close(r));
  }

  console.log("\n=== Q46: Stub, Spy & Dependency Injection Assertions ===");
  const repoStub = {
    create: createSpyStub(async ({ email }) => ({ id: "u_99", email })),
  };
  const emailSpy = createSpyStub(async () => ({ sent: true }));

  const created = await registerAndNotifyUser({
    email: "sam@example.com",
    userRepo: repoStub,
    emailClient: { sendWelcome: emailSpy },
  });
  assert.equal(created.id, "u_99");
  assert.equal(emailSpy.calls.length, 1);
  assert.deepEqual(emailSpy.calls[0], ["sam@example.com"]);

  // Verify stubbed failure propagation
  emailSpy.mockImplementationOnce(async () => {
    throw new Error("SMTP 503 Unavailable");
  });
  await assert.rejects(
    registerAndNotifyUser({
      email: "fail@example.com",
      userRepo: repoStub,
      emailClient: { sendWelcome: emailSpy },
    }),
    /SMTP 503/
  );
  console.log("Spy & Stub assertions passed!");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
