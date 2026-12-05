# 03 — React.js Syllabus ([src/app/react-fundamentals/](../react-fundamentals/))

- **Root Documentation**: [README.md](../react-fundamentals/README.md) | [PROGRESS-CHECKLIST.md](../react-fundamentals/PROGRESS-CHECKLIST.md)
- **Totals**: 8 Concept Modules (**43** `.jsx` concept files) + **11** Interview Preparation files (**61** interview items; **56** files total).

---

## Concept Modules

### [01-react-basics/](../react-fundamentals/01-react-basics/) (5 files)
- [what-is-react-and-virtual-dom.jsx](../react-fundamentals/01-react-basics/what-is-react-and-virtual-dom.jsx) — React overview, SPA, Virtual DOM
- [jsx-and-rules.jsx](../react-fundamentals/01-react-basics/jsx-and-rules.jsx) — JSX syntax, transpilation, rules & Fragments
- [components-and-folder-structure.jsx](../react-fundamentals/01-react-basics/components-and-folder-structure.jsx) — Functional components & structure
- [rendering-and-re-rendering.jsx](../react-fundamentals/01-react-basics/rendering-and-re-rendering.jsx) — Initial render, state triggers, batching & StrictMode
- [react-fiber-and-reconciliation.jsx](../react-fundamentals/01-react-basics/react-fiber-and-reconciliation.jsx) — Diffing keys, Fiber tree & reconciliation basics *(added in audit)*

### [02-props-and-rendering/](../react-fundamentals/02-props-and-rendering/) (5 files)
- [props-basics.jsx](../react-fundamentals/02-props-and-rendering/props-basics.jsx) — Props, one-way data flow, Props vs State
- [children-prop-and-composition.jsx](../react-fundamentals/02-props-and-rendering/children-prop-and-composition.jsx) — `children` & component composition
- [conditional-rendering.jsx](../react-fundamentals/02-props-and-rendering/conditional-rendering.jsx) — Ternary, `&&` (`0` trap), early returns
- [lists-and-keys.jsx](../react-fundamentals/02-props-and-rendering/lists-and-keys.jsx) — `.map()` lists & stable `key` rules
- [lifting-state-up.jsx](../react-fundamentals/02-props-and-rendering/lifting-state-up.jsx) — Sharing state across siblings cleanly

### [03-hooks-core/](../react-fundamentals/03-hooks-core/) (6 files)
- [use-state.jsx](../react-fundamentals/03-hooks-core/use-state.jsx) — Local state, functional updates, immutability
- [use-effect.jsx](../react-fundamentals/03-hooks-core/use-effect.jsx) — Lifecycle, dependency arrays, cleanup functions
- [use-ref.jsx](../react-fundamentals/03-hooks-core/use-ref.jsx) — Mutable refs & DOM node access
- [use-context.jsx](../react-fundamentals/03-hooks-core/use-context.jsx) — Context Provider/Consumer & pitfalls
- [use-reducer.jsx](../react-fundamentals/03-hooks-core/use-reducer.jsx) — Reducer actions for complex local state
- [rules-of-hooks.jsx](../react-fundamentals/03-hooks-core/rules-of-hooks.jsx) — Top-level & React-function rules

### [04-events-and-forms/](../react-fundamentals/04-events-and-forms/) (5 files)
- [handling-events.jsx](../react-fundamentals/04-events-and-forms/handling-events.jsx) — Event handlers & SyntheticEvent basics
- [preventing-default-and-bubbling.jsx](../react-fundamentals/04-events-and-forms/preventing-default-and-bubbling.jsx) — Form submit, `stopPropagation`
- [controlled-vs-uncontrolled-inputs.jsx](../react-fundamentals/04-events-and-forms/controlled-vs-uncontrolled-inputs.jsx) — Controlled inputs vs `useRef`
- [multi-field-forms-and-validation.jsx](../react-fundamentals/04-events-and-forms/multi-field-forms-and-validation.jsx) — Dynamic inputs & validation
- [file-input-and-reusable-inputs.jsx](../react-fundamentals/04-events-and-forms/file-input-and-reusable-inputs.jsx) — File `<input type="file" />`, `FormData`, reusable Input *(added in audit)*

### [05-data-fetching-and-async/](../react-fundamentals/05-data-fetching-and-async/) (5 files)
- [fetching-data-in-useEffect.jsx](../react-fundamentals/05-data-fetching-and-async/fetching-data-in-useEffect.jsx) — Loading, error, empty states with `fetch`
- [race-conditions-and-abort-controller.jsx](../react-fundamentals/05-data-fetching-and-async/race-conditions-and-abort-controller.jsx) — Cancelling stale requests cleanly
- [debounced-search-in-react.jsx](../react-fundamentals/05-data-fetching-and-async/debounced-search-in-react.jsx) — Debounced search inputs
- [react-query-and-server-state-concepts.jsx](../react-fundamentals/05-data-fetching-and-async/react-query-and-server-state-concepts.jsx) — Caching, stale-while-revalidate, server state
- [axios-and-crud-requests.jsx](../react-fundamentals/05-data-fetching-and-async/axios-and-crud-requests.jsx) — Axios instances, interceptors, REST CRUD (`PUT` vs `PATCH`) *(added in audit)*

