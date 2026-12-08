/**
 * File: 21-realtime.js
 * Install: npm install express socket.io ws
 * Topics Covered: WebSockets (Rooms, Broadcasting), WebSockets vs SSE vs Long Polling, Chat Server
 * Node.js Version: Node.js 18+
 *
 * Questions in this file:
 * (41) WebSockets with Socket.io or ws: rooms and broadcasting
 * (42) WebSockets vs Server-Sent Events vs long polling, and build a simple chat server
 */

"use strict";

const http = require("node:http");
const crypto = require("node:crypto");

// ============================================================================
// QUESTION 41: WebSockets with Socket.io or ws: rooms and broadcasting (Medium)
// ============================================================================

/*
1. Question title + difficulty
   WebSockets with Socket.io or ws: rooms and broadcasting (Medium)

2. Why interviewers ask this
   Real-time chat, live notifications, and collaborative dashboards require pushing data instantly
   from server to client—and understanding how rooms & multi-server broadcasting actually scale!

3. What problem it solves
   Eliminates wasteful client HTTP polling by holding persistent bi-directional TCP connections and
   targeting broadcasts efficiently to specific chat rooms or user groups.

4. Explanation in simple English
   - **WebSocket (`ws`) vs Socket.IO**:
     - `ws`: Lean, ultra-fast raw RFC 6455 WebSocket protocol. Minimal overhead; you implement rooms,
       heartbeats (`ping/pong`), reconnects, and JSON framing yourself.
     - `Socket.IO`: Rich real-time library built around WebSockets + HTTP polling fallback, automatic
       reconnects, acknowledgements, namespaces (`/admin`), and built-in **rooms** (`socket.join('room-1')`).
   - **Rooms & Broadcasting**:
     - `io.emit(...)`: send to ALL connected clients globally.
     - `socket.broadcast.emit(...)`: send to all EXCEPT the sender.
     - `io.to('room-1').emit(...)` / `socket.to('room-1').emit(...)`: send ONLY to members in `'room-1'`!
   - **Scaling Gotcha**: Rooms live in ONE Node process's RAM! With 2+ Node servers behind a load
     balancer, Server A cannot broadcast to a user connected to Server B unless you add the
     **Redis Adapter** (`@socket.io/redis-adapter`)!

5. Code: Production Socket.IO Room Pattern + Custom Room Manager Helper
*/

/*
// Production Socket.IO Setup (`npm install socket.io @socket.io/redis-adapter`):
// io.use((socket, next) => { // Authenticate ONCE during handshake using JWT!
//   const token = socket.handshake.auth?.token;
//   if (!isValidJwt(token)) return next(new Error("Unauthorized"));
//   socket.userId = decode(token).sub;
//   next();
// });
//
// io.on("connection", (socket) => {
//   socket.on("joinRoom", (roomId) => {
//     socket.join(roomId);
//     socket.to(roomId).emit("system", `${socket.userId} joined ${roomId}`); // Excludes sender
//   });
//   socket.on("chatMessage", ({ roomId, text }) => {
//     io.to(roomId).emit("chatMessage", { from: socket.userId, text }); // Includes all in room
//   });
// });
*/

// Reusable in-memory Room & Broadcast Hub (works identically under `ws`!)
class WebSocketRoomHub {
  #rooms = new Map(); // roomId -> Set<client>

