# Requirements Document

## Introduction

The Content Broadcasting System Frontend is a web application used in educational environments. Teachers upload subject-based content (images/media) with scheduling metadata. Principals review and approve or reject that content. Students and the general public can view currently active, approved content on a public live broadcast page — no authentication required.

The system is built with Next.js / React.js, Tailwind CSS / shadcn/ui, and JavaScript (ES6+). It communicates with a backend via a dedicated service layer and uses JWT-based authentication for role-based access control.

## Glossary

- **System**: The Content Broadcasting System Frontend application
- **Teacher**: An authenticated user who uploads and manages content
- **Principal**: An authenticated user who reviews, approves, or rejects content
- **Student**: An unauthenticated public user who views live broadcast content
- **Content**: A media item (image) with metadata: title, subject, description, file, start time, end time, and rotation duration
- **Auth_Service**: The service module responsible for authentication API calls and JWT management
- **Content_Service**: The service module responsible for content upload and retrieval API calls
- **Approval_Service**: The service module responsible for content approval and rejection API calls
- **Router**: The Next.js routing layer responsible for page navigation and access control
- **Live_Page**: The public page at `/live/:teacherId` that displays currently active content
- **Dashboard**: A summary view showing counts of total, pending, approved, and rejected content
- **Scheduler**: The client-side logic that determines whether content is Scheduled, Active, or Expired based on start and end times
- **File_Validator**: The client-side logic that validates uploaded files for type and size constraints
- **Token_Store**: The mechanism (e.g., httpOnly cookie or secure localStorage) used to persist the JWT token
- **API_Client**: The shared HTTP utility that attaches JWT tokens to outgoing requests

---

## Requirements

### Requirement 1: User Authentication

**User Story:** As a Teacher or Principal, I want to log in with my email and password, so that I can access role-appropriate features securely.

#### Acceptance Criteria

1. THE System SHALL provide an authentication page with email and password input fields.
2. WHEN a user submits valid credentials, THE Auth_Service SHALL exchange them for a JWT token and store it in the Token_Store.
3. WHEN authentication succeeds and the user role is "teacher", THE Router SHALL redirect the user to the Teacher Dashboard.
4. WHEN authentication succeeds and the user role is "principal", THE Router SHALL redirect the user to the Principal Dashboard.
5. IF authentication fails due to invalid credentials, THEN THE System SHALL display a descriptive error message on the authentication page.
6. WHILE a user is authenticated, THE API_Client SHALL attach the JWT token as a Bearer token to all outgoing API requests.
7. WHEN a user logs out, THE Auth_Service SHALL remove the JWT token from the Token_Store and THE Router SHALL redirect the user to the authentication page.

---

### Requirement 2: Role-Based Route Protection

**User Story:** As a system administrator, I want routes to be protected by role, so that Teachers and Principals cannot access each other's pages.

#### Acceptance Criteria

1. WHILE a user is not authenticated, THE Router SHALL redirect any request to a protected route to the authentication page.
2. WHILE a user is authenticated with the "teacher" role, THE Router SHALL deny access to Principal-only routes and redirect to the Teacher Dashboard.
3. WHILE a user is authenticated with the "principal" role, THE Router SHALL deny access to Teacher-only routes and redirect to the Principal Dashboard.
4. THE Live_Page SHALL be accessible without authentication.

---

### Requirement 3: Teacher Content Upload

**User Story:** As a Teacher, I want to upload content with scheduling metadata, so that it can be reviewed and broadcast to students at the right time.

#### Acceptance Criteria

1. THE System SHALL provide a content upload form with the following required fields: title, subject, file, start time, and end time.
2. THE System SHALL provide the following optional fields on the upload form: description and rotation duration.
3. WHEN a user selects a file, THE File_Validator SHALL accept only files with MIME types image/jpeg, image/png, or image/gif.
4. WHEN a user selects a file exceeding 10 megabytes, THE File_Validator SHALL display an error message and prevent form submission.
5. WHEN a user selects a valid file, THE System SHALL display a preview of the selected image before submission.
6. WHEN a user sets an end time that is not after the start time, THE System SHALL display a validation error and prevent form submission.
7. WHEN a user submits a valid upload form, THE Content_Service SHALL send the content data and file to the backend API.
8. WHILE the upload request is in progress, THE System SHALL display a loading indicator and disable the submit button.
9. WHEN the upload request succeeds, THE System SHALL display a success notification and reset the upload form.
10. IF the upload request fails, THEN THE System SHALL display a descriptive error notification without clearing the form.

---

### Requirement 4: Teacher Content Management

**User Story:** As a Teacher, I want to view all content I have uploaded along with their current status, so that I can track approvals and understand any rejections.

#### Acceptance Criteria

1. THE System SHALL provide a "My Content" page listing all content uploaded by the authenticated Teacher.
2. WHEN content is displayed, THE System SHALL show the title, subject, status (Pending, Approved, or Rejected), and scheduling status (Scheduled, Active, or Expired) for each item.
3. WHEN content has a status of "Rejected", THE System SHALL display the rejection reason provided by the Principal.
4. WHILE content data is loading, THE System SHALL display skeleton loader placeholders in place of content items.
5. WHEN the content list is empty, THE System SHALL display an empty state message.

---

### Requirement 5: Teacher Dashboard

**User Story:** As a Teacher, I want a dashboard overview of my content, so that I can quickly see how many items are pending, approved, or rejected.

#### Acceptance Criteria

1. THE System SHALL display a Teacher Dashboard with four summary cards: Total Uploaded, Pending, Approved, and Rejected.
2. WHEN the dashboard loads, THE Content_Service SHALL fetch the authenticated Teacher's content summary counts from the backend.
3. WHILE the dashboard data is loading, THE System SHALL display skeleton loader placeholders in the summary cards.