### [06-performance-essentials/](../react-fundamentals/06-performance-essentials/) (4 files)
- [react-memo.jsx](../react-fundamentals/06-performance-essentials/react-memo.jsx) — Preventing child re-renders on unchanged props
- [use-memo.jsx](../react-fundamentals/06-performance-essentials/use-memo.jsx) — Memoizing expensive derived computations
- [use-callback.jsx](../react-fundamentals/06-performance-essentials/use-callback.jsx) — Stabilizing callback references
- [code-splitting-and-lazy-loading.jsx](../react-fundamentals/06-performance-essentials/code-splitting-and-lazy-loading.jsx) — `React.lazy` & `<Suspense>`

### [07-custom-hooks-and-patterns/](../react-fundamentals/07-custom-hooks-and-patterns/) (7 files)
- [writing-custom-hooks.jsx](../react-fundamentals/07-custom-hooks-and-patterns/writing-custom-hooks.jsx) — Extracting reusable hook logic
- [use-fetch-custom-hook.jsx](../react-fundamentals/07-custom-hooks-and-patterns/use-fetch-custom-hook.jsx) — Custom async fetch hook with cancellation
- [prop-drilling-vs-context-vs-state-libs.jsx](../react-fundamentals/07-custom-hooks-and-patterns/prop-drilling-vs-context-vs-state-libs.jsx) — Choosing state architecture
- [error-boundaries-basics.jsx](../react-fundamentals/07-custom-hooks-and-patterns/error-boundaries-basics.jsx) — Catching render errors cleanly
- [redux-toolkit-basics.jsx](../react-fundamentals/07-custom-hooks-and-patterns/redux-toolkit-basics.jsx) — Store, `createSlice`, `useSelector`, `useDispatch`, `createAsyncThunk` *(added in audit)*
- [react-portals.jsx](../react-fundamentals/07-custom-hooks-and-patterns/react-portals.jsx) — `createPortal` modals/tooltips & React-tree bubbling *(added in audit)*
- [react-testing-and-a11y-basics.jsx](../react-fundamentals/07-custom-hooks-and-patterns/react-testing-and-a11y-basics.jsx) — RTL (`render`, `getByRole`, `userEvent`), accessibility & TS React props

### [08-routing-and-real-world-react/](../react-fundamentals/08-routing-and-real-world-react/) (6 files)
- [client-side-routing-basics.jsx](../react-fundamentals/08-routing-and-real-world-react/client-side-routing-basics.jsx) — History API & SPA routing concepts
- [authentication-flow-in-react.jsx](../react-fundamentals/08-routing-and-real-world-react/authentication-flow-in-react.jsx) — Protected routes, tokens, auth context
- [optimistic-ui-and-pagination.jsx](../react-fundamentals/08-routing-and-real-world-react/optimistic-ui-and-pagination.jsx) — Optimistic updates & client pagination
- [common-react-bugs-and-debugging.jsx](../react-fundamentals/08-routing-and-real-world-react/common-react-bugs-and-debugging.jsx) — Stale closures, infinite loops, mutations
- [react-router-guide.jsx](../react-fundamentals/08-routing-and-real-world-react/react-router-guide.jsx) — `BrowserRouter`, `Routes`, `Outlet`, `useParams`, `useNavigate`, `<Navigate>` *(added in audit)*
- [react-19-hooks-and-actions.jsx](../react-fundamentals/08-routing-and-real-world-react/react-19-hooks-and-actions.jsx) — `ref` as prop, `useActionState`, `useFormStatus`, `useOptimistic`

---

## Interview Preparation ([INTERVIEW-PREPARATION/](../react-fundamentals/INTERVIEW-PREPARATION/), 11 files, 61 items)
- [01-react-basics-and-jsx-questions.js](../react-fundamentals/INTERVIEW-PREPARATION/01-react-basics-and-jsx-questions.js) (6)
- [02-props-state-and-rendering-questions.js](../react-fundamentals/INTERVIEW-PREPARATION/02-props-state-and-rendering-questions.js) (5)
- [03-hooks-useState-useEffect-questions.js](../react-fundamentals/INTERVIEW-PREPARATION/03-hooks-useState-useEffect-questions.js) (5)
- [04-hooks-useRef-useContext-useReducer-questions.js](../react-fundamentals/INTERVIEW-PREPARATION/04-hooks-useRef-useContext-useReducer-questions.js) (3)
- [05-performance-memo-useMemo-useCallback-questions.js](../react-fundamentals/INTERVIEW-PREPARATION/05-performance-memo-useMemo-useCallback-questions.js) (4)
- [06-forms-events-and-data-fetching-questions.js](../react-fundamentals/INTERVIEW-PREPARATION/06-forms-events-and-data-fetching-questions.js) (4)
- [07-custom-hooks-and-architecture-questions.js](../react-fundamentals/INTERVIEW-PREPARATION/07-custom-hooks-and-architecture-questions.js) (4)
- [08-output-and-bug-finding-questions.jsx](../react-fundamentals/INTERVIEW-PREPARATION/08-output-and-bug-finding-questions.jsx) (7 bugs)
- [09-react-machine-coding-challenges.jsx](../react-fundamentals/INTERVIEW-PREPARATION/09-react-machine-coding-challenges.jsx) (10 live coding apps)
- [10-real-world-react-scenarios.js](../react-fundamentals/INTERVIEW-PREPARATION/10-real-world-react-scenarios.js) (5)
- [11-redux-router-portals-and-api-questions.js](../react-fundamentals/INTERVIEW-PREPARATION/11-redux-router-portals-and-api-questions.js) (7)
