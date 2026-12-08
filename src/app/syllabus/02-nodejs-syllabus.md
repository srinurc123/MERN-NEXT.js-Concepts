# 02 — Node.js Syllabus ([src/app/nodejs-fundamentals/](../nodejs-fundamentals/))

- **Root Documentation**:
  - [README.md](../nodejs-fundamentals/README.md)
  - [PROGRESS-CHECKLIST.md](../nodejs-fundamentals/PROGRESS-CHECKLIST.md)
- **Totals**: 14 Concept Modules (**75** concept `.js` files) + **25** Interview Preparation files (**50** questions; **102** files total).

---

## Concept Modules

### [01-fundamentals/](../nodejs-fundamentals/01-fundamentals/) (10 files)
- [what-is-nodejs-and-why-use-it.js](../nodejs-fundamentals/01-fundamentals/what-is-nodejs-and-why-use-it.js)
- [nodejs-vs-javascript-and-browser.js](../nodejs-fundamentals/01-fundamentals/nodejs-vs-javascript-and-browser.js)
- [nodejs-runtime-v8-and-libuv.js](../nodejs-fundamentals/01-fundamentals/nodejs-runtime-v8-and-libuv.js)
- [nodejs-architecture-and-single-thread.js](../nodejs-fundamentals/01-fundamentals/nodejs-architecture-and-single-thread.js)
- [non-blocking-io-and-sync-vs-async.js](../nodejs-fundamentals/01-fundamentals/non-blocking-io-and-sync-vs-async.js)
- [event-driven-architecture.js](../nodejs-fundamentals/01-fundamentals/event-driven-architecture.js)
- [worker-threads-and-cluster-overview.js](../nodejs-fundamentals/01-fundamentals/worker-threads-and-cluster-overview.js)
- [how-nodejs-executes-js.js](../nodejs-fundamentals/01-fundamentals/how-nodejs-executes-js.js)
- [nodejs-repl.js](../nodejs-fundamentals/01-fundamentals/nodejs-repl.js)
- [installing-versions-and-running-node.js](../nodejs-fundamentals/01-fundamentals/installing-versions-and-running-node.js)

### [02-npm-and-project-setup/](../nodejs-fundamentals/02-npm-and-project-setup/) (6 files)
- [creating-project-and-npm-init.js](../nodejs-fundamentals/02-npm-and-project-setup/creating-project-and-npm-init.js)
- [package-json-and-lockfile.js](../nodejs-fundamentals/02-npm-and-project-setup/package-json-and-lockfile.js)
- [npm-commands-and-node-modules.js](../nodejs-fundamentals/02-npm-and-project-setup/npm-commands-and-node-modules.js)
- [npm-scripts-and-npx.js](../nodejs-fundamentals/02-npm-and-project-setup/npm-scripts-and-npx.js)
- [dependencies-vs-devdependencies.js](../nodejs-fundamentals/02-npm-and-project-setup/dependencies-vs-devdependencies.js)
- [semantic-versioning-and-third-party-packages.js](../nodejs-fundamentals/02-npm-and-project-setup/semantic-versioning-and-third-party-packages.js)

### [03-modules/](../nodejs-fundamentals/03-modules/) (6 files)
- [what-are-modules-and-types.js](../nodejs-fundamentals/03-modules/what-are-modules-and-types.js)
- [commonjs-require-and-module-exports.js](../nodejs-fundamentals/03-modules/commonjs-require-and-module-exports.js)
- [exports-vs-module-exports.js](../nodejs-fundamentals/03-modules/exports-vs-module-exports.js)
- [es-modules-import-export.js](../nodejs-fundamentals/03-modules/es-modules-import-export.js)
- [commonjs-vs-es-modules.js](../nodejs-fundamentals/03-modules/commonjs-vs-es-modules.js)
- [module-caching.js](../nodejs-fundamentals/03-modules/module-caching.js)

### [04-core-modules/](../nodejs-fundamentals/04-core-modules/) (7 files)
- [url-module.js](../nodejs-fundamentals/04-core-modules/url-module.js)
- [timers-module.js](../nodejs-fundamentals/04-core-modules/timers-module.js)
- [crypto-basics.js](../nodejs-fundamentals/04-core-modules/crypto-basics.js)
- [fetch-and-abort-controller.js](../nodejs-fundamentals/04-core-modules/fetch-and-abort-controller.js)
- [util-module.js](../nodejs-fundamentals/04-core-modules/util-module.js)
- [process-module-overview.js](../nodejs-fundamentals/04-core-modules/process-module-overview.js)
- [buffer-basics-intro.js](../nodejs-fundamentals/04-core-modules/buffer-basics-intro.js)

### [05-filesystem/](../nodejs-fundamentals/05-filesystem/) (6 files)
- [fs-overview-sync-vs-async.js](../nodejs-fundamentals/05-filesystem/fs-overview-sync-vs-async.js)
- [fs-callbacks-vs-promises.js](../nodejs-fundamentals/05-filesystem/fs-callbacks-vs-promises.js)
- [reading-files.js](../nodejs-fundamentals/05-filesystem/reading-files.js)
- [writing-and-appending-files.js](../nodejs-fundamentals/05-filesystem/writing-and-appending-files.js)
- [deleting-and-renaming-files.js](../nodejs-fundamentals/05-filesystem/deleting-and-renaming-files.js)
- [directories-create-list-remove.js](../nodejs-fundamentals/05-filesystem/directories-create-list-remove.js)