  join(roomId, client) {
    if (!this.#rooms.has(roomId)) this.#rooms.set(roomId, new Set());
    this.#rooms.get(roomId).add(client);
    client.rooms?.add(roomId);
  }

  leave(roomId, client) {
    const members = this.#rooms.get(roomId);
    if (!members) return;
    members.delete(client);
    if (members.size === 0) this.#rooms.delete(roomId);
    client.rooms?.delete(roomId);
  }

  leaveAll(client) {
    for (const roomId of client.rooms || []) {
      this.leave(roomId, client);
    }
  }

  broadcast(roomId, eventPayload, { excludeClient = null } = {}) {
    const members = this.#rooms.get(roomId);
    if (!members) return 0;
    const message = JSON.stringify(eventPayload);
    let sent = 0;
    for (const client of members) {
      if (client !== excludeClient && client.isOpen) {
        client.send(message);
        sent++;
      }
    }
    return sent;
  }
}

/*
6. How it works internally / flow
   Client sends HTTP `GET /` with `Upgrade: websocket`, `Connection: Upgrade`, `Sec-WebSocket-Key` ->
   Server hashes key with RFC GUID -> responds `101 Switching Protocols` -> TCP socket upgrades from
   HTTP request/response to full-duplex binary/text frames kept alive via ping/pong heartbeats.

7. Expected output
   Demonstrates `WebSocketRoomHub` routing messages exclusively to members in `'room-alpha'` while
   excluding `'room-beta'` and cleanly removing disconnected users.

8. Edge cases and gotchas
   - **Dead connections (half-open TCP)**: Mobile clients drop WiFi without closing TCP cleanly! Always
     run a periodic WebSocket heartbeat (`ws.ping()` / `pong`) and `terminate()` non-responsive sockets.
   - **Clean up on `'close'`**: Always remove disconnecting sockets from room `Set`s to avoid leaking memory.
   - Behind sticky/multi-pod load balancers, enable Redis Pub/Sub adapter (and sticky sessions if
     using Socket.IO long-polling fallback).

9. Performance and security notes
   - Validate origin headers (`Sec-WebSocket-Origin`) and authenticate during the initial handshake to
     prevent Cross-Site WebSocket Hijacking (CSWSH).
   - Cap `maxPayload` size (e.g., `64 KB`) to prevent large-frame memory DoS attacks.

10. Common follow-up questions
    Q1: Difference between Socket.IO `io.to(room).emit()` and `socket.to(room).emit()`?
    A1: `io.to(room)` sends to EVERYONE in the room including the sender; `socket.to(room)` excludes
        the sender socket.
    Q2: Why do you still need sticky sessions with Socket.IO on multiple servers?
    A2: Socket.IO's initial HTTP long-polling handshake needs follow-up polling requests during upgrade to
        hit the same server that holds that handshake session ID (unless configured `transports: ['websocket']` only).

11. Mistakes to avoid
    - Forgetting `@socket.io/redis-adapter` when scaling across >1 worker/container.
    - Not cleaning room maps on socket `'close'`.

12. One-line answer
    WebSockets keep a persistent full-duplex socket after an HTTP `101` upgrade, using rooms for
    targeted broadcasting and a Redis adapter to share events across multiple server instances.
*/


// ============================================================================
// QUESTION 42: WebSockets vs Server-Sent Events vs long polling, and build a simple chat server (Medium)
// ============================================================================

/*
1. Question title + difficulty
   WebSockets vs Server-Sent Events vs long polling, and build a simple chat server (Medium)

2. Why interviewers ask this
   Using full WebSockets when you only stream AI tokens or stock tickers from server -> browser adds
   unnecessary complexity; interviewers want you to pick the simplest protocol for each use case.

3. What problem it solves
   Compares all 3 real-time transport options and implements a live working SSE + Chat server right
   using Node's core `node:http` module!

4. Explanation in simple English
   - **Long Polling**: Client sends HTTP GET -> server holds request open until new data arrives (or
     30s timeout) -> responds -> client immediately opens a new GET. Simple HTTP, higher header/latency
     overhead; good as fallback.
   - **Server-Sent Events (SSE)**: Standard HTTP (`Content-Type: text/event-stream`), **one-way**
     (Server -> Client ONLY), auto-reconnects natively via browser `EventSource`, sends `data: ...\n\n`.
     Ideal for LLM/ChatGPT streaming tokens, live feeds, notifications, CI logs!
   - **WebSockets**: Full-duplex (**two-way** simultaneous binary/text frames over TCP). Ideal for
     chat, multiplayer games, collaborative cursors.

5. Code: Live Runnable Chat Server (SSE Event Stream + POST `/chat` + Basic WS Upgrade Handshake Demo)
*/

function computeWebSocketAcceptKey(clientKey) {
  // RFC 6455 standard magic GUID used in HTTP 101 WebSocket handshake!
  const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
  return crypto.createHash("sha1").update(clientKey + WS_GUID).digest("base64");
}

// Runnable Real-Time Chat Server combining SSE stream (`/events?room=general`) + `POST /messages`
async function runSseChatServerDemo() {
  const hub = new WebSocketRoomHub();

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", "http://localhost");

    // 1. SSE Subscription Endpoint: GET /events?room=general
    if (req.method === "GET" && url.pathname === "/events") {
      const room = url.searchParams.get("room") || "general";
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      });

      const client = {
        isOpen: true,
        rooms: new Set(),
        send(jsonStr) {
          res.write(`event: chat\ndata: ${jsonStr}\n\n`); // Standard SSE frame!
        },
      };
      hub.join(room, client);
      res.write(`event: connected\ndata: ${JSON.stringify({ room })}\n\n`);

