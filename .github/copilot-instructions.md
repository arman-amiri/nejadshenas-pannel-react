## Tech Stack

- React 18+ with TypeScript (strict mode)
- Vite as build tool
- Tailwind CSS for styling
- Functional components + hooks only (no class components)

## TypeScript Rules

- No `any` type. Use `unknown` if type is truly unknown
- Use `interface` for object shapes, not `type`
- Prefer `const` over `let`
- Use optional chaining `?.` and nullish coalescing `??`

## React Rules

- Named exports for components (not default exports)
- Component files in PascalCase (e.g., `UserCard.tsx`)
- Hook files prefixed with `use` (e.g., `useUserData.ts`)
- Define props with `interface ComponentNameProps`
- Keep components small and focused (under 200 lines)
- Extract business logic into custom hooks

## Tailwind Rules

- Use Tailwind utility classes for all styling
- No inline `style={{}}` unless absolutely necessary
- Use `cn()` utility for conditional class merging
- Follow mobile-first responsive design

## File Structure

src/
components/ → Reusable UI components
pages/ → Route-level page components
hooks/ → Custom React hooks
services/ → API call functions
utils/ → Pure utility functions
types/ → Shared TypeScript interfaces

## Error Handling

- All async operations must use try/catch
- Display user-friendly error messages
- Never use `console.log` in production code

## What NOT to Generate

- No class components
- No `any` type
- No inline styles
- No default exports for components

## color palette

    text: '#2A2A30',
    background: '#F0F0F2',
    backgroundElement: '#F4F4F5',
    backgroundSelected: '#E4E4E7',
    textSecondary: '#71717A',
    primary: '#7E2EC3',
    onPrimary: '#FFFFFF',
    secondary: '#71717A',
    surface: '#FFFFFF',
    surfaceMuted: '#F4F4F5',
    border: '#E4E4E7',
    textMuted: '#71717A',
    textSubtle: '#A1A1AA',
    icon: '#2A2A30',
    iconMuted: '#808080',
    overlay: '#000000',
    error: '#C32E2E',
    success: '#15803D',
    lightBlue : '#e8f3fe'

## Environment Variables

- Never hardcode environment-specific values (API URLs, feature flags, etc.) in source code.
- Put development values in `.env.development`, production values in `.env.production`.
- All client-exposed variables MUST be prefixed with `VITE_` (Vite only exposes `VITE_*` to browser code).
- Access them via `import.meta.env.VITE_XXX`, never `process.env`.
- Do NOT put secrets (private keys, DB passwords) in `VITE_*` variables — they end up in the client bundle.
- After changing `.env` files, remind me to restart the dev server or rebuild.
  // ✅ درست
  const apiUrl = import.meta.env.VITE_API_BASE_URL

// ❌ اشتباه — Copilot نباید این را تولید کند
const apiUrl = 'http://localhost:8080/api'

## UI Primitives (Form Elements)

- NEVER use raw HTML form elements (`<input>`, `<textarea>`, `<select>`, `<button>`, `<input type="radio">`, `<input type="checkbox">`) directly in pages or feature components.
- ALWAYS use the shared primitives from `src/components/ui/`:
  - `Input` (text, email, password, number, etc.)
  - `Textarea`
  - `Select`
  - `RadioGroup` + `Radio`
  - `Checkbox`
  - `Button`
- If a primitive doesn't exist yet, create it in `src/components/ui/` first, then use it.
- Every primitive must:
  - Accept `label`, `error`, `helperText`, `disabled`, `required` props
  - Forward refs (`forwardRef`) so react-hook-form works
  - Support `id` and `name` for accessibility
  - Use design tokens (`bg-surface`, `border-border`, `text-text`, `focus:ring-primary`, etc.)
  - Have `aria-invalid` and `aria-describedby` when `error` is present
- Do NOT wrap a raw `<input>` inside a page and call it done — the primitive must live in `src/components/ui/`.

## Responsive Design

- Mobile-first: write base styles for mobile, add `sm:` / `md:` / `lg:` overrides for larger screens.
- Breakpoints: mobile (< 768px), tablet (768px–1023px, `md:`), desktop (≥ 1024px, `lg:`).
- Never use `sm:` as "mobile" — `sm:` means ≥640px (large phone/small tablet), not phone[citation:10].