### [06-path-and-os/](../nodejs-fundamentals/06-path-and-os/) (4 files)
- [path-join-and-resolve.js](../nodejs-fundamentals/06-path-and-os/path-join-and-resolve.js)
- [path-basename-dirname-extname.js](../nodejs-fundamentals/06-path-and-os/path-basename-dirname-extname.js)
- [path-parse-and-normalize.js](../nodejs-fundamentals/06-path-and-os/path-parse-and-normalize.js)
- [os-module.js](../nodejs-fundamentals/06-path-and-os/os-module.js)

### [07-events/](../nodejs-fundamentals/07-events/) (3 files)
- [event-emitter-basics.js](../nodejs-fundamentals/07-events/event-emitter-basics.js)
- [once-and-removing-listeners.js](../nodejs-fundamentals/07-events/once-and-removing-listeners.js)
- [custom-events-in-practice.js](../nodejs-fundamentals/07-events/custom-events-in-practice.js)

### [08-asynchronous-javascript-in-node/](../nodejs-fundamentals/08-asynchronous-javascript-in-node/) (6 files)
- [sync-async-blocking-nonblocking.js](../nodejs-fundamentals/08-asynchronous-javascript-in-node/sync-async-blocking-nonblocking.js)
- [callbacks-and-error-first.js](../nodejs-fundamentals/08-asynchronous-javascript-in-node/callbacks-and-error-first.js)
- [promises-and-chaining.js](../nodejs-fundamentals/08-asynchronous-javascript-in-node/promises-and-chaining.js)
- [promise-combinators.js](../nodejs-fundamentals/08-asynchronous-javascript-in-node/promise-combinators.js)
- [async-await-in-node.js](../nodejs-fundamentals/08-asynchronous-javascript-in-node/async-await-in-node.js)
- [sequential-vs-parallel-execution.js](../nodejs-fundamentals/08-asynchronous-javascript-in-node/sequential-vs-parallel-execution.js)

### [09-event-loop/](../nodejs-fundamentals/09-event-loop/) (5 files)
- [what-is-event-loop-and-queues.js](../nodejs-fundamentals/09-event-loop/what-is-event-loop-and-queues.js)
- [event-loop-phases.js](../nodejs-fundamentals/09-event-loop/event-loop-phases.js)
- [nextTick-vs-promise-vs-timers.js](../nodejs-fundamentals/09-event-loop/nextTick-vs-promise-vs-timers.js)
- [blocking-the-event-loop.js](../nodejs-fundamentals/09-event-loop/blocking-the-event-loop.js)
- [event-loop-output-examples.js](../nodejs-fundamentals/09-event-loop/event-loop-output-examples.js)

### [10-buffers-and-streams/](../nodejs-fundamentals/10-buffers-and-streams/) (5 files)
- [buffers-basics.js](../nodejs-fundamentals/10-buffers-and-streams/buffers-basics.js)
- [streams-basics-and-types.js](../nodejs-fundamentals/10-buffers-and-streams/streams-basics-and-types.js)
- [readable-and-writable-streams.js](../nodejs-fundamentals/10-buffers-and-streams/readable-and-writable-streams.js)
- [pipe-and-large-files.js](../nodejs-fundamentals/10-buffers-and-streams/pipe-and-large-files.js)
- [buffer-vs-stream-and-backpressure.js](../nodejs-fundamentals/10-buffers-and-streams/buffer-vs-stream-and-backpressure.js)

### [11-http-module/](../nodejs-fundamentals/11-http-module/) (4 files)
- [creating-http-server.js](../nodejs-fundamentals/11-http-module/creating-http-server.js)
- [requests-methods-urls-headers.js](../nodejs-fundamentals/11-http-module/requests-methods-urls-headers.js)
- [responses-status-headers-json.js](../nodejs-fundamentals/11-http-module/responses-status-headers-json.js)
- [basic-http-routing.js](../nodejs-fundamentals/11-http-module/basic-http-routing.js)

### [12-process-and-environment/](../nodejs-fundamentals/12-process-and-environment/) (4 files)
- [process-object-and-argv.js](../nodejs-fundamentals/12-process-and-environment/process-object-and-argv.js)
- [environment-variables-and-dotenv.js](../nodejs-fundamentals/12-process-and-environment/environment-variables-and-dotenv.js)
- [process-nextTick-explained.js](../nodejs-fundamentals/12-process-and-environment/process-nextTick-explained.js)
- [graceful-shutdown-sigint-sigterm.js](../nodejs-fundamentals/12-process-and-environment/graceful-shutdown-sigint-sigterm.js)

