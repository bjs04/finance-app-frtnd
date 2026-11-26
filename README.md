# 💼 Finance App - Frontend

A modern, responsive web application for financial transaction tracking, approvals, and user permission management. Built with **React 19**, **Vite**, and **Material-UI (MUI)**, powered by Google OAuth 2.0 authentication and a Spring Boot REST API.

---

## 🔗 Related Repositories

This application is part of a decoupled frontend/backend architecture:

- **Frontend Repository (This Repo)**: [finance-app-frontend](https://github.com/bjs04/finance-app-frtnd)
- **Backend Repository**: [finance-app-backend](https://github.com/bjs04/finance-app-bknd) *(Spring Boot, Spring Security, JPA/Hibernate, Redis)*

---

## 🏗️ Architecture & Flow

```
                      +-----------------------------+
                      |   Google Identity Services  |
                      +-----------------------------+
                                     ^
                                     | 1. Authenticate & Obtain ID Token
                                     v
+--------------------------------------------------------------------------------+
|                                                                                |
|                           React + Vite Frontend                                |
|                                                                                |
|   +-----------------------+     +--------------------+     +---------------+   |
|   |       LoginPage       |     |  TransactionsPage  |     |   AdminPage   |   |
|   +-----------------------+     +--------------------+     +---------------+   |
|               |                           |                        |           |
|               +---------------------------+------------------------+           |
|                                           |                                    |
|                                           v                                    |
|                              apiClient (Axios Interceptors)                    |
|                        - Injects Authorization: Bearer <token>                 |
|                        - Auto-redirects on 401 / 403                           |
+-------------------------------------------+------------------------------------+
                                            |
                                            | 2. Secure HTTP / JSON Requests
                                            v
+--------------------------------------------------------------------------------+
|                             Spring Boot Backend                                |
|                            (Default: Port 8080)                                |
+--------------------------------------------------------------------------------+
```

### 🔐 Authentication & Request Lifecycle
1. **Google OAuth Login**: The user signs in via Google OAuth (`@react-oauth/google`). The frontend receives a signed Google ID Token.
2. **Backend Verification**: The token is sent to the backend endpoint `/verifyToken`. The backend validates the cryptographic signature, checks user approval status, and returns the user profile, role, and permissions.
3. **Storage & State**: Credentials (`google_id_token`, `userRole`, `userEmail`, `userName`) are stored in browser storage.
4. **Axios Interceptor**: Every API call via `apiClient.js` automatically attaches `Authorization: Bearer <google_id_token>`.
5. **Session Expiration Handling**: If any API response returns `401 Unauthorized` or `403 Forbidden`, the client automatically clears credentials and redirects to the login screen with an expiration alert.

---

## ✨ Features

- **Google OAuth 2.0 Authentication**: One-click Google sign-in without handling passwords directly.
- **Role-Based Access Control (RBAC)**:
  - `NORMAL`: View transactions, submit new entries, upload transaction proof.
  - `ADMIN` & `MASTER_ADMIN`: Review transactions, verify/pay, dispute with remarks, approve new users, assign granular permissions, and promote/demote administrators.
- **Transaction Ledger**:
  - Paginated transactions table with status chips (Pending, Verified, Paid, Alerted).
  - Live debounce search filter.
  - Detailed modal with full audit logs and receipt image viewer.
- **Admin Management Portal**:
  - Approve newly registered user accounts.
  - Revoke account access.
  - Role promotion & demotion workflows.
  - Granular permission assignment via interactive modal.

---

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite 8](https://vite.dev/)
- **UI Component Library**: [Material-UI (MUI v9)](https://mui.com/)
- **Icons**: [@mui/icons-material](https://mui.com/material-ui/material-icons/)
- **Routing**: [React Router v7](https://reactrouter.com/)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Authentication**: [@react-oauth/google](https://www.npmjs.com/package/@react-oauth/google)

---

## 📁 Project Structure

```
finance-app-frontend/
├── public/                 # Static assets
├── src/
│   ├── assets/             # Images and SVG icons
│   ├── Components/         # React UI components
│   │   ├── AccessDeniedPage.jsx         # 403 Forbidden display
│   │   ├── AddTransactionModal.jsx      # Modal for creating transactions
│   │   ├── AdminPage.jsx                # User & permissions management
│   │   ├── AppSnackbar.jsx              # Global notification toast
│   │   ├── ExpandedImageViewer.jsx      # Modal lightbox for receipts
│   │   ├── LoginPage.jsx                # OAuth login page
│   │   ├── LogoutModal.jsx              # Confirmation modal for logout
│   │   ├── PermissionsModal.jsx         # Granular permission toggles
│   │   ├── ProtectedRoute.jsx           # Client-side route authorization
│   │   ├── StatusChip.jsx               # Visual transaction status badges
│   │   ├── TransactionActions.jsx       # Action buttons (Verify, Pay, Alert)
│   │   ├── TransactionDetailsBody.jsx   # Details modal presentation
│   │   ├── TransactionDetailsModal.jsx  # Transaction audit & details modal
│   │   ├── TransactionLogs.jsx          # History/audit log timeline
│   │   ├── TransactionsPage.jsx         # Main transaction ledger
│   │   ├── TransactionsPageHeader.jsx   # Ledger controls & search
│   │   └── TransactionTable.jsx         # Ledger table view
│   ├── Services/
│   │   └── apiClient.js                 # Axios instance with interceptors
│   ├── App.jsx             # Router definition & initial auth check
│   ├── index.css           # Global CSS styling
│   └── main.jsx            # Entry point & GoogleOAuthProvider setup
├── .env.example            # Environment variable template
├── .gitignore              # Ignored files (dist, node_modules, .env)
├── package.json            # Dependencies and scripts
└── vite.config.js          # Vite configuration
```

---

## ⚙️ Environment Configuration

Create a `.env` file in the root directory by copying `.env.example`:

```bash
cp .env.example .env
```

Configure the following variables in `.env`:

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `VITE_GOOGLE_CLIENT_ID` | **Required.** Google OAuth Web Client ID from Google Cloud Console | `xxxx-xxxx.apps.googleusercontent.com` |
| `VITE_API_BASE_URL` | *Optional.* Base URL of the Spring Boot backend API | Defaults to `http://${window.location.hostname}:8080` |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)
- Running [Backend API](https://github.com/your-username/finance-app-backend) instance

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Make sure `.env` is populated with your Google Client ID (see [Environment Configuration](#️-environment-configuration)).

### 3. Start Development Server
```bash
npm run dev
```
The app will be available at `http://localhost:5173` (or network IP if host broadcasting is enabled).

### 4. Build for Production
```bash
npm run build
```
Generates production-ready static assets in the `dist/` directory.

### 5. Preview Production Build
```bash
npm run preview
```

---
