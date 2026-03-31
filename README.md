# QPGS - Question Paper Generation System

QPGS is a React + Firebase web application for managing question banks, generating papers, and supporting teacher/admin workflows at institute level.

## Key Features

- Role-based access for staff, HOD, and admin users
- Question upload, management, approval, and search
- Paper generation and teacher submission workflows
- Offline support with operation queue and sync recovery
- Progressive enhancement with install/offline indicators

## Tech Stack

- Frontend: React, React Router, React Scripts (CRA)
- Backend services: Firebase Auth, Firestore, Firebase Storage
- Utilities: jsPDF, XLSX, docx, mammoth, Recharts
- Testing: Jest + Testing Library

## Prerequisites

- Node.js 18+ (recommended)
- npm 9+ (recommended)
- A Firebase project with:
  - Authentication enabled
  - Firestore configured
  - Storage configured

## Environment Setup

1. Copy `.env.example` to `.env`.
2. Fill all required Firebase values:

```bash
REACT_APP_FIREBASE_API_KEY=
REACT_APP_FIREBASE_AUTH_DOMAIN=
REACT_APP_FIREBASE_PROJECT_ID=
REACT_APP_FIREBASE_STORAGE_BUCKET=
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=
REACT_APP_FIREBASE_APP_ID=
REACT_APP_RECAPTCHA_SITE_KEY=
```

For production security hardening, follow `SECURITY_SETUP.md` to configure Firebase App Check and optional error monitoring.

## Local Development

Install dependencies:

```bash
npm install
```

Run the app:

```bash
npm start
```

The app is served at `http://localhost:3000`.

## Testing

Run all tests:

```bash
npm test -- --watch=false
```

Run tests in watch mode:

```bash
npm test
```

## Build for Production

Create an optimized production bundle:

```bash
npm run build
```

Output is generated in the `build/` directory.

## Deployment Checklist

Before deploying, confirm:

- All required environment variables are set in the hosting platform
- Firebase security rules are reviewed and deployed
- Firebase App Check is configured for production
- Tests pass (`npm test -- --watch=false`)
- Production build succeeds (`npm run build`)

If you use Netlify, keep `netlify.toml` aligned with your current build command and publish directory.

## Scripts

- `npm start` - start development server
- `npm test` - run Jest tests in watch mode
- `npm run build` - create production build
- `npm run eject` - eject CRA config (irreversible)

## Project Notes

- Main route and access control logic lives in `src/App.js`
- Auth state and role profile loading is handled in `src/context/AuthContext.jsx`
- Offline queue and sync logic are in `src/utils/offlineQueue.js` and `src/utils/syncManager.js`

## Additional Documentation

- `SECURITY_SETUP.md` - production security setup
- `CODE_REVIEW_REPORT.md` - review findings and readiness notes
- `REVIEW_IMPROVEMENTS.md` - applied review improvements
- `PROJECT_BLACK_BOOK.md` - detailed project documentation
