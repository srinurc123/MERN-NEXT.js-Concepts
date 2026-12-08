"use client";

/*
===============================================================================
  FILE: 05-useeffect-advanced.jsx
  TOPICS: Stale Closures, Infinite Loops, Interval Timers, Stopwatch Machine Coding
  QUESTIONS:
    9. Stale closures and infinite loops in useEffect, and how to fix them
   10. Build a timer/stopwatch with start, stop and reset
===============================================================================
*/

import React, { useEffect, useMemo, useRef, useState } from "react";

// ============================================================================
// QUESTION 9: Stale closures and infinite loops in useEffect, and how to fix them (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests deep closure awareness inside React Hooks—why an interval with `[]` deps
   freezes at `1` (`setCount(count + 1)`), and why object/array/function dependencies
   trigger infinite `useEffect` loops.

3. What problem it solves:
   Eliminates the two most infamous React Hook bugs: UI counters stuck at stale values
   and runaway browser freezes / DDoS-ing your own API with infinite effect loops.

4. Explanation in simple English:
   - **Stale Closure**: When `useEffect(..., [])` runs once on mount, its callback captures
     the variables from Render #1 (`count = 0`). Even after `count` updates to `1`, the
     interval callback still sees `count = 0`, so `setCount(count + 1)` keeps setting `0 + 1 = 1` forever!
     - **Fix**: Use a functional updater `setCount(c => c + 1)`, add the variable to deps, or read latest value via `useRef`.
   - **Infinite Loop**:
     1) Updating a state inside `useEffect` that is ALSO in its own dependency array (`[count]` -> `setCount(count + 1)`).
     2) Putting a newly created object `{ a: 1 }`, array `[]`, or function `() => {}` in `deps`:
        each render creates a brand-new reference (`oldObj !== newObj`), re-triggering the effect forever!
     - **Fix**: Depend on primitives (`[status]`), memoize with `useMemo`/`useCallback`, or construct the object inside `useEffect`.
*/

// 5. Code: Wrong Way vs Right Way for Stale Closure & Infinite Loop Guard

function StaleClosureDemo() {
  const [staleCount, setStaleCount] = useState(0);
  const [fixedCount, setFixedCount] = useState(0);
  const [running, setRunning] = useState(false);

  // WRONG WAY: `[]` captures `staleCount = 0` from initial render -> stuck at 1!
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setStaleCount(staleCount + 1);
    }, 500);
    return () => clearInterval(id);
    // Intentional stale closure demo: `staleCount` omitted on purpose
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  // RIGHT WAY: Functional updater always receives the latest state without needing `fixedCount` in deps
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setFixedCount((prev) => prev + 1);
    }, 500);
    return () => clearInterval(id);
  }, [running]);

  // INFINITE LOOP EXAMPLE (commented so browser doesn't freeze):
  // const queryConfig = { role: "admin" }; // New object reference on EVERY render!
  // useEffect(() => {
  //   setResults([...]); // Triggers re-render -> new `queryConfig` -> runs forever!
  // }, [queryConfig]);

  // RIGHT WAY for object dependencies: depend on primitive OR memoize with useMemo
  const role = "admin";
  const memoConfig = useMemo(() => ({ role }), [role]);
  useEffect(() => {
    // Runs only when `memoConfig` reference actually changes (i.e., when `role` changes)
    void memoConfig;
  }, [memoConfig]);

  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 16 }}>
      <h3>Q9 Demo: Stale Closure Bug vs Functional Fix</h3>
      <p>Stale (stuck at 1): <strong>{staleCount}</strong> | Fixed: <strong>{fixedCount}</strong></p>
      <button type="button" onClick={() => setRunning((r) => !r)}>
        {running ? "Pause Demo" : "Start Demo (500ms tick)"}
      </button>
    </section>
  );
}

