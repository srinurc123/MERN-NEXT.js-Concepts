# ReactJS Learning & Interview Preparation Library

A focused, practical ReactJS learning library tailored for a developer with **~1 year of experience** preparing for React/Next.js interviews and daily production work.

Every concept has its **own dedicated `.jsx` file** written in clear, simple English—covering only the essential concepts used regularly in real projects (skipping legacy class deep-dives and niche library internals).

---

## Recommended Learning Order & Roadmap

| Phase | Folder | Focus |
| :--- | :--- | :--- |
| **1. Core Basics** | [01-react-basics](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/react-fundamentals/01-react-basics) | What React is, Virtual DOM, JSX rules, components, `"use client"`, re-rendering & batching |
| **2. Props & Rendering** | [02-props-and-rendering](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/react-fundamentals/02-props-and-rendering) | Props, `children` & composition, conditional rendering (`0 &&` trap), lists & `key`, lifting state up |
| **3. Essential Hooks** | [03-hooks-core](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/react-fundamentals/03-hooks-core) | `useState`, `useEffect` & cleanup, `useRef`, `useContext`, `useReducer`, Rules of Hooks |
| **4. Events & Forms** | [04-events-and-forms](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/react-fundamentals/04-events-and-forms) | Event handlers, controlled vs uncontrolled inputs, multi-field forms, `preventDefault` & `stopPropagation`, file uploads & reusable fields |
| **5. Data Fetching & Async** | [05-data-fetching-and-async](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/react-fundamentals/05-data-fetching-and-async) | Fetching in `useEffect`, `AbortController` race conditions, debounced search, Server State (React Query/SWR), Axios CRUD |
| **6. Performance Essentials** | [06-performance-essentials](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/react-fundamentals/06-performance-essentials) | `React.memo`, `useMemo`, `useCallback`, `React.lazy` & `<Suspense>`, React 19 Compiler note |
| **7. Custom Hooks & Patterns** | [07-custom-hooks-and-patterns](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/react-fundamentals/07-custom-hooks-and-patterns) | Custom hooks (`useFetch`), prop drilling vs Context/Redux Toolkit, Error Boundaries, Portals, RTL Testing & Accessibility |
| **8. Routing & Real-World** | [08-routing-and-real-world-react](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/react-fundamentals/08-routing-and-real-world-react) | SPA routing, React Router, auth & protected routes, optimistic UI & pagination, React 19 hooks/actions, common bugs |
| **9. Interview Prep** | [INTERVIEW-PREPARATION](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/react-fundamentals/INTERVIEW-PREPARATION) | 8 topic Q&A files, bug-finding puzzles, 10 machine coding challenges, real-world scenarios |

See [PROGRESS-CHECKLIST.md](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/react-fundamentals/PROGRESS-CHECKLIST.md) for the standalone trackable checklist.

---

## How to Practice & Revise

1. **Read one `.jsx` file at a time (10–15 mins):** Focus on **why we need it**, **common mistakes**, and **interview points**.
2. **Import any component in [page.tsx](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/page.tsx)** to test it live with `npm run dev`!
3. **Practice the 10 Machine Coding Challenges** in [09-react-machine-coding-challenges.jsx](file:///c:/Users/Bhanu/OneDrive/Desktop/Personal%20Projects/fundamentals/src/app/react-fundamentals/INTERVIEW-PREPARATION/09-react-machine-coding-challenges.jsx) from scratch in 20–30 minutes each (Counter, Todo CRUD, Debounced Search, Tabs, Accordion, Modal, Pagination, `useFetch`, Stopwatch, Click-Outside Dropdown).
4. **Master Key Comparisons:**
   - Props vs State | Controlled vs Uncontrolled | `useState` vs `useRef` | `useState` vs `useReducer`
   - `React.memo` vs `useMemo` vs `useCallback` | Composition (`children`) vs Context vs Zustand/Redux
   - `<Link>` vs `<a>` | Client State vs Server State (React Query / SWR)

---

## Progress Checklist

### 01 - React Basics
- [ ] `what-is-react-and-virtual-dom.jsx`
- [ ] `jsx-and-rules.jsx`
- [ ] `components-and-folder-structure.jsx`
- [ ] `rendering-and-re-rendering.jsx`
- [ ] `react-fiber-and-reconciliation.jsx`

### 02 - Props & Rendering
- [ ] `props-basics.jsx`
- [ ] `children-prop-and-composition.jsx`
- [ ] `conditional-rendering.jsx`
- [ ] `lists-and-keys.jsx`
- [ ] `lifting-state-up.jsx`

### 03 - Core Hooks
- [ ] `use-state.jsx`
- [ ] `use-effect.jsx`
- [ ] `use-ref.jsx`
- [ ] `use-context.jsx`
- [ ] `use-reducer.jsx`
- [ ] `rules-of-hooks.jsx`

### 04 - Events & Forms
- [ ] `handling-events.jsx`
- [ ] `controlled-vs-uncontrolled-inputs.jsx`
- [ ] `multi-field-forms-and-validation.jsx`
- [ ] `preventing-default-and-bubbling.jsx`
- [ ] `file-input-and-reusable-inputs.jsx`

### 05 - Data Fetching & Async
- [ ] `fetching-data-in-useEffect.jsx`
- [ ] `race-conditions-and-abort-controller.jsx`
- [ ] `debounced-search-in-react.jsx`
- [ ] `react-query-and-server-state-concepts.jsx`
- [ ] `axios-and-crud-requests.jsx`

### 06 - Performance Essentials
- [ ] `react-memo.jsx`
- [ ] `use-memo.jsx`
- [ ] `use-callback.jsx`
- [ ] `code-splitting-and-lazy-loading.jsx`

### 07 - Custom Hooks & Patterns
- [ ] `writing-custom-hooks.jsx`
- [ ] `use-fetch-custom-hook.jsx`
- [ ] `prop-drilling-vs-context-vs-state-libs.jsx`
- [ ] `error-boundaries-basics.jsx`
- [ ] `redux-toolkit-basics.jsx`
- [ ] `react-portals.jsx`
- [ ] `react-testing-and-a11y-basics.jsx`

### 08 - Routing & Real-World React
- [ ] `client-side-routing-basics.jsx`
- [ ] `react-router-guide.jsx`
- [ ] `authentication-flow-in-react.jsx`
- [ ] `optimistic-ui-and-pagination.jsx`
- [ ] `common-react-bugs-and-debugging.jsx`
- [ ] `react-19-hooks-and-actions.jsx`

### INTERVIEW-PREPARATION
- [ ] `01-react-basics-and-jsx-questions.js`
- [ ] `02-props-state-and-rendering-questions.js`
- [ ] `03-hooks-useState-useEffect-questions.js`
- [ ] `04-hooks-useRef-useContext-useReducer-questions.js`
- [ ] `05-performance-memo-useMemo-useCallback-questions.js`
- [ ] `06-forms-events-and-data-fetching-questions.js`
- [ ] `07-custom-hooks-and-architecture-questions.js`
- [ ] `08-output-and-bug-finding-questions.jsx`
- [ ] `09-react-machine-coding-challenges.jsx`
- [ ] `10-real-world-react-scenarios.js`
- [ ] `11-redux-router-portals-and-api-questions.js`