## Navigation (Mobile vs Desktop)

### Mobile (< 768px)

- ALWAYS use a fixed bottom navigation bar (like Divar app / native app pattern).
- Bottom nav: `fixed bottom-0 left-0 right-0 z-40`, height `h-14` to `h-16`, 3–5 items.
- Each item: icon + label, min tap target `min-h-12 min-w-12`.
- Add `pb-[env(safe-area-inset-bottom)]` to respect iPhone home indicator.
- Main content MUST have bottom padding (`pb-20`) so content isn't hidden behind the nav.
- NEVER render a hamburger menu, drawer, or sidebar on mobile. No `md:hidden` hamburger button.
- Mobile header: minimal or none; settings/profile go inside bottom nav tabs.

### Tablet (`md:`) and Desktop (`lg:`)

- Bottom nav is HIDDEN: `md:hidden` on the BottomNav component.
- Use top navigation bar or sidebar instead (`hidden md:flex`).
- Desktop nav can include logo, links, user menu.

### Component Structure

- `src/components/layout/BottomNav.tsx` — mobile only, `md:hidden`
- `src/components/layout/DesktopNav.tsx` — `hidden md:flex`
- `src/components/layout/AppLayout.tsx` — renders both, plus `<main className="pb-20 md:pb-0">`

### What NOT to Generate

- No hamburger button on mobile
- No slide-in drawer / sidebar on mobile
- No bottom nav visible on tablet/desktop

If you see a hamburger menu, drawer, or sidebar in a mobile viewport, treat it as a bug and replace it with BottomNav.

## Routing

- Use `react-router-dom` v6+ (`createBrowserRouter` + `RouterProvider`) as the ONLY routing library.
- NEVER introduce `next/router`, `wouter`, `@reach/router`, or any other router.
- Define all routes in `src/routes/index.tsx` (or `router.tsx`), NOT inside components.
- Route-level components live in `src/pages/` and are lazy-loaded with `React.lazy` + `Suspense`.
- Layout routes use `<Outlet />` — do NOT duplicate layout markup in every page.
- Use `path` constants from `src/routes/paths.ts` instead of hardcoded strings in `<Link to=...>`.
- Protect private routes with a `<ProtectedRoute>` wrapper component.
- After adding a route, remind me to run `npm install react-router-dom` if not installed.

## HTTP Client (Axios)

- Use `axios` as the ONLY HTTP client. NEVER use `fetch`, `XMLHttpRequest`, or `ky`.
- Create ONE shared instance in `src/api/axiosClient.ts` via `axios.create()`. Do NOT create new instances elsewhere.
- Set `baseURL` from `import.meta.env.VITE_API_BASE_URL` and a reasonable `timeout` (e.g. 15000ms).
- All API calls MUST go through this shared instance.

## Interceptors (in `src/api/axiosClient.ts`)

### Request interceptor

- Read token from auth store/localStorage and set `config.headers.Authorization = \`Bearer ${token}\``.
- Add `X-Request-ID` header (crypto.randomUUID()) for tracing.
- Do NOT mutate config in incompatible ways; always return `config`.

### Response interceptor

- On success: return `response` (or `response.data` consistently — pick ONE and document it).
- On 401: clear auth state and redirect to `/login` (unless `config.skipAuthRedirect` is set).
- On 403: reject with a typed error; let caller handle.
- On network error / timeout: reject with a normalized error object.
- Always `return Promise.reject(error)` after handling.

Act as a senior React engineer. Set up a production-ready HTTP layer using Axios in my existing React 18 + TypeScript app (client-side only, no Next.js, no SSR).

Stack: React 18, TypeScript (strict), Axios, TanStack Query v5, React Router. Bundler: [Vite/CRA]. Auth: [JWT in memory + httpOnly refresh cookie / localStorage token].

Requirements:

1. `src/api/axiosClient.ts`: a single axios instance
   - baseURL from `import.meta.env.VITE_API_URL` (use `process.env.REACT_APP_API_URL` if CRA), timeout 10s
   - JSON headers, `withCredentials: true` if using cookies
