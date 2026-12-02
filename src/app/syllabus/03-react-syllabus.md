# 03 — React.js Syllabus (`src/app/react-fundamentals/`)

- **Root Documentation**: [README.md](../react-fundamentals/README.md) | [PROGRESS-CHECKLIST.md](../react-fundamentals/PROGRESS-CHECKLIST.md)
- **Totals**: 8 Concept Modules (**43** `.jsx` concept files) + **11** Interview Preparation files (**61** interview items; **56** files total).

---

## Concept Modules

### `01-react-basics/` (5 files)
- `what-is-react-and-virtual-dom.jsx` — React overview, SPA, Virtual DOM
- `jsx-and-rules.jsx` — JSX syntax, transpilation, rules & Fragments
- `components-and-folder-structure.jsx` — Functional components & structure
- `rendering-and-re-rendering.jsx` — Initial render, state triggers, batching & StrictMode
- `react-fiber-and-reconciliation.jsx` — Diffing keys, Fiber tree & reconciliation basics *(added in audit)*

### `02-props-and-rendering/` (5 files)
- `props-basics.jsx` — Props, one-way data flow, Props vs State
- `children-prop-and-composition.jsx` — `children` & component composition
- `conditional-rendering.jsx` — Ternary, `&&` (`0` trap), early returns
- `lists-and-keys.jsx` — `.map()` lists & stable `key` rules
- `lifting-state-up.jsx` — Sharing state across siblings cleanly

### `03-hooks-core/` (6 files)
- `use-state.jsx` — Local state, functional updates, immutability
- `use-effect.jsx` — Lifecycle, dependency arrays, cleanup functions
- `use-ref.jsx` — Mutable refs & DOM node access
- `use-context.jsx` — Context Provider/Consumer & pitfalls
- `use-reducer.jsx` — Reducer actions for complex local state
- `rules-of-hooks.jsx` — Top-level & React-function rules

### `04-events-and-forms/` (5 files)
- `handling-events.jsx` — Event handlers & SyntheticEvent basics
- `preventing-default-and-bubbling.jsx` — Form submit, `stopPropagation`
- `controlled-vs-uncontrolled-inputs.jsx` — Controlled inputs vs `useRef`
- `multi-field-forms-and-validation.jsx` — Dynamic inputs & validation
- `file-input-and-reusable-inputs.jsx` — File `<input type="file" />`, `FormData`, reusable Input *(added in audit)*

### `05-data-fetching-and-async/` (5 files)
- `fetching-data-in-useEffect.jsx` — Loading, error, empty states with `fetch`
- `race-conditions-and-abort-controller.jsx` — Cancelling stale requests cleanly
- `debounced-search-in-react.jsx` — Debounced search inputs
- `react-query-and-server-state-concepts.jsx` — Caching, stale-while-revalidate, server state
- `axios-and-crud-requests.jsx` — Axios instances, interceptors, REST CRUD (`PUT` vs `PATCH`) *(added in audit)*

### `06-performance-essentials/` (4 files)
- `react-memo.jsx` — Preventing child re-renders on unchanged props
- `use-memo.jsx` — Memoizing expensive derived computations
- `use-callback.jsx` — Stabilizing callback references
- `code-splitting-and-lazy-loading.jsx` — `React.lazy` & `<Suspense>`

### `07-custom-hooks-and-patterns/` (7 files)
- `writing-custom-hooks.jsx` — Extracting reusable hook logic
- `use-fetch-custom-hook.jsx` — Custom async fetch hook with cancellation
- `prop-drilling-vs-context-vs-state-libs.jsx` — Choosing state architecture
- `error-boundaries-basics.jsx` — Catching render errors cleanly
- `redux-toolkit-basics.jsx` — Store, `createSlice`, `useSelector`, `useDispatch`, `createAsyncThunk` *(added in audit)*
- `react-portals.jsx` — `createPortal` modals/tooltips & React-tree bubbling *(added in audit)*
- `react-testing-and-a11y-basics.jsx` — RTL (`render`, `getByRole`, `userEvent`), accessibility & TS React props

### `08-routing-and-real-world-react/` (6 files)
- `client-side-routing-basics.jsx` — History API & SPA routing concepts
- `authentication-flow-in-react.jsx` — Protected routes, tokens, auth context
- `optimistic-ui-and-pagination.jsx` — Optimistic updates & client pagination
- `common-react-bugs-and-debugging.jsx` — Stale closures, infinite loops, mutations
- `react-router-guide.jsx` — `BrowserRouter`, `Routes`, `Outlet`, `useParams`, `useNavigate`, `<Navigate>` *(added in audit)*
- `react-19-hooks-and-actions.jsx` — `ref` as prop, `useActionState`, `useFormStatus`, `useOptimistic`

---

## Interview Preparation (`INTERVIEW-PREPARATION/`, 11 files, 61 items)
- `01-react-basics-and-jsx-questions.js` (6)
- `02-props-state-and-rendering-questions.js` (5)
- `03-hooks-useState-useEffect-questions.js` (5)
- `04-hooks-useRef-useContext-useReducer-questions.js` (3)
- `05-performance-memo-useMemo-useCallback-questions.js` (4)
- `06-forms-events-and-data-fetching-questions.js` (4)
- `07-custom-hooks-and-architecture-questions.js` (4)
- `08-output-and-bug-finding-questions.jsx` (7 bugs)
- `09-react-machine-coding-challenges.jsx` (10 live coding apps)
- `10-real-world-react-scenarios.js` (5)
- `11-redux-router-portals-and-api-questions.js` (7)
