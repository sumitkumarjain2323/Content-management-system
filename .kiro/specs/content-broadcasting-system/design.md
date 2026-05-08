# Design Document

## Content Broadcasting System Frontend

---

## Overview

The Content Broadcasting System Frontend is a Next.js / React.js web application serving three distinct user personas: **Teachers** (authenticated content uploaders), **Principals** (authenticated content reviewers), and **Students** (unauthenticated public viewers). The system communicates with a backend REST API exclusively through a dedicated service layer, uses JWT-based authentication stored in a secure Token_Store, and enforces role-based route protection at the Next.js routing layer.

The application is structured around three primary surfaces:

1. **Authenticated Teacher area** — upload form, "My Content" list, Teacher Dashboard
2. **Authenticated Principal area** — "All Content" list, "Pending Approval" list, Principal Dashboard, approval/rejection modals
3. **Public Live Broadcast page** — `/live/:teacherId`, no authentication required

Key design goals:
- **Strict service-layer separation**: no component makes direct API calls
- **Client-side scheduling**: `Scheduler` utility classifies content as Scheduled / Active / Expired without extra API calls
- **Performance**: memoized list items, pagination (max 50/page), optimized image rendering
- **Consistent UX**: skeleton loaders, toast notifications, empty states, responsive layout (375 px – 1920 px)

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser / Client                         │
│                                                                 │
│  ┌──────────────┐   ┌──────────────┐   ┌─────────────────────┐ │
│  │  Auth Pages  │   │  App Pages   │   │  Public Live Page   │ │
│  │  /login      │   │  /app/...    │   │  /live/:teacherId   │ │
│  └──────┬───────┘   └──────┬───────┘   └──────────┬──────────┘ │
│         │                  │                       │            │
│  ┌──────▼───────────────────▼───────────────────────▼─────────┐ │
│  │                    React Context Layer                      │ │
│  │   AuthContext  │  ContentContext  │  ToastContext           │ │
│  └──────────────────────────┬────────────────────────────────┘ │
│                             │                                   │
│  ┌──────────────────────────▼────────────────────────────────┐ │
│  │                     Service Layer                          │ │
│  │  auth.service.js │ content.service.js │ approval.service.js│ │
│  └──────────────────────────┬────────────────────────────────┘ │
│                             │                                   │
│  ┌──────────────────────────▼────────────────────────────────┐ │
│  │                     API Client                             │ │
│  │              src/utils/apiClient.js                        │ │
│  │   (base URL, JWT Bearer header, error normalisation)       │ │
│  └──────────────────────────┬────────────────────────────────┘ │
└─────────────────────────────┼───────────────────────────────────┘
                              │ HTTP / REST
                    ┌─────────▼──────────┐
                    │   Backend REST API  │
                    └────────────────────┘
