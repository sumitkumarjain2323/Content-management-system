# Implementation Plan: Content Broadcasting System Frontend

## Overview

This implementation plan breaks down the Content Broadcasting System Frontend into discrete coding tasks. The system is built with Next.js / React.js, Tailwind CSS / shadcn/ui, and JavaScript (ES6+). The implementation follows a service-layer architecture with JWT-based authentication and role-based access control.

The plan follows an incremental approach: foundational utilities → service layer → authentication → core UI components → page-level integration → testing and polish.

---

## Tasks

- [x] 1. Set up project structure and foundational utilities
  - Create Next.js project with Tailwind CSS and shadcn/ui
  - Set up folder structure: `src/components/`, `src/pages/`, `src/services/`, `src/hooks/`, `src/context/`, `src/utils/`, `src/styles/`
  - Install dependencies: axios, date-fns (or similar for date handling)
  - Create `src/utils/constants.js` with `ALLOWED_MIME_TYPES`, `MAX_FILE_SIZE_BYTES`, `MAX_PAGE_SIZE`, `SCHEDULING_STATUS`
  - _Requirements: 11.1, 11.2, 11.3, 11.4_

- [ ]* 1.1 Write unit tests for constants
  - Test that constants are exported and have expected values
  - _Requirements: 11.1_

- [x] 2. Implement core utility functions
  - [x] 2.1 Create `src/utils/tokenStore.js`
    - Implement `get()`, `set()`, `remove()` methods using localStorage
    - Handle SSR safety (check `typeof window !== 'undefined'`)
    - _Requirements: 1.2, 1.7_

  - [x] 2.2 Create `src/utils/scheduler.js`
    - Implement `getSchedulingStatus(item, now = new Date())` function
    - Return 'Scheduled' if `now < startTime`
    - Return 'Active' if `startTime <= now <= endTime`
    - Return 'Expired' if `now > endTime`
    - _Requirements: 10.1, 10.2, 10.3_

  - [ ]* 2.3 Write property test for scheduler
    - **Property 1: Time classification is exhaustive and mutually exclusive**
    - **Validates: Requirements 10.1, 10.2, 10.3**
    - For any content item and timestamp, exactly one of Scheduled/Active/Expired is returned

  - [x] 2.4 Create `src/utils/fileValidator.js`
    - Implement `validateFile(file)` function
    - Check file exists, MIME type is in `ALLOWED_MIME_TYPES`, size ≤ `MAX_FILE_SIZE_BYTES`
    - Return `{ valid: boolean, error: string|null }`
    - _Requirements: 3.3, 3.4_

  - [ ]* 2.5 Write unit tests for fileValidator
    - Test valid file (JPEG, PNG, GIF under 10MB)
    - Test invalid MIME type
    - Test file exceeding size limit
    - Test null/undefined file
    - _Requirements: 3.3, 3.4_

