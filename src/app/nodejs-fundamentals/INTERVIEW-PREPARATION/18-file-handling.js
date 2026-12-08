/**
 * File: 18-file-handling.js
 * Install: npm install express multer
 * Topics Covered: Multer File Uploads (Limits, Validation, Storage), Zero-RAM Streaming Uploads & Downloads
 * Node.js Version: Node.js 18+
 *
 * Manual curl command for streaming test (with `--serve` or Express upload):
 *   curl -X POST http://localhost:3000/upload-stream --data-binary @sample.bin
 *
 * Questions in this file:
 * (35) File upload with Multer: limits, validation and storage
 * (36) Streaming large file downloads and uploads without loading them into memory
 */

"use strict";

const fs = require("node:fs");
const fsp = require("node:fs/promises");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { pipeline } = require("node:stream/promises");

// ============================================================================
// QUESTION 35: File upload with Multer: limits, validation and storage (Medium)
// ============================================================================

/*
1. Question title + difficulty
   File upload with Multer: limits, validation and storage (Medium)

2. Why interviewers ask this
   `express.json()` cannot parse `multipart/form-data` binary file uploads! And insecure Multer
   configs cause disk exhaustion, memory OOM crashes, or path-traversal RCE (`../../server.js`).

3. What problem it solves
   Safely parses multipart uploads with strict size/count limits, MIME/magic-byte validation, and
   randomized filenames stored outside web-executable directories.

4. Explanation in simple English
   Step 1: Storage choice:
           - `multer.diskStorage`: streams uploaded parts straight to disk using safe random UUID
             filenames (`crypto.randomUUID() + safeExt`). NEVER trust `file.originalname` directly!
           - `multer.memoryStorage`: keeps files in RAM `file.buffer` (use ONLY for small `< 5 MB`
             uploads streaming straight to S3/GCS, otherwise concurrent uploads crash RAM!).
   Step 2: Limits: ALWAYS specify `{ fileSize: 5 * 1024 * 1024, files: 1 }` so attackers can't
           upload 50 GB files.
   Step 3: Validation (`fileFilter`): check allowlisted MIME types (`image/png`, `image/jpeg`) AND
           verify **magic bytes** in the actual file header—never trust file extensions alone!

5. Code: Production Multer Configuration + Magic-Byte Validator
*/

function createMulterUploadConfig(multer, uploadDir) {
  const ALLOWED_MIMES = new Set(["image/png", "image/jpeg", "application/pdf"]);

  const storage = multer.diskStorage({
    destination(_req, _file, cb) {
      cb(null, uploadDir);
    },
    filename(_req, file, cb) {
      // WRONG WAY: `cb(null, file.originalname)` -> overwrites files & allows `../../` traversal!
      // RIGHT WAY: Generate opaque UUID filename + allowlisted safe extension!
      const extMap = { "image/png": ".png", "image/jpeg": ".jpg", "application/pdf": ".pdf" };
      const safeExt = extMap[file.mimetype] || "";
      cb(null, `${crypto.randomUUID()}${safeExt}`);
    },
  });

  return multer({
    storage,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5 MB max per file
      files: 1, // Max 1 file per request
      fields: 10, // Limit extra form fields
    },
    fileFilter(_req, file, cb) {
      if (!ALLOWED_MIMES.has(file.mimetype)) {
        const err = new Error("Unsupported file type");
        err.statusCode = 400;
        return cb(err, false);
      }
      return cb(null, true);
    },
  });
}

// Magic-byte signature check (attackers can fake `Content-Type: image/png` on an `.exe`!)
function detectMagicMime(headerBuffer) {
  if (headerBuffer.length >= 4 && headerBuffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) {
    return "image/png";
  }
  if (headerBuffer.length >= 3 && headerBuffer[0] === 0xff && headerBuffer[1] === 0xd8 && headerBuffer[2] === 0xff) {
    return "image/jpeg";
  }
  if (headerBuffer.length >= 4 && headerBuffer.subarray(0, 4).toString("ascii") === "%PDF") {
    return "application/pdf";
  }
  return "unknown";
}