---

### Requirement 6: Principal Content Review

**User Story:** As a Principal, I want to view all uploaded content and filter it by status or search term, so that I can efficiently manage the review queue.

#### Acceptance Criteria

1. THE System SHALL provide a Principal "All Content" page listing all content uploaded by all Teachers.
2. THE System SHALL provide a Principal "Pending Approval" page listing only content with a status of "Pending".
3. WHEN content is displayed, THE System SHALL show the title, subject, uploader (Teacher name), status, and scheduling status for each item.
4. THE System SHALL provide a status filter control on the All Content page allowing the Principal to filter by Pending, Approved, or Rejected.
5. THE System SHALL provide a text search control on the All Content page allowing the Principal to filter content by title or subject.
6. WHILE content data is loading, THE System SHALL display skeleton loader placeholders.
7. WHEN the filtered or searched content list is empty, THE System SHALL display an empty state message.

---

### Requirement 7: Principal Content Approval

**User Story:** As a Principal, I want to approve or reject content with a reason, so that only appropriate content is broadcast to students.

#### Acceptance Criteria

1. WHEN a Principal selects "Approve" on a content item, THE Approval_Service SHALL send an approval request to the backend API.
2. WHEN a Principal selects "Reject" on a content item, THE System SHALL display a modal prompting the Principal to enter a rejection reason.
3. WHEN a Principal submits a rejection with a non-empty reason, THE Approval_Service SHALL send a rejection request including the reason to the backend API.
4. IF a Principal attempts to submit a rejection with an empty reason, THEN THE System SHALL display a validation error and prevent submission.
5. WHEN an approval or rejection request succeeds, THE System SHALL display a success notification and update the content item's status in the list without a full page reload.
6. IF an approval or rejection request fails, THEN THE System SHALL display a descriptive error notification.

---

### Requirement 8: Principal Dashboard

**User Story:** As a Principal, I want a dashboard overview of all content in the system, so that I can monitor the overall state of the content pipeline.

#### Acceptance Criteria

1. THE System SHALL display a Principal Dashboard with four summary cards: Total Uploaded, Pending, Approved, and Rejected.
2. WHEN the dashboard loads, THE Content_Service SHALL fetch the system-wide content summary counts from the backend.
3. WHILE the dashboard data is loading, THE System SHALL display skeleton loader placeholders in the summary cards.

---

### Requirement 9: Public Live Broadcast Page

**User Story:** As a Student, I want to view currently active approved content for a specific teacher without logging in, so that I can see broadcast material in real time.

#### Acceptance Criteria

1. THE Live_Page SHALL be accessible at the URL path `/live/:teacherId` without authentication.
2. WHEN the Live_Page loads, THE Content_Service SHALL fetch all approved content for the given teacherId from the backend.
3. WHEN active content exists, THE Live_Page SHALL display the title, subject, and a preview of the content file for each active item.
4. THE Scheduler SHALL determine a content item as "Active" WHEN the current time is between the item's start time and end time (inclusive).
5. WHEN no active content exists for the given teacherId, THE Live_Page SHALL display the message "No content available".
6. WHILE the Live_Page content is loading, THE System SHALL display skeleton loader placeholders.

---

### Requirement 10: Content Scheduling Status

**User Story:** As a Teacher or Principal, I want to see whether content is Scheduled, Active, or Expired, so that I can understand its broadcast lifecycle at a glance.

#### Acceptance Criteria

1. THE Scheduler SHALL classify a content item as "Scheduled" WHEN the current time is before the item's start time.
2. THE Scheduler SHALL classify a content item as "Active" WHEN the current time is between the item's start time and end time (inclusive).
3. THE Scheduler SHALL classify a content item as "Expired" WHEN the current time is after the item's end time.
4. THE System SHALL display the scheduling status alongside the approval status for every content item in Teacher and Principal views.

---

### Requirement 11: Service Layer Architecture

**User Story:** As a developer, I want all API interactions to go through a dedicated service layer, so that the codebase is maintainable and the backend can be swapped without modifying components.

#### Acceptance Criteria

1. THE System SHALL implement Auth_Service in `src/services/auth.service.js` containing all authentication-related API calls.
2. THE System SHALL implement Content_Service in `src/services/content.service.js` containing all content upload and retrieval API calls.
3. THE System SHALL implement Approval_Service in `src/services/approval.service.js` containing all approval and rejection API calls.
4. THE System SHALL implement API_Client as a shared HTTP utility that centralizes base URL configuration and JWT token attachment.
5. THE System SHALL ensure no React component makes direct API calls outside of the service layer.

---

### Requirement 12: Performance and Large List Handling

**User Story:** As a Principal, I want the content list to remain responsive when there are hundreds of items, so that the application does not degrade under realistic data volumes.

#### Acceptance Criteria

1. THE System SHALL apply memoization (e.g., React.memo, useMemo, useCallback) to list item components to prevent unnecessary re-renders.
2. WHERE pagination is implemented, THE System SHALL limit the number of content items rendered per page to a maximum of 50 items.
3. THE System SHALL render image previews using optimized image components to avoid loading full-resolution images unnecessarily in list views.

---

### Requirement 13: UI Feedback and Accessibility

**User Story:** As any user, I want clear visual feedback for loading, success, and error states, so that I always know what the application is doing.

#### Acceptance Criteria

1. THE System SHALL display toast notifications for all success and error outcomes of user-initiated actions.
2. THE System SHALL display skeleton loaders during all data-fetching operations.
3. THE System SHALL display empty state messages when a list or page has no data to show.
4. THE System SHALL provide a consistent navigation structure (Navbar or Sidebar) on all authenticated pages.
5. THE System SHALL be responsive and render correctly on screen widths from 375px to 1920px.