- [x] 3. Implement API client and service layer
  - [x] 3.1 Create `src/utils/apiClient.js`
    - Set up axios instance with `baseURL` from `process.env.NEXT_PUBLIC_API_BASE_URL`
    - Add request interceptor to attach JWT Bearer token from `TokenStore.get()`
    - Add response interceptor to normalize errors and handle 401 (clear token, redirect to `/login`)
    - _Requirements: 1.6, 11.4_

  - [ ]* 3.2 Write integration tests for apiClient
    - Test request interceptor attaches Bearer token
    - Test response interceptor normalizes error messages
    - Test 401 response clears token and redirects
    - _Requirements: 1.6, 11.4_

  - [x] 3.3 Create `src/services/auth.service.js`
    - Implement `login(credentials)` → POST `/auth/login`, store token, return `{ user, token }`
    - Implement `logout()` → call `TokenStore.remove()`
    - Implement `getProfile()` → GET `/auth/me`, return `User`
    - _Requirements: 1.2, 1.7, 11.1_

  - [x] 3.4 Create `src/services/content.service.js`
    - Implement `uploadContent(formData)` → POST `/content` with multipart/form-data
    - Implement `getMyContent(params)` → GET `/content/mine`
    - Implement `getAllContent(params)` → GET `/content` with query params (status, search, page, limit)
    - Implement `getLiveContent(teacherId)` → GET `/content/live/:teacherId`
    - Implement `getDashboardSummary()` → GET `/content/summary`
    - _Requirements: 3.7, 4.1, 5.2, 6.1, 6.2, 8.2, 9.2, 11.2_

  - [x] 3.5 Create `src/services/approval.service.js`
    - Implement `approve(contentId)` → PATCH `/content/:contentId/approve`
    - Implement `reject(contentId, reason)` → PATCH `/content/:contentId/reject` with `{ reason }`
    - _Requirements: 7.1, 7.3, 11.3_

  - [ ]* 3.6 Write integration tests for services
    - Test `AuthService.login()` stores token on success
    - Test `ContentService.uploadContent()` sends multipart form data
    - Test `ApprovalService.approve()` and `reject()` call correct endpoints
    - _Requirements: 11.1, 11.2, 11.3_

- [x] 4. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement React Context providers
  - [x] 5.1 Create `src/context/AuthContext.jsx`
    - Define `AuthContext` with `createContext(null)`
    - Implement `AuthProvider` component
    - State: `{ user, isAuthenticated, isLoading }`
    - On mount: rehydrate user from token via `AuthService.getProfile()`, handle errors by clearing token
    - Expose `login(credentials)` and `logout()` methods
    - _Requirements: 1.2, 1.3, 1.4, 1.7_

  - [x] 5.2 Create `src/context/ToastContext.jsx`
    - Define `ToastContext` with toast queue state
    - Implement `ToastProvider` component
    - Expose `showToast(message, type)` method
    - _Requirements: 13.1_

  - [x] 5.3 Create `src/hooks/useAuth.js`
    - Hook that consumes `AuthContext`
    - Return `{ user, isAuthenticated, isLoading, login, logout }`
    - _Requirements: 1.2, 1.7_

  - [x] 5.4 Create `src/hooks/useToast.js`
    - Hook that consumes `ToastContext`
    - Return `{ showToast }`
    - _Requirements: 13.1_

- [x] 6. Implement custom hooks for data fetching and validation
  - [x] 6.1 Create `src/hooks/useContent.js`
    - Accept options: `{ mode: 'mine'|'all'|'live', teacherId?, page?, status?, search? }`
    - Call appropriate `ContentService` method based on mode
    - Return `{ items, isLoading, error, totalPages, refetch }`
    - _Requirements: 4.1, 5.2, 6.1, 6.2, 8.2, 9.2_

  - [x] 6.2 Create `src/hooks/useApproval.js`
    - Implement `approve(id)` and `reject(id, reason)` methods
    - Call `ApprovalService` methods and handle loading state
    - Return `{ approve, reject, isLoading }`
    - _Requirements: 7.1, 7.3_

  - [x] 6.3 Create `src/hooks/useFileValidator.js`
    - Implement `validate(file)` using `fileValidator.validateFile()`
    - Manage file preview state using `URL.createObjectURL()`
    - Return `{ validate, preview, setFile }`
    - _Requirements: 3.3, 3.4, 3.5_

  - [x] 6.4 Create `src/hooks/useScheduler.js`
    - Implement `getStatus(item)` using `scheduler.getSchedulingStatus()`
    - Return `{ getStatus }`
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [x] 7. Implement common UI components
  - [x] 7.1 Create `src/components/common/SkeletonLoader.jsx`
    - Accept props: `{ count?, variant: 'card'|'row'|'text' }`
    - Render skeleton placeholders using Tailwind CSS
    - _Requirements: 13.2_

  - [x] 7.2 Create `src/components/common/EmptyState.jsx`
    - Accept props: `{ message, icon? }`
    - Render centered empty state message
    - _Requirements: 13.3_

  - [x] 7.3 Create `src/components/common/Toast.jsx`
    - Render toast notification with message and type (success/error/info)
    - Auto-dismiss after 5 seconds
    - _Requirements: 13.1_

  - [x] 7.4 Create `src/components/content/StatusBadge.jsx`
    - Accept props: `{ status: 'pending'|'approved'|'rejected' }`
    - Render colored badge with status text
    - _Requirements: 4.2, 6.3_

  - [x] 7.5 Create `src/components/content/SchedulingBadge.jsx`
    - Accept props: `{ item: ContentItem }`
    - Use `useScheduler().getStatus(item)` to compute status
    - Render colored badge with scheduling status
    - _Requirements: 10.4_