/*
6. How it works / flow:
   - Mount: `running = false`, neither interval starts.
   - Click "Start": `running = true` -> both effects run.
   - `staleCount` captures `0` when `running` became `true`; every 500ms it sets `0 + 1 = 1` (and React bails out after 1!).
   - `fixedCount` runs `prev => prev + 1`, ticking `0 -> 1 -> 2 -> 3...` cleanly.

7. Edge cases and gotchas:
   - Disabling ESLint `react-hooks/exhaustive-deps` hides stale closure bugs—never silence the linter without a real reason; instead fix with functional updaters or `useRef`.
   - Inline functions passed to `useEffect` dependencies re-trigger effects on every render unless wrapped in `useCallback` or moved inside `useEffect`.

8. Performance notes:
   - Functional updater `setCount(prev => prev + 1)` also avoids tearing down and recreating the `setInterval` every tick (which putting `[fixedCount]` in deps would do!).

9. Sample usage:
   - Render `<StaleClosureDemo />` and click "Start Demo" -> watch `Stale` freeze at `1` while `Fixed` keeps counting.

10. Common follow-up questions:
    - Q: How do you read a frequently changing prop/state inside a `[]` effect WITHOUT restarting the effect?
      A: Store the latest value in a `ref` (`latestValRef.current = value` in an effect) and read `latestValRef.current` inside the callback (or use React 19.2 `useEffectEvent` where available).
    - Q: Why does `useEffect(() => setCount(c => c + 1))` (NO dependency array) cause an infinite loop?
      A: No dependency array means "run after EVERY render"—and calling `setCount` triggers another render!
    - Q: Why does `Object.is({a: 1}, {a: 1})` return `false`?
      A: Because React compares object dependencies by **reference**, not deep structural equality.

11. Mistakes to avoid:
    - Silencing `exhaustive-deps` instead of fixing stale state or moving helpers inside `useEffect`.
    - Putting inline `{ filter }` or `() => {}` directly into `useEffect` dependency arrays alongside a `setState`.

12. One-line answer:
    "Stale closures happen when an effect captures outdated render values from omitted dependencies—fix with functional updaters (`prev => ...`) or refs—while infinite loops occur when an effect updates state that triggers the same effect again via missing deps or unstable object/function references."
*/


// ============================================================================
// QUESTION 10: Build a timer/stopwatch with start, stop and reset (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests timer management (`setInterval` + `clearInterval`), avoiding drift with
   `Date.now()` / `performance.now()` timestamps, formatting `MM:SS.ms`, and cleanup.

3. What problem it solves:
   Workout/exam timers, Pomodoro apps, video/audio elapsed time tracking, and
   accurately measuring elapsed durations even if browser tabs throttle intervals.

4. Explanation in simple English:
   - **Basic version**: increments `seconds` every `1000ms` when `isRunning` is true.
   - **Improved version**: stores `elapsedMs` plus a `startTimeRef` timestamp so it
     computes `accumulated + (Date.now() - startTime)` every 50ms—accurate even if
     the browser throttles background timers! Also supports **Lap** recording and MM:SS.cc formatting.
*/