      req.on("close", () => {
        client.isOpen = false;
        hub.leaveAll(client);
      });
      return;
    }

    // 2. Publish Chat Message Endpoint: POST /messages
    if (req.method === "POST" && url.pathname === "/messages") {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const { room = "general", user = "anon", text = "" } = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      const delivered = hub.broadcast(room, { user, text, ts: Date.now() });
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ delivered }));
      return;
    }

    res.writeHead(404).end();
  });

  const port = await new Promise((r) => server.listen(0, "127.0.0.1", () => r(server.address().port)));
  const base = `http://127.0.0.1:${port}`;
  const controller = new AbortController();

  try {
    // Client subscribes to SSE stream in room "devs"
    const streamRes = await fetch(`${base}/events?room=devs`, { signal: controller.signal });
    const reader = streamRes.body.getReader();
    const decoder = new TextDecoder();

    // Read initial connected frame
    const first = await reader.read();
    const receivedFrames = [decoder.decode(first.value).trim()];

    // Post a message while SSE stream is open
    const postRes = await fetch(`${base}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room: "devs", user: "Maya", text: "Hello SSE Chat!" }),
    });
    const postJson = await postRes.json();

    const second = await reader.read();
    receivedFrames.push(decoder.decode(second.value).trim());

    return { postJson, receivedFrames };
  } finally {
    controller.abort();
    // Force-close active SSE keep-alive sockets so server.close finishes immediately
    server.closeAllConnections?.();
    await new Promise((r) => server.close(r));
  }
}

/*
6. How it works internally / flow
   SSE keeps a normal HTTP response open without calling `res.end()`—flushing `event: ...\ndata: ...\n\n`
   chunks immediately whenever `POST /messages` hits `hub.broadcast()`. Browser `EventSource` parses
   newlines automatically and uses `Last-Event-ID` on reconnect to resume missed events!

7. Expected output
   Demonstrates room filtering (`WebSocketRoomHub`), RFC 6455 WebSocket accept-key derivation, and a
   live SSE chat server delivering a posted message over an open HTTP event stream before closing cleanly.

8. Edge cases and gotchas
   - Nginx/proxies buffer HTTP responses by default, breaking SSE streaming unless you set response
     header `X-Accel-Buffering: no`!
   - HTTP/1.1 limits browsers to ~6 concurrent connections per domain—if a user opens 8 tabs of SSE,
     tabs 7–8 block! Use HTTP/2 (which multiplexes 100+ SSE streams over 1 TCP connection) or WebSockets.
   - Always abort/clean up `hub.leaveAll(client)` on `req.on('close')`.

9. Performance and security notes
   - SSE doesn't support custom `Authorization` headers in standard browser `new EventSource(url)`—use
     `HttpOnly` cookies (same-origin) or `fetch()` + `ReadableStream` (like AI streaming SDKs).

10. Common follow-up questions
    Q1: When is SSE strictly better than WebSockets?
    A1: Server-to-client one-way streaming (AI chat token streams, stock tickers, notifications)—simpler
        HTTP infrastructure, built-in auto-reconnect, firewall friendly.
    Q2: Why do AI apps use `fetch` POST + `text/event-stream` instead of `EventSource`?
    A2: Standard `EventSource` only supports `GET` requests without JSON bodies or custom `Authorization` headers.

11. Mistakes to avoid
    - Picking WebSockets for simple unidirectional server updates when SSE is simpler.
    - Forgetting `X-Accel-Buffering: no` behind nginx, or leaking SSE listeners on client disconnect.

12. One-line answer
    Choose long polling as legacy fallback, Server-Sent Events (SSE) for one-way server-to-client
    HTTP streams, and WebSockets (`ws` / Socket.IO) for low-latency two-way chat or gaming.
*/

// --- Executable Demo ---
async function main() {
  console.log("=== Q41: Room Hub & RFC 6455 WS Accept Key ===");
  const hub = new WebSocketRoomHub();
  const inboxA = [];
  const inboxB = [];
  const clientA = { isOpen: true, rooms: new Set(), send: (m) => inboxA.push(m) };
  const clientB = { isOpen: true, rooms: new Set(), send: (m) => inboxB.push(m) };
  hub.join("room-alpha", clientA);
  hub.join("room-beta", clientB);
  hub.broadcast("room-alpha", { msg: "Only alpha sees this" });
  console.log("Room isolation check -> alpha:", inboxA, "| beta:", inboxB);
  console.log("RFC 6455 Sec-WebSocket-Accept for sample key:", computeWebSocketAcceptKey("dGhlIHNhbXBsZSBub25jZQ=="));

  console.log("\n=== Q42: Live SSE Chat Server Self-Test ===");
  console.log(await runSseChatServerDemo());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