- [x] 8. Implement authentication and routing components
  - [x] 8.1 Create `src/components/auth/ProtectedRoute.jsx`
    - Accept props: `{ children, requiredRole?: 'teacher'|'principal' }`
    - Use `useAuth()` to check authentication state
    - If `isLoading`, render `<SkeletonLoader />`
    - If not authenticated, redirect to `/login`
    - If `requiredRole` specified and user role doesn't match, redirect to `/app/dashboard`
    - Otherwise render `children`
    - _Requirements: 2.1, 2.2, 2.3_

  - [ ]* 8.2 Write unit tests for ProtectedRoute
    - Test redirect to `/login` when not authenticated
    - Test redirect to dashboard when role doesn't match
    - Test children render when authenticated with correct role
    - _Requirements: 2.1, 2.2, 2.3_

  - [x] 8.3 Create `src/components/layout/Navbar.jsx`
    - Render navigation bar with logo and user menu
    - Include logout button that calls `useAuth().logout()`
    - _Requirements: 13.4_

  - [x] 8.4 Create `src/components/layout/Sidebar.jsx`
    - Render role-aware navigation links
    - Teacher: Dashboard, Upload, My Content
    - Principal: Dashboard, All Content, Pending Approval
    - _Requirements: 13.4_

  - [x] 8.5 Create `src/components/layout/AppLayout.jsx`
    - Accept props: `{ children, requiredRole? }`
    - Wrap children in `<ProtectedRoute requiredRole={requiredRole}>`
    - Render `<Navbar />`, `<Sidebar />`, and `<main>{children}</main>`
    - _Requirements: 2.1, 2.2, 2.3, 13.4_

  - [x] 8.6 Create `src/layouts/PublicLayout.jsx`
    - Minimal layout for public pages (no auth, no sidebar)
    - Render simple header and `<main>{children}</main>`
    - _Requirements: 2.4_

- [x] 9. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Implement content management components
  - [x] 10.1 Create `src/components/content/ContentCard.jsx`
    - Accept props: `{ title, count, icon?, variant? }`
    - Render dashboard summary card with count and title
    - _Requirements: 5.1, 8.1_

  - [x] 10.2 Create `src/components/content/ImagePreview.jsx`
    - Accept props: `{ file: File|null, previewUrl: string|null }`
    - Render image preview or placeholder
    - _Requirements: 3.5_

  - [x] 10.3 Create `src/components/content/ContentRow.jsx`
    - Accept props: `{ item: ContentItem, onApprove?, onReject?, showUploader? }`
    - Render single content row with title, subject, status badges, scheduling badge
    - If `showUploader`, display teacher name
    - If `onApprove`/`onReject` provided, render action buttons
    - Wrap in `React.memo` for performance
    - _Requirements: 4.2, 4.3, 6.3, 10.4, 12.1_

  - [x] 10.4 Create `src/components/content/ContentTable.jsx`
    - Accept props: `{ items: ContentItem[], isLoading, onApprove?, onReject?, showUploader? }`
    - Render paginated table/list of `ContentRow` components
    - Display `<SkeletonLoader />` when `isLoading`
    - Display `<EmptyState />` when `items` is empty
    - Implement pagination controls (max 50 items per page)
    - Wrap in `React.memo`
    - _Requirements: 4.1, 4.4, 4.5, 6.1, 6.6, 6.7, 12.1, 12.2, 13.2, 13.3_

  - [x] 10.5 Create `src/components/content/ContentUploadForm.jsx`
    - Controlled form with fields: title, subject, description, file, startTime, endTime, rotationDuration
    - Use `useFileValidator()` for file validation
    - Validate `endTime > startTime` before submission
    - On submit: call `ContentService.uploadContent()` with FormData
    - Display loading indicator during upload
    - Show success toast and reset form on success
    - Show error toast on failure without clearing form
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10_

  - [ ]* 10.6 Write unit tests for ContentUploadForm
    - Test end time validation (endTime must be after startTime)
    - Test file validation integration
    - Test form reset on success
    - _Requirements: 3.6, 3.10_