### [13-error-handling/](../nodejs-fundamentals/13-error-handling/) (5 files)
- [error-types-and-try-catch.js](../nodejs-fundamentals/13-error-handling/error-types-and-try-catch.js)
- [async-error-handling.js](../nodejs-fundamentals/13-error-handling/async-error-handling.js)
- [unhandled-rejections-and-common-errors.js](../nodejs-fundamentals/13-error-handling/unhandled-rejections-and-common-errors.js)
- [debugging-and-console-methods.js](../nodejs-fundamentals/13-error-handling/debugging-and-console-methods.js)
- [memory-leaks-and-diagnostics.js](../nodejs-fundamentals/13-error-handling/memory-leaks-and-diagnostics.js)

### [14-practical-examples/](../nodejs-fundamentals/14-practical-examples/) (4 files)
- [reading-and-writing-json-files.js](../nodejs-fundamentals/14-practical-examples/reading-and-writing-json-files.js)
- [simple-cli-notes-app.js](../nodejs-fundamentals/14-practical-examples/simple-cli-notes-app.js)
- [reusable-logger-event-module.js](../nodejs-fundamentals/14-practical-examples/reusable-logger-event-module.js)
- [file-based-task-manager-and-http.js](../nodejs-fundamentals/14-practical-examples/file-based-task-manager-and-http.js)

---

## Interview Preparation ([INTERVIEW-PREPARATION/](../nodejs-fundamentals/INTERVIEW-PREPARATION/), 25 files, 50 questions)
- [01-nodejs-basics.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/01-nodejs-basics.js) — Node.js runtime, V8 & single-threaded scalability, Node vs Browser JS & `process`
- [02-event-loop.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/02-event-loop.js) — Event loop phases & libuv thread pool, `nextTick` vs `setImmediate` vs `setTimeout` vs Promises
- [03-async-patterns.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/03-async-patterns.js) — Callbacks, Promises, `async/await` & conversions, `Promise.all`/`allSettled`/`race`/`any`
- [04-modules.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/04-modules.js) — CommonJS vs ES Modules, `require` resolution, caching, `exports` & circular dependencies
- [05-core-modules-fs-path.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/05-core-modules-fs-path.js) — `fs` sync vs callback vs promises, `path`, `os`, `url`, `__dirname` & `path.join`
- [06-events.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/06-events.js) — `EventEmitter` (`on`, `once`, `emit`, `off`, `error`), custom EventEmitter / pub-sub
- [07-streams.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/07-streams.js) — 4 stream types & memory efficiency, `pipe`, `pipeline`, backpressure & large files
- [08-buffers-and-transform.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/08-buffers-and-transform.js) — `Buffer` creation & encodings, custom Transform stream (uppercase & CSV parser)
- [09-http-server.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/09-http-server.js) — Core `http` server, custom router with methods, status codes & JSON body parsing
- [10-express-basics.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/10-express-basics.js) — Express routing (`params`, `query`, `body`), middleware order & custom logger
- [11-express-advanced.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/11-express-advanced.js) — Centralized error handling & async errors, routes/controllers/services/MVC structure
- [12-rest-api-crud.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/12-rest-api-crud.js) — REST principles, status codes & `PUT` vs `PATCH`, complete CRUD API (memory + DB)
- [13-authentication-jwt.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/13-authentication-jwt.js) — JWT structure, access vs refresh tokens, `bcrypt` hashing & register/login endpoints
- [14-authorization-and-sessions.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/14-authorization-and-sessions.js) — Sessions vs JWT vs cookies (`httpOnly`, `secure`, `sameSite`), RBAC middleware & OAuth 2.0
- [15-security.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/15-security.js) — XSS, CSRF, SQL/NoSQL injection, Helmet & CORS, rate limiting & secrets management
- [16-validation-and-config.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/16-validation-and-config.js) — Request validation with Zod/Joi, environment variables, `dotenv` & config management
- [17-database-integration.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/17-database-integration.js) — MongoDB/SQL connection pooling & reuse, offset vs cursor pagination, filtering & sorting
- [18-file-handling.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/18-file-handling.js) — Multer file uploads (limits, validation, storage), streaming large uploads & downloads
- [19-scaling-processes.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/19-scaling-processes.js) — `cluster` vs `worker_threads`, `child_process` (`spawn` vs `exec` vs `fork`)
- [20-caching-and-queues.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/20-caching-and-queues.js) — Redis cache-aside, TTL & invalidation, BullMQ background jobs & cron tasks
- [21-realtime.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/21-realtime.js) — WebSockets (`Socket.io`/`ws`) rooms & broadcasting, WebSockets vs SSE vs long polling & chat server
- [22-error-handling-and-process.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/22-error-handling-and-process.js) — `uncaughtException`, `unhandledRejection` & graceful shutdown, `process` & Pino/Winston logging
- [23-testing.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/23-testing.js) — Unit & integration testing with Jest & Supertest, mocking/stubbing/spying & testing pyramid
- [24-production-and-debugging.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/24-production-and-debugging.js) — Deployment (PM2, Docker, nginx, health checks, CI/CD), memory leaks & `--inspect` profiling
- [25-coding-challenges.js](../nodejs-fundamentals/INTERVIEW-PREPARATION/25-coding-challenges.js) — `promisify`, retry with exponential backoff, concurrency limiter, LRU cache & rate limiters