```

### Folder Structure

```
src/
├── components/
│   ├── ui/                        # shadcn/ui primitives (Button, Input, Modal, …)
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   └── AppLayout.jsx          # Authenticated shell (Navbar + Sidebar + <main>)
│   ├── auth/
│   │   └── ProtectedRoute.jsx     # HOC / wrapper for role-based guard
│   ├── content/
│   │   ├── ContentCard.jsx        # Dashboard summary card
│   │   ├── ContentTable.jsx       # Paginated list/table of content items
│   │   ├── ContentRow.jsx         # Memoized single row in ContentTable
│   │   ├── ContentUploadForm.jsx  # Teacher upload form
│   │   ├── ImagePreview.jsx       # File preview after selection
│   │   ├── SchedulingBadge.jsx    # Scheduled / Active / Expired badge
│   │   └── StatusBadge.jsx        # Pending / Approved / Rejected badge
│   ├── approval/
│   │   ├── ApproveButton.jsx
│   │   └── RejectModal.jsx        # Modal with rejection reason input
│   └── common/
│       ├── SkeletonLoader.jsx
│       ├── EmptyState.jsx
│       └── Toast.jsx              # Toast notification component
├── pages/                         # Next.js pages router
│   ├── index.jsx                  # Redirect to /login or /app/dashboard
│   ├── login.jsx                  # Authentication page
│   ├── live/
│   │   └── [teacherId].jsx        # Public Live Broadcast page
│   └── app/                       # All authenticated pages
│       ├── _layout.jsx            # AppLayout wrapper (auth guard)
│       ├── dashboard.jsx          # Role-aware dashboard (teacher or principal)
│       ├── upload.jsx             # Teacher: content upload
│       ├── my-content.jsx         # Teacher: my content list
│       ├── all-content.jsx        # Principal: all content
│       └── pending.jsx            # Principal: pending approval list
├── layouts/
│   └── PublicLayout.jsx           # Minimal layout for /live page
├── services/
│   ├── auth.service.js
│   ├── content.service.js
│   └── approval.service.js
├── hooks/
│   ├── useAuth.js                 # Consumes AuthContext
│   ├── useContent.js              # Fetch + cache content lists
│   ├── useApproval.js             # Approve / reject mutations
│   ├── useFileValidator.js        # File type + size validation
│   └── useScheduler.js            # Classify content scheduling status
├── context/
│   ├── AuthContext.jsx
│   ├── ContentContext.jsx
│   └── ToastContext.jsx
├── utils/
│   ├── apiClient.js               # Axios / fetch wrapper
│   ├── scheduler.js               # Pure scheduling classification logic
│   ├── fileValidator.js           # Pure file validation logic
│   └── constants.js               # ALLOWED_MIME_TYPES, MAX_FILE_SIZE, etc.
└── styles/
    └── globals.css
```

### Routing Map

| Path | Auth Required | Role | Component |
|---|---|---|---|
| `/` | No | — | Redirect → `/login` or `/app/dashboard` |
| `/login` | No | — | `LoginPage` |
| `/live/[teacherId]` | No | — | `LiveBroadcastPage` |
| `/app/dashboard` | Yes | teacher / principal | `DashboardPage` |
| `/app/upload` | Yes | teacher | `UploadPage` |
| `/app/my-content` | Yes | teacher | `MyContentPage` |
| `/app/all-content` | Yes | principal | `AllContentPage` |
| `/app/pending` | Yes | principal | `PendingPage` |

---

## Components and Interfaces

### Layout Components

#### `AppLayout.jsx`
Authenticated shell rendered for all `/app/*` pages. Renders `Navbar` + `Sidebar` + `<main>` slot. Wraps children in `ProtectedRoute`.

```jsx
// Props
{
  children: ReactNode,
  requiredRole?: 'teacher' | 'principal'   // forwarded to ProtectedRoute
}
```

#### `ProtectedRoute.jsx`
Higher-order component that reads `AuthContext`. Redirects unauthenticated users to `/login`. Redirects authenticated users with the wrong role to their own dashboard.

```jsx
// Props
{
  children: ReactNode,
  requiredRole?: 'teacher' | 'principal'
}
```

### Content Components

#### `ContentUploadForm.jsx`
Controlled form component. Delegates file validation to `useFileValidator`. Calls `Content_Service.uploadContent()` on submit.

```jsx
// Internal state shape
{
  title: string,
  subject: string,
  description: string,
  file: File | null,
  startTime: string,   // ISO datetime-local string
  endTime: string,
  rotationDuration: number | ''
}
```

#### `ContentTable.jsx`
Paginated table/list. Accepts an array of content items and renders `ContentRow` for each. Exposes page controls. Memoized with `React.memo`.

```jsx
// Props
{
  items: ContentItem[],
  isLoading: boolean,
  onApprove?: (id: string) => void,    // principal only
  onReject?: (id: string) => void,     // principal only
  showUploader?: boolean               // principal view shows teacher name
}
```

#### `ContentRow.jsx`
Single row. Wrapped in `React.memo` to prevent re-renders when sibling rows change. Renders `StatusBadge` and `SchedulingBadge`.

```jsx
// Props
{
  item: ContentItem,
  onApprove?: (id: string) => void,
  onReject?: (id: string) => void,
  showUploader?: boolean
}
```

#### `RejectModal.jsx`
Modal dialog with a textarea for rejection reason. Validates non-empty reason before calling `onConfirm`.

```jsx
// Props
{
  isOpen: boolean,
  contentId: string,
  onConfirm: (id: string, reason: string) => void,
  onClose: () => void
}
```

#### `SchedulingBadge.jsx`
Pure display component. Accepts a `ContentItem` and renders the scheduling status computed by `scheduler.getStatus(item)`.

```jsx
// Props
{ item: ContentItem }
// Renders: "Scheduled" | "Active" | "Expired"
```

### Common Components

#### `SkeletonLoader.jsx`
```jsx
// Props
{ count?: number, variant?: 'card' | 'row' | 'text' }
```

#### `EmptyState.jsx`
```jsx
// Props
{ message: string, icon?: ReactNode }
```

---

## Data Models

### `ContentItem`

```js
/**
 * @typedef {Object} ContentItem
 * @property {string}  id
 * @property {string}  title
 * @property {string}  subject
 * @property {string}  [description]
 * @property {string}  fileUrl          - URL to the stored image
 * @property {string}  startTime        - ISO 8601 datetime string
 * @property {string}  endTime          - ISO 8601 datetime string
 * @property {number}  [rotationDuration] - seconds
 * @property {'pending'|'approved'|'rejected'} approvalStatus
 * @property {string}  [rejectionReason]
 * @property {string}  teacherId
 * @property {string}  [teacherName]
 * @property {string}  createdAt        - ISO 8601 datetime string
 */