/*
6. How it works internally / flow
   Multer wraps `busboy` to parse `multipart/form-data` boundaries incrementally as chunks arrive ->
   validates `fileFilter` -> pipes bytes directly to `diskStorage` file stream (aborting immediately if
   written bytes exceed `limits.fileSize` and returning `LIMIT_FILE_SIZE`).

7. Expected output
   Demonstrates magic-byte verification distinguishing genuine PNG bytes from spoofed plaintext
   falsely labeled `image/png`.

8. Edge cases and gotchas
   - `multer.MulterError` (e.g. `err.code === 'LIMIT_FILE_SIZE'`) produces generic 500s unless mapped
     to `400`/`413` in your centralized Express error handler!
   - If using `diskStorage` and magic-byte validation fails AFTER upload, remember to `fs.unlink()`
     the rejected temp file!
   - At scale (S3/R2/GCS), bypass the Node server completely using **pre-signed upload URLs** so the
     browser uploads directly to object storage!

9. Performance and security notes
   - Never serve uploaded files statically directly from the root origin (`express.static('uploads')`)
     if HTML/SVG files are allowed—attacker-uploaded `<svg><script>...</script></svg>` causes Stored XSS!

10. Common follow-up questions
    Q1: Why are pre-signed URLs preferred over Multer in high-scale architectures?
    A1: Direct browser-to-S3 uploads keep multi-gigabyte binary traffic off your Node API event loop
        and disks entirely.
    Q2: Can someone spoof `file.mimetype` in Multer?
    A2: Yes! `file.mimetype` comes straight from the client HTTP multipart header—always check file
        magic bytes (`file-type` library or byte signatures).

11. Mistakes to avoid
    - Saving files with `file.originalname`.
    - Using `memoryStorage()` with large files or missing `limits.fileSize`.

12. One-line answer
    Configure Multer with strict `limits`, MIME + magic-byte validation, and `diskStorage` using
    random UUID filenames (or use pre-signed S3 URLs at scale).
*/


// ============================================================================
// QUESTION 36: Streaming large file downloads and uploads without loading them into memory (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Streaming large file downloads and uploads without loading them into memory (Medium)

2. Why interviewers ask this
   A candidate who solves `GET /export` with `await fs.readFile('2gb.zip'); res.send(buf)` will
   crash production containers with OOM whenever two users download simultaneously.

3. What problem it solves
   Streams multi-gigabyte uploads directly to disk/S3 and downloads directly from disk to TCP sockets
   using ~64 KB buffers instead of gigabytes of RAM, plus supports `Range` requests for video/resumes.

4. Explanation in simple English
   - Streaming Upload (`POST /upload`): `req` IS already a Readable stream! Pipe `req` directly through
     `stream.pipeline(req, byteLimitTransform, fs.createWriteStream(destPath))`—never collect into an array!
   - Streaming Download (`GET /download`): Open `fs.createReadStream(filePath)` -> set `Content-Length`,
     `Content-Disposition: attachment; filename="..."` -> connect via `pipeline(readStream, res)`.
     If the user closes the browser tab mid-download, `pipeline` catches the close and closes the file handle!

5. Code: Live Runnable Streaming Upload & Download HTTP Server (`node:http` + `pipeline`)
*/

const { Transform } = require("node:stream");

function createByteLimiterTransform(maxBytes) {
  let received = 0;
  return new Transform({
    transform(chunk, _enc, cb) {
      received += chunk.length;
      if (received > maxBytes) {
        const err = new Error(`Upload exceeded max limit (${maxBytes} bytes)`);
        err.statusCode = 413;
        return cb(err);
      }
      cb(null, chunk);
    },
  });
}