- [x] 11. Implement approval components
  - [x] 11.1 Create `src/components/approval/ApproveButton.jsx`
    - Accept props: `{ contentId, onSuccess? }`
    - Use `useApproval().approve(contentId)`
    - Show loading state during approval
    - Show success toast on success, error toast on failure
    - _Requirements: 7.1, 7.5_

  - [x] 11.2 Create `src/components/approval/RejectModal.jsx`
    - Accept props: `{ isOpen, contentId, onConfirm, onClose }`
    - Render modal with textarea for rejection reason
    - Validate non-empty reason before calling `onConfirm(contentId, reason)`
    - Display inline error if reason is empty
    - _Requirements: 7.2, 7.3, 7.4_

  - [ ]* 11.3 Write unit tests for RejectModal
    - Test empty reason validation
    - Test onConfirm called with correct arguments
    - _Requirements: 7.4_

- [x] 12. Implement authentication pages
  - [x] 12.1 Create `src/pages/login.jsx`
    - Render email and password input fields
    - On submit: call `useAuth().login(credentials)`
    - On success: redirect to `/app/dashboard` (dashboard is role-aware)
    - On failure: display inline error message
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

  - [x] 12.2 Create `src/pages/index.jsx`
    - Check authentication state with `useAuth()`
    - If authenticated, redirect to `/app/dashboard`
    - If not authenticated, redirect to `/login`
    - _Requirements: 1.3, 1.4_

- [x] 13. Implement teacher pages
  - [x] 13.1 Create `src/pages/app/dashboard.jsx`
    - Wrap in `<AppLayout>` (no specific role requirement, role-aware rendering)
    - Use `useAuth()` to get user role
    - Fetch dashboard summary with `ContentService.getDashboardSummary()`
    - Render four `<ContentCard />` components: Total, Pending, Approved, Rejected
    - Display `<SkeletonLoader />` while loading
    - _Requirements: 5.1, 5.2, 5.3, 8.1, 8.2, 8.3_

  - [x] 13.2 Create `src/pages/app/upload.jsx`
    - Wrap in `<AppLayout requiredRole="teacher">`
    - Render `<ContentUploadForm />`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10_

  - [x] 13.3 Create `src/pages/app/my-content.jsx`
    - Wrap in `<AppLayout requiredRole="teacher">`
    - Use `useContent({ mode: 'mine', page })`
    - Render `<ContentTable items={items} isLoading={isLoading} showUploader={false} />`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 14. Implement principal pages
  - [x] 14.1 Create `src/pages/app/all-content.jsx`
    - Wrap in `<AppLayout requiredRole="principal">`
    - Use `useContent({ mode: 'all', page, status, search })`
    - Render status filter dropdown and search input
    - Render `<ContentTable items={items} isLoading={isLoading} showUploader={true} onApprove={handleApprove} onReject={handleReject} />`
    - `handleReject` opens `<RejectModal />`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 7.1, 7.2, 7.3, 7.5, 7.6_

  - [x] 14.2 Create `src/pages/app/pending.jsx`
    - Wrap in `<AppLayout requiredRole="principal">`
    - Use `useContent({ mode: 'all', status: 'pending', page })`
    - Render `<ContentTable items={items} isLoading={isLoading} showUploader={true} onApprove={handleApprove} onReject={handleReject} />`
    - _Requirements: 6.2, 6.3, 7.1, 7.2, 7.3, 7.5, 7.6_

