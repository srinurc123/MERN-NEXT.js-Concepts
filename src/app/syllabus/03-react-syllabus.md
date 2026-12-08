# 03 — React.js Syllabus ([src/app/react-fundamentals/](../react-fundamentals/))

- **Root Documentation**:
  - [README.md](../react-fundamentals/README.md)
  - [PROGRESS-CHECKLIST.md](../react-fundamentals/PROGRESS-CHECKLIST.md)
- **Totals**: 8 Concept Modules (**43** `.jsx` concept files) + **25** Interview Preparation files (**50** questions; **70** files total).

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

## Interview Preparation ([INTERVIEW-PREPARATION/](../react-fundamentals/INTERVIEW-PREPARATION/), 25 files, 50 questions)
- [01-react-basics.jsx](../react-fundamentals/INTERVIEW-PREPARATION/01-react-basics.jsx) — Virtual DOM & reconciliation, JSX vs HTML
- [02-components-and-props.jsx](../react-fundamentals/INTERVIEW-PREPARATION/02-components-and-props.jsx) — Functional vs class components, Props vs state & props drilling
- [03-usestate.jsx](../react-fundamentals/INTERVIEW-PREPARATION/03-usestate.jsx) — `useState` batching & functional updates, Counter component
- [04-useeffect-basics.jsx](../react-fundamentals/INTERVIEW-PREPARATION/04-useeffect-basics.jsx) — `useEffect`, deps & cleanup, API fetch with loading & error states
- [05-useeffect-advanced.jsx](../react-fundamentals/INTERVIEW-PREPARATION/05-useeffect-advanced.jsx) — Stale closures & infinite loops, Stopwatch component
- [06-lists-and-keys.jsx](../react-fundamentals/INTERVIEW-PREPARATION/06-lists-and-keys.jsx) — Rendering lists & keys, Todo list component
- [07-forms.jsx](../react-fundamentals/INTERVIEW-PREPARATION/07-forms.jsx) — Controlled vs uncontrolled components, Validated signup form
- [08-events-and-conditional-rendering.jsx](../react-fundamentals/INTERVIEW-PREPARATION/08-events-and-conditional-rendering.jsx) — Conditional rendering, Synthetic events & lifting state up
- [09-useref-usememo-usecallback.jsx](../react-fundamentals/INTERVIEW-PREPARATION/09-useref-usememo-usecallback.jsx) — `useRef`, `useMemo` vs `useCallback`
- [10-performance-and-lazy-loading.jsx](../react-fundamentals/INTERVIEW-PREPARATION/10-performance-and-lazy-loading.jsx) — `React.memo`, Code splitting with `React.lazy` & `Suspense`
- [11-context-api.jsx](../react-fundamentals/INTERVIEW-PREPARATION/11-context-api.jsx) — Context API & `useContext`, Dark/light theme toggle
- [12-usereducer.jsx](../react-fundamentals/INTERVIEW-PREPARATION/12-usereducer.jsx) — `useReducer` vs `useState`, Shopping cart with `useReducer`
- [13-custom-hooks-intro.jsx](../react-fundamentals/INTERVIEW-PREPARATION/13-custom-hooks-intro.jsx) — Custom hooks & rules of hooks, `useFetch` hook
- [14-custom-hooks-utilities.jsx](../react-fundamentals/INTERVIEW-PREPARATION/14-custom-hooks-utilities.jsx) — `useDebounce` hook, `useLocalStorage` hook
- [15-search-and-pagination.jsx](../react-fundamentals/INTERVIEW-PREPARATION/15-search-and-pagination.jsx) — Debounced search filter, Pagination component
- [16-accordion-and-tabs.jsx](../react-fundamentals/INTERVIEW-PREPARATION/16-accordion-and-tabs.jsx) — Accordion component, Tabs component
- [17-modal-and-rating.jsx](../react-fundamentals/INTERVIEW-PREPARATION/17-modal-and-rating.jsx) — Modal using portals, Star Rating component
- [18-dropdown-and-otp.jsx](../react-fundamentals/INTERVIEW-PREPARATION/18-dropdown-and-otp.jsx) — Outside-click Dropdown, Auto-focus OTP input
- [19-infinite-scroll-and-stepper.jsx](../react-fundamentals/INTERVIEW-PREPARATION/19-infinite-scroll-and-stepper.jsx) — Infinite scroll (`IntersectionObserver`), Multi-step stepper with progress bar
- [20-react-patterns.jsx](../react-fundamentals/INTERVIEW-PREPARATION/20-react-patterns.jsx) — Class lifecycles vs hooks, HOC vs Render Props vs Custom Hooks
- [21-routing.jsx](../react-fundamentals/INTERVIEW-PREPARATION/21-routing.jsx) — React Router basics, Protected/private route
- [22-state-management.jsx](../react-fundamentals/INTERVIEW-PREPARATION/22-state-management.jsx) — Redux Toolkit basics, Context vs Redux vs Zustand
- [23-error-boundaries-and-layout-effect.jsx](../react-fundamentals/INTERVIEW-PREPARATION/23-error-boundaries-and-layout-effect.jsx) — Error Boundaries, `useEffect` vs `useLayoutEffect`
- [24-optimization-and-rerenders.jsx](../react-fundamentals/INTERVIEW-PREPARATION/24-optimization-and-rerenders.jsx) — Re-render triggers & debugging, Optimizing slow React apps
- [25-modern-react-and-rendering.jsx](../react-fundamentals/INTERVIEW-PREPARATION/25-modern-react-and-rendering.jsx) — React 18/19 concurrent features, CSR vs SSR vs SSG & RSCs