2. Request interceptor: attach the Bearer token from my auth store.
3. Response interceptor:
   - On 401, perform a single token refresh (queue concurrent requests while refreshing, prevent infinite loops with a `_retry` flag), retry the original request, and if refresh fails, clear auth and redirect to /login.
   - Normalize all errors into a typed `ApiError` class `{ message, status, code, details }` using `axios.isAxiosError`.
4. `src/types/api.ts`: shared types (`ApiError`, `PaginatedResponse<T>`, `User`, etc.).
5. `src/api/users.ts`: typed functions (getUsers, getUser, createUser, updateUser, deleteUser). Each accepts an optional `AbortSignal` and returns `Promise<T>` (unwrap `response.data`). No axios calls inside components.
6. `src/hooks/useUsers.ts`: React Query hooks
   - `useUsers`, `useUser` with a query key factory (`userKeys.all`, `userKeys.detail(id)`)
   - `useCreateUser` with cache invalidation
   - `useUpdateUser` with optimistic update and rollback on error
   - Pass React Query's `signal` to axios so requests cancel
7. `src/lib/queryClient.ts`: global QueryClient (staleTime 60s, retry up to 2 times only for network errors/5xx, never on 4xx, `refetchOnWindowFocus: false`).
8. Wrap the app with `QueryClientProvider` in `main.tsx` and add React Query Devtools in development only.
9. Example `UsersPage.tsx` showing loading, error (with retry button), empty, and success states.

Constraints:

- Strict TypeScript, no `any`, use `unknown` + type guards for errors
- Clean, minimal code, comments only where the logic isn't obvious
- Separation of concerns: api layer / hooks / UI
- Use `import type` for type-only imports

Output: the file tree first, then each file in its own code block with its path as the heading. Finish with a short list of key design decisions and any packages I need to install.

Act as a senior React engineer. Add production-ready form and input error handling to my React 18 + TypeScript app (client-side only, no Next.js). I already have an Axios client with a normalized `ApiError { message, status, code, details }` and TanStack Query v5 hooks (see `src/api` and `src/hooks`).

Stack: React Hook Form, Zod, @hookform/resolvers, TanStack Query v5, Axios. Styling: [Tailwind / CSS Modules / MUI].

Requirements:

1. `src/schemas/userSchema.ts`: Zod schema for a user form (name, email, password, confirmPassword) with clear, user-friendly messages and a `.refine` for password match. Export the inferred type with `z.infer`.
2. `src/components/form/FormField.tsx`: reusable typed input component that works with React Hook Form (`register` or `Controller`) and shows label, helper text, and error message.
   - Accessibility: `aria-invalid`, `aria-describedby`, error message with `role="alert"`, unique ids via `useId`.
3. `src/components/form/FormError.tsx`: form-level error banner for server or network errors.
4. `src/utils/applyApiErrors.ts`: helper that takes an `ApiError` and a `setError` function and:
   - maps `422` field errors (`details.errors`) to the matching fields with `setError(field, { type: "server", message })`
   - sets `setError("root.server", ...)` for all other errors (network, 5xx, 401/403) with a friendly message
5. `src/pages/CreateUserForm.tsx`:
   - `useForm` with `zodResolver`, `mode: "onTouched"`, `reValidateMode: "onChange"`, typed default values
   - submit through the existing `useCreateUser` mutation using `mutateAsync` in try/catch (or `onError`) and call `applyApiErrors`
   - disable the submit button and show a spinner while `isSubmitting`
   - keep user input after a failure, reset only on success
   - focus the first field with an error
   - show a success message or toast on success
6. Warn the user before leaving the page if `formState.isDirty` (React Router `useBlocker` plus `beforeunload`).
7. Add a short example test with React Testing Library: shows validation errors on empty submit, and shows a server field error when the API returns 422.

Constraints:

- Strict TypeScript, no `any`; use `unknown` + type guards for caught errors
- Generic, typed components (`FieldValues`, `Path<T>`) so the form components are reusable
- Clean, minimal code, comments only where the logic isn't obvious
- Separation of concerns: schema / UI components / error mapping / page

Output: the file tree first, then each file in its own code block with its path as the heading. Finish with the packages to install and a short list of key design decisions.