```

### `User`

```js
/**
 * @typedef {Object} User
 * @property {string}  id
 * @property {string}  name
 * @property {string}  email
 * @property {'teacher'|'principal'} role
 */
```

### `AuthState`

```js
/**
 * @typedef {Object} AuthState
 * @property {User|null}  user
 * @property {string|null} token
 * @property {boolean}    isAuthenticated
 * @property {boolean}    isLoading
 */
```

### `DashboardSummary`

```js
/**
 * @typedef {Object} DashboardSummary
 * @property {number} total
 * @property {number} pending
 * @property {number} approved
 * @property {number} rejected
 */
```

### `SchedulingStatus` (enum)

```js
// utils/constants.js
export const SCHEDULING_STATUS = {
  SCHEDULED: 'Scheduled',
  ACTIVE:    'Active',
  EXPIRED:   'Expired',
};
```

### `UploadFormData`

```js
/**
 * @typedef {Object} UploadFormData
 * @property {string} title
 * @property {string} subject
 * @property {string} [description]
 * @property {File}   file
 * @property {string} startTime   - ISO datetime-local
 * @property {string} endTime     - ISO datetime-local
 * @property {number} [rotationDuration]
 */
```

---

## Service Layer Design

### `apiClient.js` — Shared HTTP Utility

```js
// src/utils/apiClient.js
import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 15000,
});

