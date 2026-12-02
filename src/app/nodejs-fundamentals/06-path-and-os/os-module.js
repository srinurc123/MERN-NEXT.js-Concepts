// ============================================================
// 1. CONCEPT NAME: The `node:os` Module (System Information)
// ============================================================

/*
2. WHAT IS IT?
`node:os` provides operating-system utilities and hardware metrics from the
machine running Node.js:
- `os.platform()` -> OS name (`"win32"`, `"linux"`, `"darwin"` for macOS)
- `os.arch()`     -> CPU architecture (`"x64"`, `"arm64"`)
- `os.cpus()`     -> Array of CPU core info objects (`os.cpus().length` = core count)
- `os.freemem()`  -> Free RAM in bytes
- `os.totalmem()` -> Total RAM in bytes
- `os.hostname()` -> Machine/container hostname
- `os.uptime()`   -> System uptime in seconds
- `os.tmpdir()`   -> OS temp folder path

3. WHY DO WE NEED IT?
Useful for server health checks, diagnostics logging, choosing safe temp paths
(`os.tmpdir()`), and knowing CPU core count.

4. WHAT PROBLEM DOES IT SOLVE?
Gives portable system info across Windows, Mac, and Linux servers without shell scripts.

5. SIMPLE REAL-LIFE ANALOGY
A car's diagnostic display showing engine specs (CPUs), fuel left (`freemem`),
total tank size (`totalmem`), and trip time (`uptime`).

6. BASIC SYNTAX
const os = require("node:os");
console.log(os.platform(), os.cpus().length, os.hostname());
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const os = require("node:os");

const toGB = (bytes) => (bytes / 1024 ** 3).toFixed(2) + " GB";

// Example 1 (Simple): Reading OS & Hardware Details
console.log("Platform :", os.platform());
console.log("Arch     :", os.arch());
console.log("Hostname :", os.hostname());
console.log("CPU Cores:", os.cpus().length);

// Example 2 (Real Node.js Usage): Server `/health` System Diagnostics Summary
function getSystemHealthSummary() {
  const total = os.totalmem();
  const free = os.freemem();
  const usedPercent = (((total - free) / total) * 100).toFixed(1);

  return {
    host: os.hostname(),
    platform: `${os.platform()} (${os.arch()})`,
    cpuCount: os.cpus().length,
    totalRam: toGB(total),
    freeRam: toGB(free),
    ramUsedPercent: `${usedPercent}%`,
    systemUptimeHours: (os.uptime() / 3600).toFixed(2),
  };
}

console.log("Health summary:", getSystemHealthSummary());

/*
8. LINE-BY-LINE EXPLANATION
- `os.cpus().length` returns how many logical CPU cores exist.
- `os.totalmem()` and `os.freemem()` return bytes, so dividing by `1024 ** 3` converts to GB.
- `os.uptime()` returns seconds since OS boot, divided by `3600` for hours.

9. EXPECTED OUTPUT
Platform : win32 (or linux / darwin)
Arch     : x64 (or arm64)
Hostname : <machine-name>
CPU Cores: <number>
Health summary: { host: '...', platform: '...', cpuCount: ..., totalRam: '... GB', ... }

10. HOW NODE.JS EXECUTES THIS
Libuv queries OS-level system APIs and returns plain JS objects/numbers.

11. COMMON MISTAKES
- Mistake 1: Confusing `os.uptime()` (OS uptime) with `process.uptime()` (how long
  THIS Node.js script has been running!).
- Mistake 2: Forgetting `freemem()` / `totalmem()` are in BYTES, not MB or GB.

12. WHEN TO USE IT IN REAL PROJECTS
`/health` monitoring endpoints, CLI diagnostics, temp file storage (`os.tmpdir()`).

13. IMPORTANT INTERVIEW POINTS
1. `os.uptime()` vs `process.uptime()`: OS machine uptime vs current Node process uptime.
2. What does `os.platform()` return on macOS vs Windows? `"darwin"` on macOS, `"win32"` on Windows (even 64-bit!).

14. QUICK REVISION NOTES
- `platform()`, `arch()`, `hostname()`, `cpus()`, `freemem()`, `totalmem()`, `uptime()`.
- Memory values are in bytes (`1024 ** 2` = MB, `1024 ** 3` = GB).
- Use `os.tmpdir()` for temporary files.

15. PRACTICE EXERCISES
1. Format `os.uptime()` into `"X hours, Y minutes"`.
2. Print the model name of the first CPU core (`os.cpus()[0].model`).
*/