Act as a senior React engineer. Add Zustand for client-side state management to my existing React 18 + TypeScript app (client-side only, no Next.js). I already have an Axios client with interceptors and TanStack Query v5 for server state (see `src/api`, `src/hooks`). Zustand must be used ONLY for client state, never to cache server data.

Stack: React 18, TypeScript (strict), Zustand v5, Axios, TanStack Query v5, React Router. Bundler: [Vite/CRA].

Requirements:

1. `src/stores/authStore.ts`:
   - Separate `AuthState` and `AuthActions` types, `initialState` constant
   - State: `user: User | null`, `accessToken: string | null`
   - Actions (grouped under an `actions` object): `setSession(user, token)`, `setAccessToken(token)`, `logout()`, `reset()`
   - Use the curried `create<AuthStore>()(...)` with `devtools` (development only) and `persist`
   - `persist`: `partialize` to store only `user` (NOT the access token), `version: 1`, a `migrate` stub, storage key `app-auth`
   - No stored `isAuthenticated` boolean; derive it with a selector
2. `src/stores/uiStore.ts`: theme (`light | dark`), `sidebarOpen`, and a modal state (`activeModal: ModalId | null`) with typed actions. Persist only `theme`.
3. Selector hooks exported from each store file (`useUser`, `useIsAuthenticated`, `useAuthActions`, `useTheme`, `useSidebarOpen`, `useUiActions`). Do NOT export the raw store hook for component use. Use `useShallow` where multiple values are selected.
4. Integrate with the Axios client: the request interceptor reads the token with `useAuthStore.getState().accessToken`; on a failed refresh, the response interceptor calls `useAuthStore.getState().actions.logout()` and redirects to /login. No React hooks in non-React code.
5. On logout, also call `queryClient.clear()` so no cached user data remains.
6. `src/components/ProtectedRoute.tsx` using `useIsAuthenticated` with React Router `<Navigate>` and a `from` location state.
7. Example components: `ThemeToggle` and `Sidebar` using the selector hooks, with a short comment where a selector prevents unnecessary re-renders.
8. Tests (Vitest + React Testing Library): reset the store in `beforeEach` via `setState(initialState, true)`; test `setSession`, `logout`, the `isAuthenticated` selector, and that the persisted slice excludes the access token.

Constraints:

- Strict TypeScript, no `any`
- Always use selectors, never `useStore()` without one
- Small feature-based stores, no single global store
- Keep state serializable; actions are the only functions in the store
- Clean, minimal code, comments only where the logic isn't obvious
- Do not duplicate TanStack Query data in Zustand

Output: the file tree first, then each file in its own code block with its path as the heading. Finish with the packages to install and a short list of key design decisions.

# GitHub Copilot Instructions — React + TypeScript

این پروژه از React + TypeScript + Tailwind استفاده می‌کند. هنگام تولید یا ویرایش کد، قوانین زیر را رعایت کن.

---

## 1. Memoization & Derived State

- هر مقدار مشتق‌شده (derived) که از props/state محاسبه می‌شود و شامل `filter` / `sort` / `map` / `Set` / `reduce` است را با `useMemo` بپوشان.

```ts
// ❌ bad
const items = ad ? buildMedia(ad) : []

// ✅ good
const items = useMemo(() => (ad ? buildMedia(ad) : []), [ad])

// ❌ bad
const canReject = ad && ad.status !== AdStatus.REJECTED

// ✅ good
const canReject = Boolean(ad && ad.status !== AdStatus.REJECTED && ...)





// ❌ bad: Number('') === 0
const price = Number(ad.price)

// ✅ good
const raw = String(ad.price ?? '').trim()
if (!raw) return '—'
const price = Number(raw)
if (!Number.isFinite(price)) return raw
```



// ❌ bad: اگر ad.video باشد ولی URL نداشته باشد، fallback نمی‌شود
const videoFile = ad.video ?? ad.files.find(isVideoFile) ?? null

// ✅ good
const videoFile =
  (ad.video && getFileUrl(ad.video) ? ad.video : null)
  ?? ad.files.find(isVideoFile)
  ?? null




  // ❌ bad
key={`image-${file.id}-${url}`}

// ✅ good
key={file.id}