- [x] 15. Implement public live broadcast page
  - [x] 15.1 Create `src/pages/live/[teacherId].jsx`
    - Wrap in `<PublicLayout>` (no authentication required)
    - Use Next.js `useRouter()` to get `teacherId` from route params
    - Fetch content with `ContentService.getLiveContent(teacherId)`
    - Filter items client-side: only show items where `useScheduler().getStatus(item) === 'Active'`
    - Render title, subject, and optimized image for each active item
    - Display `<SkeletonLoader />` while loading
    - Display "No content available" when no active content exists
    - _Requirements: 2.4, 9.1, 9.2, 9.3, 9.4, 9.5, 9.6_

  - [ ]* 15.2 Write property test for live page filtering
    - **Property 2: Only active content is displayed on live page**
    - **Validates: Requirements 9.4**
    - For any list of content items, the live page displays only items where current time is between startTime and endTime

- [x] 16. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 17. Implement performance optimizations
  - [x] 17.1 Add React.memo to ContentRow and ContentTable
    - Ensure `ContentRow` is wrapped in `React.memo`
    - Ensure `ContentTable` is wrapped in `React.memo`
    - _Requirements: 12.1_

  - [x] 17.2 Optimize image rendering in ContentTable
    - Use Next.js `<Image>` component with appropriate `width`, `height`, and `quality` props
    - Use thumbnail URLs if backend provides them
    - _Requirements: 12.3_

  - [x] 17.3 Implement pagination in ContentTable
    - Ensure max 50 items per page
    - Add page controls (Previous, Next, page numbers)
    - _Requirements: 12.2_

- [x] 18. Implement responsive design and accessibility
  - [x] 18.1 Add responsive styles to all components
    - Ensure all pages render correctly on screen widths 375px to 1920px
    - Use Tailwind responsive utilities (sm:, md:, lg:, xl:)
    - Test on mobile, tablet, and desktop viewports
    - _Requirements: 13.5_

  - [x] 18.2 Add ARIA labels and semantic HTML
    - Ensure form inputs have associated labels
    - Add ARIA labels to buttons and interactive elements
    - Use semantic HTML elements (nav, main, section, article)
    - _Requirements: 13.4_

- [x] 19. Final integration and polish
  - [x] 19.1 Wire all components together in `_app.jsx`
    - Wrap app in `<AuthProvider>`, `<ToastProvider>`
    - Import global styles
    - _Requirements: 1.2, 13.1_

  - [x] 19.2 Add environment variable configuration
    - Create `.env.local.example` with `NEXT_PUBLIC_API_BASE_URL`
    - Document environment setup in README
    - _Requirements: 11.4_

  - [x] 19.3 Test complete user flows
    - Teacher flow: Login → Dashboard → Upload → My Content
    - Principal flow: Login → Dashboard → All Content → Approve/Reject → Pending
    - Public flow: Visit `/live/:teacherId` → View active content
    - _Requirements: All_

  - [ ]* 19.4 Write integration tests for complete flows
    - Test teacher upload and view flow
    - Test principal approval flow
    - Test public live page displays only active approved content
    - _Requirements: All_

- [x] 20. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties
- Unit tests validate specific examples and edge cases
- The implementation follows a bottom-up approach: utilities → services → context → components → pages
- All API interactions go through the service layer (no direct API calls from components)
- JWT token is managed by `TokenStore` and attached to requests via `apiClient` interceptor
- Role-based routing is enforced by `ProtectedRoute` component
- Performance optimizations (memoization, pagination, image optimization) are built in from the start