// 5a. Basic Stopwatch (1-second ticks)
function BasicStopwatch() {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const intervalId = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(intervalId);
  }, [isRunning]);

  return (
    <div style={{ padding: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
      <h4>Basic Stopwatch: {seconds}s</h4>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" onClick={() => setIsRunning(true)} disabled={isRunning}>
          Start
        </button>
        <button type="button" onClick={() => setIsRunning(false)} disabled={!isRunning}>
          Stop
        </button>
        <button
          type="button"
          onClick={() => {
            setIsRunning(false);
            setSeconds(0);
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}

// Helper to format milliseconds into MM:SS.cc
function formatElapsed(ms) {
  const totalCentiseconds = Math.floor(ms / 10);
  const cs = String(totalCentiseconds % 100).padStart(2, "0");
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const secs = String(totalSeconds % 60).padStart(2, "0");
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  return `${mins}:${secs}.${cs}`;
}

// 5b. Improved Stopwatch (drift-free via timestamps + Start/Stop/Reset + Laps)
function ImprovedStopwatch() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  // Stores accumulated time from previous runs so Pause -> Resume continues smoothly
  const accumulatedRef = useRef(0);
  // Stores timestamp when current run started
  const startTimestampRef = useRef(0);

  useEffect(() => {
    if (!isRunning) return;
    startTimestampRef.current = Date.now();

    const intervalId = setInterval(() => {
      setElapsedMs(accumulatedRef.current + (Date.now() - startTimestampRef.current));
    }, 50);

    // Cleanup clears interval AND saves elapsed time when pausing/unmounting
    return () => {
      clearInterval(intervalId);
      accumulatedRef.current += Date.now() - startTimestampRef.current;
    };
  }, [isRunning]);

  function handleReset() {
    setIsRunning(false);
    accumulatedRef.current = 0;
    setElapsedMs(0);
    setLaps([]);
  }

  function handleLap() {
    setLaps((prev) => [elapsedMs, ...prev]);
  }

  return (
    <div style={{ padding: 12, border: "1px solid #cbd5e1" }}>
      <h4>Improved Drift-Free Stopwatch</h4>
      <p aria-live="off" style={{ fontSize: 24, fontFamily: "monospace", margin: "8px 0" }}>
        {formatElapsed(elapsedMs)}
      </p>

      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        {!isRunning ? (
          <button type="button" onClick={() => setIsRunning(true)}>
            {elapsedMs > 0 ? "Resume" : "Start"}
          </button>
        ) : (
          <button type="button" onClick={() => setIsRunning(false)}>
            Stop
          </button>
        )}
        <button type="button" onClick={handleLap} disabled={!isRunning}>
          Lap
        </button>
        <button type="button" onClick={handleReset} disabled={elapsedMs === 0 && !isRunning}>
          Reset
        </button>
      </div>

      {laps.length > 0 && (
        <ol reversed style={{ margin: 0, paddingLeft: 20 }}>
          {laps.map((lapMs, index) => (
            <li key={`${lapMs}-${laps.length - index}`}>
              Lap #{laps.length - index}: {formatElapsed(lapMs)}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/*
6. How it works / flow:
   - Mount: `elapsedMs = 0, isRunning = false`; no interval running.
   - Start: `isRunning = true` -> effect records `startTimestampRef.current = Date.now()`, ticks every 50ms computing real elapsed wall-clock delta.
   - Stop: `isRunning = false` -> cleanup clears interval and commits elapsed delta into `accumulatedRef.current`.
   - Unmount: cleanup automatically clears the interval so no memory leak occurs.

7. Edge cases and gotchas:
   - Clicking Start twice in a row shouldn't spawn two intervals (guard by disabling Start or early-returning `if (!isRunning)`).
   - Browser tabs throttle `setInterval` to >= 1000ms when inactive—computing delta from `Date.now()` keeps the stopwatch accurate anyway!
   - Use `aria-live="off"` for rapidly ticking sub-second timers so screen readers aren't spammed 20 times a second.

8. Performance notes:
   - Storing `accumulatedRef` and `startTimestampRef` in `useRef` avoids extra re-renders on reference updates; only `elapsedMs` triggers UI paint.

9. Sample usage:
   - Render `<ImprovedStopwatch />`. Click Start -> Lap -> Stop -> Resume -> Reset.

10. Common follow-up questions:
    - Q: Why is `setSeconds(s => s + 1)` inside `setInterval(..., 1000)` inaccurate over long periods?
      A: JavaScript timers aren't guaranteed to fire at exact 1000ms intervals (event loop busy / tab throttling), so counting ticks drifts behind wall-clock time.
    - Q: How would you build a **Countdown Timer** instead?
      A: Store `targetEnd = Date.now() + durationMs`, compute `remaining = Math.max(0, targetEnd - Date.now())`, and auto-stop when `remaining === 0`.
    - Q: Why clear the interval inside `useEffect` cleanup instead of only inside `handleStop`?
      A: If the parent unmounts the stopwatch while it's running, `handleStop` never runs—only `useEffect` cleanup prevents a leaked timer!

11. Mistakes to avoid:
    - Forgetting `clearInterval` on unmount or clicking Start repeatedly and creating stacked intervals.
    - Putting `elapsedMs` inside the `useEffect` dependency array (tears down and recreates the interval on every single tick!).

12. One-line answer:
    "Manage `setInterval` inside `useEffect` keyed on `isRunning` with `clearInterval` cleanup, and compute elapsed time from `Date.now()` deltas in refs so pausing, resuming, and tab throttling stay drift-free."
*/

export default function UseEffectAdvancedApp() {
  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 680, margin: "24px auto" }}>
      <h2>05 - useEffect Advanced</h2>
      <StaleClosureDemo />
      <section style={{ border: "1px solid #ddd", padding: 12 }}>
        <h3>Q10 Demo: Stopwatch</h3>
        <BasicStopwatch />
        <ImprovedStopwatch />
      </section>
    </main>
  );
}
