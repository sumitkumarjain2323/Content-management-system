# Content Broadcasting System Frontend

A Next.js web application for educational content management and broadcasting. Teachers upload content, principals approve/reject it, and students view live broadcasts.

## Features

- **Authentication**: JWT-based authentication with role-based access control
- **Teacher Dashboard**: Upload and manage educational content
- **Principal Dashboard**: Review, approve, or reject content submissions
- **Public Live Page**: View currently active approved content without authentication
- **Responsive Design**: Works on mobile, tablet, and desktop devices

## Tech Stack

- **Framework**: Next.js 15 (Pages Router)
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Copy the environment file and configure:

```bash
cp .env.local.example .env.local
```

4. Update `.env.local` with your API base URL:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
```

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

Build for production:

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── components/
│   ├── ui/                    # Reusable UI components
│   ├── layout/                # Layout components (Navbar, Sidebar, AppLayout)
│   ├── auth/                  # Authentication components (ProtectedRoute)
│   ├── content/               # Content management components
│   ├── approval/              # Approval workflow components
│   └── common/                # Common components (Toast, EmptyState, etc.)
├── pages/
│   ├── index.jsx              # Home page (redirects based on auth)
│   ├── login.jsx              # Login page
│   ├── app/                   # Authenticated pages
│   │   ├── dashboard.jsx      # Role-aware dashboard
│   │   ├── upload.jsx         # Teacher: Upload content
│   │   ├── my-content.jsx     # Teacher: View my content
│   │   ├── all-content.jsx    # Principal: View all content
│   │   └── pending.jsx        # Principal: Pending approvals
│   └── live/
│       └── [teacherId].jsx    # Public: Live broadcast page
├── layouts/
│   └── PublicLayout.jsx       # Layout for public pages
├── services/
│   ├── auth.service.js        # Authentication API calls
│   ├── content.service.js     # Content management API calls
│   └── approval.service.js    # Approval workflow API calls
├── hooks/
│   ├── useAuth.js             # Authentication hook
│   ├── useContent.js          # Content fetching hook
│   ├── useApproval.js         # Approval actions hook
│   ├── useFileValidator.js    # File validation hook
│   ├── useScheduler.js        # Scheduling status hook
│   └── useToast.js            # Toast notifications hook
├── context/
│   ├── AuthContext.jsx        # Authentication context
│   └── ToastContext.jsx       # Toast notifications context
├── utils/
│   ├── apiClient.js           # Axios instance with interceptors
│   ├── tokenStore.js          # JWT token storage
│   ├── scheduler.js           # Scheduling logic
│   ├── fileValidator.js       # File validation logic
│   └── constants.js           # Application constants
└── styles/
    └── globals.css            # Global styles and Tailwind imports
```

## API Integration

The application uses a service layer architecture. All API calls go through dedicated service modules:

- `auth.service.js` - Authentication endpoints
- `content.service.js` - Content management endpoints
- `approval.service.js` - Approval workflow endpoints

The API client automatically attaches JWT tokens to requests and handles authentication errors.

## Authentication Flow

1. User logs in with email and password
2. Backend returns JWT token and user object
3. Token is stored in localStorage
4. Token is attached to all subsequent API requests
5. On 401 errors, user is redirected to login page

## Role-Based Access

- **Teacher**: Can upload content, view their own content, and see approval status
- **Principal**: Can view all content, approve/reject submissions, and filter by status
- **Public**: Can view live broadcasts without authentication

## Environment Variables

- `NEXT_PUBLIC_API_BASE_URL` - Backend API base URL

## License

Private - Educational use only
