# ReactJS Learning & Interview Preparation Library

A focused, practical ReactJS learning library tailored for a developer with **~1 year of experience** preparing for React/Next.js interviews and daily production work.

Every concept has its **own dedicated `.jsx` file** written in clear, simple English—covering only the essential concepts used regularly in real projects (skipping legacy class deep-dives and niche library internals).

---

## Recommended Learning Order & Roadmap

| Phase | Folder | Focus |
| :--- | :--- | :--- |
| **1. Core Basics** | [01-react-basics](./01-react-basics) | What React is, Virtual DOM, JSX rules, components, `"use client"`, re-rendering & batching |
| **2. Props & Rendering** | [02-props-and-rendering](./02-props-and-rendering) | Props, `children` & composition, conditional rendering (`0 &&` trap), lists & `key`, lifting state up |
| **3. Essential Hooks** | [03-hooks-core](./03-hooks-core) | `useState`, `useEffect` & cleanup, `useRef`, `useContext`, `useReducer`, Rules of Hooks |
| **4. Events & Forms** | [04-events-and-forms](./04-events-and-forms) | Event handlers, controlled vs uncontrolled inputs, multi-field forms, `preventDefault` & `stopPropagation`, file uploads & reusable fields |
| **5. Data Fetching & Async** | [05-data-fetching-and-async](./05-data-fetching-and-async) | Fetching in `useEffect`, `AbortController` race conditions, debounced search, Server State (React Query/SWR), Axios CRUD |
| **6. Performance Essentials** | [06-performance-essentials](./06-performance-essentials) | `React.memo`, `useMemo`, `useCallback`, `React.lazy` & `<Suspense>`, React 19 Compiler note |
| **7. Custom Hooks & Patterns** | [07-custom-hooks-and-patterns](./07-custom-hooks-and-patterns) | Custom hooks (`useFetch`), prop drilling vs Context/Redux Toolkit, Error Boundaries, Portals, RTL Testing & Accessibility |
| **8. Routing & Real-World** | [08-routing-and-real-world-react](./08-routing-and-real-world-react) | SPA routing, React Router, auth & protected routes, optimistic UI & pagination, React 19 hooks/actions, common bugs |
| **9. Interview Prep** | [INTERVIEW-PREPARATION](./INTERVIEW-PREPARATION) | 25 interview Q&A + machine coding `.jsx` files (50 questions total) covering React core, hooks, UI components, routing, state & React 18/19 |

See [PROGRESS-CHECKLIST.md](./PROGRESS-CHECKLIST.md) for the standalone trackable checklist.

---

## How to Practice & Revise

1. **Read one `.jsx` file at a time (10–15 mins):** Focus on **why we need it**, **common mistakes**, and **interview points**.
2. **Import any component in [page.tsx](../page.tsx)** to test it live with `npm run dev`!
3. **Practice Machine Coding Challenges** in `INTERVIEW-PREPARATION/` (`03-usestate.jsx` Counter, `06-lists-and-keys.jsx` Todo CRUD, `15-search-and-pagination.jsx`, `16-accordion-and-tabs.jsx`, `17-modal-and-rating.jsx`, `18-dropdown-and-otp.jsx`, `19-infinite-scroll-and-stepper.jsx`) from scratch in 20–30 minutes each.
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
- [ ] `01-react-basics.jsx`
- [ ] `02-components-and-props.jsx`
- [ ] `03-usestate.jsx`
- [ ] `04-useeffect-basics.jsx`
- [ ] `05-useeffect-advanced.jsx`
- [ ] `06-lists-and-keys.jsx`
- [ ] `07-forms.jsx`
- [ ] `08-events-and-conditional-rendering.jsx`
- [ ] `09-useref-usememo-usecallback.jsx`
- [ ] `10-performance-and-lazy-loading.jsx`
- [ ] `11-context-api.jsx`
- [ ] `12-usereducer.jsx`
- [ ] `13-custom-hooks-intro.jsx`
- [ ] `14-custom-hooks-utilities.jsx`
- [ ] `15-search-and-pagination.jsx`
- [ ] `16-accordion-and-tabs.jsx`
- [ ] `17-modal-and-rating.jsx`
- [ ] `18-dropdown-and-otp.jsx`
- [ ] `19-infinite-scroll-and-stepper.jsx`
- [ ] `20-react-patterns.jsx`
- [ ] `21-routing.jsx`
- [ ] `22-state-management.jsx`
- [ ] `23-error-boundaries-and-layout-effect.jsx`
- [ ] `24-optimization-and-rerenders.jsx`
- [ ] `25-modern-react-and-rendering.jsx`