// Request interceptor: attach JWT Bearer token
apiClient.interceptors.request.use((config) => {
  const token = TokenStore.get();   // reads from secure storage
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: normalise errors
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message ?? 'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
```

### `auth.service.js`

```js
// src/services/auth.service.js
import apiClient from '../utils/apiClient';
import TokenStore from '../utils/tokenStore';

const AuthService = {
  /**
   * Exchange credentials for a JWT token.
   * @param {{ email: string, password: string }} credentials
   * @returns {Promise<{ user: User, token: string }>}
   */
  login: async (credentials) => {
    const data = await apiClient.post('/auth/login', credentials);
    TokenStore.set(data.token);
    return data;
  },

  /**
   * Remove the JWT token and clear local auth state.
   */
  logout: () => {
    TokenStore.remove();
  },

  /**
   * Fetch the currently authenticated user profile.
   * @returns {Promise<User>}
   */
  getProfile: () => apiClient.get('/auth/me'),
};

export default AuthService;
```

### `content.service.js`

```js
// src/services/content.service.js
import apiClient from '../utils/apiClient';

const ContentService = {
  /** Upload new content (multipart/form-data). */
  uploadContent: (formData) =>
    apiClient.post('/content', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  /** Fetch content uploaded by the authenticated teacher. */
  getMyContent: (params) => apiClient.get('/content/mine', { params }),

  /** Fetch all content (principal). Supports { status, search, page, limit } params. */
  getAllContent: (params) => apiClient.get('/content', { params }),

  /** Fetch approved content for a specific teacher (public). */
  getLiveContent: (teacherId) => apiClient.get(`/content/live/${teacherId}`),

  /** Fetch dashboard summary counts. */
  getDashboardSummary: () => apiClient.get('/content/summary'),
};

export default ContentService;
```

### `approval.service.js`

```js
// src/services/approval.service.js
import apiClient from '../utils/apiClient';

const ApprovalService = {
  /** Approve a content item. */
  approve: (contentId) => apiClient.patch(`/content/${contentId}/approve`),

  /** Reject a content item with a reason. */
  reject: (contentId, reason) =>
    apiClient.patch(`/content/${contentId}/reject`, { reason }),
};

export default ApprovalService;
```

### `tokenStore.js` — JWT Persistence

```js
// src/utils/tokenStore.js
// Uses localStorage with a fallback; swap to httpOnly cookie via API if required.
const KEY = 'cbs_token';

const TokenStore = {
  get: () => (typeof window !== 'undefined' ? localStorage.getItem(KEY) : null),
  set: (token) => localStorage.setItem(KEY, token),
  remove: () => localStorage.removeItem(KEY),
};

export default TokenStore;
```

---

## Authentication Flow and JWT Token Management

```
User submits login form
        │
        ▼
AuthService.login(credentials)
        │
        ├─ POST /auth/login ──► Backend validates credentials
        │                              │
        │                    ◄─────────┘ { user, token }
        │
        ├─ TokenStore.set(token)
        │
        ├─ AuthContext.setUser(user)
        │
        └─ Router.push(role === 'teacher' ? '/app/dashboard' : '/app/dashboard')
                (dashboard page is role-aware)

Every subsequent API call:
  apiClient interceptor reads TokenStore.get() → attaches Authorization header

Logout:
  AuthService.logout() → TokenStore.remove() → AuthContext.clearUser() → Router.push('/login')
```

### `AuthContext.jsx`

```jsx
// src/context/AuthContext.jsx
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    user: null,
    isAuthenticated: false,
    isLoading: true,   // true on mount while rehydrating from TokenStore
  });

  // On mount: rehydrate user from stored token
  useEffect(() => {
    const token = TokenStore.get();
    if (token) {
      AuthService.getProfile()
        .then((user) => setAuthState({ user, isAuthenticated: true, isLoading: false }))
        .catch(() => {
          TokenStore.remove();
          setAuthState({ user: null, isAuthenticated: false, isLoading: false });
        });
    } else {
      setAuthState((s) => ({ ...s, isLoading: false }));
    }
  }, []);

  const login = useCallback(async (credentials) => {
    const { user } = await AuthService.login(credentials);
    setAuthState({ user, isAuthenticated: true, isLoading: false });
    return user;
  }, []);

  const logout = useCallback(() => {
    AuthService.logout();
    setAuthState({ user: null, isAuthenticated: false, isLoading: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...authState, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
```

---

## Role-Based Routing Implementation

### `ProtectedRoute.jsx` Logic

```
ProtectedRoute renders:
  if isLoading → <SkeletonLoader />
  if !isAuthenticated → <Redirect to="/login" />
  if requiredRole && user.role !== requiredRole → <Redirect to="/app/dashboard" />
  else → children
```

### Next.js Page-Level Guard Pattern

Each page under `/app/` wraps its content in `AppLayout` which applies `ProtectedRoute`:

```jsx
// pages/app/upload.jsx
export default function UploadPage() {
  return (
    <AppLayout requiredRole="teacher">
      <ContentUploadForm />
    </AppLayout>
  );
}
```

The `/live/[teacherId]` page uses `PublicLayout` with no auth guard.

---

## State Management Approach

The application uses **React Context + custom hooks** as the primary state management strategy. No external state library is required, though TanStack Query is noted as an optional enhancement for server-state caching.

### Context Responsibilities

| Context | Responsibility |
|---|---|
| `AuthContext` | Current user, token rehydration, login/logout actions |
| `ContentContext` | Cached content lists, pagination state, filter/search state |
| `ToastContext` | Global toast queue, `showToast(message, type)` helper |

### Custom Hook Interfaces

#### `useAuth()`
```js
// src/hooks/useAuth.js
// Returns: { user, isAuthenticated, isLoading, login, logout }
```

#### `useContent(options)`
```js
// src/hooks/useContent.js
/**
 * @param {{ mode: 'mine'|'all'|'live', teacherId?: string, page?: number,
 *           status?: string, search?: string }} options
 * @returns {{ items: ContentItem[], isLoading: boolean, error: Error|null,
 *             totalPages: number, refetch: () => void }}
 */
```

#### `useApproval()`
```js
// src/hooks/useApproval.js
/**
 * @returns {{ approve: (id: string) => Promise<void>,
 *             reject: (id: string, reason: string) => Promise<void>,
 *             isLoading: boolean }}
 */
```

#### `useFileValidator()`
```js
// src/hooks/useFileValidator.js
/**
 * @returns {{ validate: (file: File) => { valid: boolean, error: string|null },
 *             preview: string|null,
 *             setFile: (file: File) => void }}
 */
```

#### `useScheduler()`
```js
// src/hooks/useScheduler.js
/**
 * @returns {{ getStatus: (item: ContentItem) => SchedulingStatus }}
 */
```

#### `useToast()`
```js
// src/hooks/useToast.js
/**
 * @returns {{ showToast: (message: string, type: 'success'|'error'|'info') => void }}
 */
```

---

## Scheduling Utility Logic

The `Scheduler` is a pure utility with no side effects. It compares the current wall-clock time against a content item's `startTime` and `endTime`.

```js
// src/utils/scheduler.js
import { SCHEDULING_STATUS } from './constants';

/**
 * Classify a content item's scheduling status.
 * @param {ContentItem} item
 * @param {Date} [now=new Date()] - injectable for testing
 * @returns {'Scheduled'|'Active'|'Expired'}
 */
export function getSchedulingStatus(item, now = new Date()) {
  const start = new Date(item.startTime);
  const end   = new Date(item.endTime);

  if (now < start)  return SCHEDULING_STATUS.SCHEDULED;
  if (now > end)    return SCHEDULING_STATUS.EXPIRED;
  return SCHEDULING_STATUS.ACTIVE;   // start <= now <= end
}
```

The injectable `now` parameter makes this function fully testable without mocking `Date`.

---

## File Validation Logic

```js
// src/utils/fileValidator.js
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from './constants';

/**
 * Validate a File object for type and size constraints.
 * @param {File} file
 * @returns {{ valid: boolean, error: string|null }}
 */
export function validateFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return { valid: false, error: 'Only JPG, PNG, and GIF files are allowed.' };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { valid: false, error: 'File size must not exceed 10 MB.' };
  }
  return { valid: true, error: null };
}

// src/utils/constants.js
export const ALLOWED_MIME_TYPES    = ['image/jpeg', 'image/png', 'image/gif'];
export const MAX_FILE_SIZE_BYTES   = 10 * 1024 * 1024;   // 10 MB
export const MAX_PAGE_SIZE         = 50;
```

---

## Page-Level Component Breakdown

### `LoginPage` (`/login`)

- Renders email + password inputs, submit button
- Calls `useAuth().login()`
- On success: redirects based on `user.role`
- On failure: displays inline error message
- No layout wrapper (public page)

### `DashboardPage` (`/app/dashboard`)

- Role-aware: reads `user.role` from `useAuth()`
- Renders four `ContentCard` components with counts from `useContent({ mode: 'summary' })`
- Shows `SkeletonLoader` while loading

### `UploadPage` (`/app/upload`) — Teacher only

- Renders `ContentUploadForm`
- `ContentUploadForm` internally uses `useFileValidator` for client-side validation
- On submit: calls `ContentService.uploadContent(formData)`
- Shows loading state on submit button; resets form on success; shows toast

### `MyContentPage` (`/app/my-content`) — Teacher only

- Fetches via `useContent({ mode: 'mine', page })`
- Renders `ContentTable` with `showUploader={false}`
- Shows `SkeletonLoader` while loading; `EmptyState` when empty

### `AllContentPage` (`/app/all-content`) — Principal only

- Fetches via `useContent({ mode: 'all', page, status, search })`
- Renders status filter `<Select>` and text search `<Input>`
- Renders `ContentTable` with `showUploader={true}`, `onApprove`, `onReject` handlers
- `onReject` opens `RejectModal`

### `PendingPage` (`/app/pending`) — Principal only

- Fetches via `useContent({ mode: 'all', status: 'pending', page })`
- Same table as `AllContentPage` but pre-filtered; no status filter control

### `LiveBroadcastPage` (`/live/[teacherId]`)

- No auth guard; uses `PublicLayout`
- Fetches via `ContentService.getLiveContent(teacherId)`
- Filters results client-side with `getSchedulingStatus(item) === 'Active'`
- Renders title, subject, and optimised image for each active item
- Shows `SkeletonLoader` while loading; "No content available" when empty

---

## Error Handling

### API Error Normalisation

All errors are normalised in the `apiClient` response interceptor to a plain `Error` with a human-readable `message`. Components never inspect raw HTTP status codes.

### Component-Level Error Handling

| Scenario | Handling |
|---|---|
| Login failure | Inline error message below the form |
| Upload failure | Error toast; form data preserved |
| Upload success | Success toast; form reset |
| Approval/rejection failure | Error toast |
| Approval/rejection success | Success toast; list item updated in-place |
| Data fetch failure | Error toast + empty state fallback |
| File validation failure | Inline error below file input; submit blocked |
| End time ≤ start time | Inline validation error; submit blocked |
| Empty rejection reason | Inline error in `RejectModal`; submit blocked |

### Token Expiry

If the API returns `401 Unauthorized`, the `apiClient` response interceptor calls `AuthService.logout()` and redirects to `/login`. This is handled globally so individual components do not need to handle auth expiry.

```js
// In apiClient.js response interceptor (error branch)
if (error.response?.status === 401) {
  TokenStore.remove();
  window.location.href = '/login';
}
```

---

## Testing Strategy

### Unit Tests

Unit tests cover pure utility functions and isolated component behaviour:

- `scheduler.js` — `getSchedulingStatus()` with controlled `now` values
- `fileValidator.js` — `validateFile()` with various MIME types and sizes
- `ProtectedRoute` — redirect behaviour for unauthenticated and wrong-role users
- `RejectModal` — empty reason validation
- `ContentUploadForm` — end time ≤ start time validation

### Integration Tests

Integration tests cover service layer interactions with a mocked API:

- `AuthService.login()` — stores token on success, throws on failure
- `ContentService.uploadContent()` — sends multipart form data
- `ApprovalService.approve()` / `reject()` — correct endpoint and payload
- `apiClient` interceptor — attaches Bearer token; handles 401 by clearing token

### Property-Based Tests

See Correctness Properties section below.

### End-to-End Tests (optional)

Playwright or Cypress smoke tests covering:
- Login → Teacher Dashboard → Upload → My Content
- Login → Principal Dashboard → Approve / Reject
- Public `/live/:teacherId` page renders active content

---

