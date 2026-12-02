// ============================================================
// REACT INTERVIEW PREPARATION: 02 - Props, State, Lists & Rendering
// ============================================================

/*
Q1. What is the difference between Props and State?
- Difficulty: Easy
- What interviewer expects: Ownership, mutability, data flow direction.
- Common Mistake: Trying to mutate `props` inside a child component.
- Speakable Answer: "Props are external inputs passed down from parent to child and are strictly read-only inside the child. State is internal data owned and updated by the component itself via `useState` or `useReducer`. Data flows one way—from parent to child via props."
*/

/*
Q2. Why are `key` props required in lists, and why is array `index` problematic as a key?
- Difficulty: Easy / Medium
- What interviewer expects: Reconciliation tracking + bugs when inserting/deleting/reordering stateful items.
- Common Mistake: Saying "`key` just silences the console warning" or "`index` is always wrong" (it's okay ONLY for static lists that never reorder/change).
- Speakable Answer: "Keys help React identify which specific list item was added, removed, or moved during reconciliation. Using `index` on dynamic lists causes bugs because deleting or prepending shifts indices, making React reuse old DOM/input state on the wrong items. Always use a stable unique ID."
*/

/*
Q3. What happens if you write `{items.length && <List items={items} />}` when `items` is empty?
- Difficulty: Easy / Medium
- What interviewer expects: Knowing React renders `0` on screen!
- Speakable Answer: "When `items.length` is `0`, `0 && <List />` evaluates to `0`, and React renders the number `'0'` on screen instead of nothing. Fix it by converting to a boolean like `{items.length > 0 && <List />}` or using a ternary."
*/

/*
Q4. What is "Lifting State Up" and "Single Source of Truth"?
- Difficulty: Easy
- What interviewer expects: Moving shared state to the closest common parent instead of syncing duplicates.
- Speakable Answer: "When two sibling components need to stay in sync—like a search bar and a filtered list—we move the shared state up to their closest common parent and pass the state value and updater callback down as props so there's one single source of truth."
*/

/*
Q5. Why is copying a prop into `useState(props.initialValue)` often a bug, and how can `key` fix resetting state?
- Difficulty: Medium
- What interviewer expects: `useState` initial value only runs on mount; changing `key` forces clean remount without `useEffect`.
- Speakable Answer: "`useState(props.value)` only uses `props.value` on initial mount—if the parent later passes a new prop, child state stays stale! Instead, either derive directly from props, lift state up, or pass a changing `key` (like `<ProfileForm key={userId} />`) so React cleanly resets all child state without needing a `useEffect`."
*/