async function runStreamingFileServerDemo() {
  const workDir = await fsp.mkdtemp(path.join(os.tmpdir(), "node-file-stream-"));
  const uploadedPath = path.join(workDir, "uploaded.dat");

  const server = http.createServer(async (req, res) => {
    try {
      if (req.method === "POST" && req.url === "/upload-stream") {
        // Stream upload straight from socket -> size guard -> disk (constant tiny memory!)
        await pipeline(req, createByteLimiterTransform(2 * 1024 * 1024), fs.createWriteStream(uploadedPath));
        const stat = await fsp.stat(uploadedPath);
        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ savedBytes: stat.size }));
        return;
      }

      if (req.method === "GET" && req.url === "/download-stream") {
        const stat = await fsp.stat(uploadedPath);
        res.writeHead(200, {
          "Content-Type": "application/octet-stream",
          "Content-Length": stat.size,
          "Content-Disposition": 'attachment; filename="export.dat"',
        });
        // Stream download straight from disk -> TCP socket with backpressure & abort cleanup!
        await pipeline(fs.createReadStream(uploadedPath), res);
        return;
      }

      res.writeHead(404).end();
    } catch (err) {
      // Clean up partial uploaded file on failure!
      if (req.method === "POST") await fsp.rm(uploadedPath, { force: true }).catch(() => {});
      if (!res.headersSent) {
        res.writeHead(err.statusCode || 500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      } else {
        res.destroy();
      }
    }
  });

  const port = await new Promise((r) => server.listen(0, "127.0.0.1", () => r(server.address().port)));
  try {
    // Upload 256 KB payload via streaming HTTP body
    const payload = Buffer.alloc(256 * 1024, "X");
    const upRes = await fetch(`http://127.0.0.1:${port}/upload-stream`, {
      method: "POST",
      body: payload,
    });
    const upJson = await upRes.json();

    // Stream download back and count bytes incrementally
    const downRes = await fetch(`http://127.0.0.1:${port}/download-stream`);
    let downloadedBytes = 0;
    for await (const chunk of downRes.body) {
      downloadedBytes += chunk.length;
    }

    return { uploadStatus: upRes.status, ...upJson, downloadStatus: downRes.status, downloadedBytes };
  } finally {
    await new Promise((r) => server.close(r));
    await fsp.rm(workDir, { recursive: true, force: true });
  }
}

/*
6. How it works internally / flow
   OS reads file chunk (64 KB) into libuv thread pool -> `pipeline` writes chunk to socket -> if TCP
   socket buffer fills (`res.write === false`), `pipeline` pauses disk reads until kernel emits
   `'drain'` -> memory footprint stays flat near ~64 KB even for a 20 GB file!

7. Expected output
   Demonstrates magic-byte detection and streams a 256 KB binary upload straight to temp disk and
   back down over HTTP, cleaning up the temp directory afterwards.

8. Edge cases and gotchas
   - Partial uploads on client disconnect or error (`ERR_STREAM_PREMATURE_CLOSE`) leave orphan temp
     files unless deleted in `catch`!
   - Seeking/video streaming requires parsing HTTP `Range: bytes=start-end` header and responding
     with `206 Partial Content`, `Content-Range`, and `fs.createReadStream(path, { start, end })`.
   - `res.download(filePath)` in Express uses `res.sendFile` streaming internally, NOT `readFile`!

9. Performance and security notes
   - Always check `!res.headersSent` before attempting to send a JSON 500 error after streaming began.

10. Common follow-up questions
    Q1: How do you implement resumable/video seeking downloads?
    A1: Parse `req.headers.range`, compute `{ start, end }`, respond with `206 Partial Content`,
        `Accept-Ranges: bytes`, `Content-Range`, and pass `{ start, end }` to `fs.createReadStream`.
    Q2: Why shouldn't you use `await fs.readFile` even if the file is "only" 50 MB?
    A2: 40 concurrent requests * 50 MB = 2 GB spike -> hits V8/container memory limits and triggers OOM kill!

11. Mistakes to avoid
    - Using `fs.readFile` or buffering full streams into arrays before forwarding.
    - Calling `res.json({ error })` when headers for a streaming file download were already sent.

12. One-line answer
    Connect `req` or `fs.createReadStream` through `stream.pipeline()` with size limits so files
    stream chunk-by-chunk with backpressure and constant ~64 KB RAM usage.
*/

// --- Executable Demo ---
async function main() {
  void createMulterUploadConfig;

  console.log("=== Q35: Magic-Byte Validation ===");
  const realPngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const fakePng = Buffer.from("<script>evil()</script>");
  console.log("Real PNG detected:", detectMagicMime(realPngHeader));
  console.log("Spoofed file detected:", detectMagicMime(fakePng));

  console.log("\n=== Q36: Streaming HTTP Upload & Download Demo ===");
  console.log(await runStreamingFileServerDemo());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
