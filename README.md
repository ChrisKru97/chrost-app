# Chrost App

A modern Next.js application for displaying and managing data from Firestore and Firebase Storage.

## Features

- Display data from Firestore "chrost" collection
- Display images from Firebase Storage "images" folder
- Upload and manage media content
- Email/password authentication with Firebase
- User account management (sign up, sign in, sign out, password reset)
- Modern UI with Tailwind CSS
- Responsive design for all devices
- Standalone deployment to Firebase Hosting

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer)
- [Bun](https://bun.sh/) package manager
- [Firebase](https://firebase.google.com/) project with Firestore, Storage, and Authentication enabled

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd chrost-app
```

### 2. Install dependencies

```bash
bun install
```

### 3. Set up Firebase configuration

1. Create a Firebase project at [firebase.google.com](https://firebase.google.com/)
2. Enable Firestore, Storage, and Authentication services
3. In Authentication, enable the Email/Password sign-in method
4. Create a web app in your Firebase project
5. Copy the Firebase configuration
6. Create a `.env.local` file based on `.env.example` and fill in your Firebase configuration values

```bash
cp .env.example .env.local
# Edit .env.local with your Firebase configuration
```

### 4. Run the development server

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## Project Structure

- `src/app`: Next.js app router pages
  - `src/app/auth`: Authentication pages
- `src/components`: React components
  - `src/components/AuthForm.tsx`: Authentication form component
  - `src/components/AuthStatus.tsx`: Authentication status component
- `src/contexts`: React context providers
  - `src/contexts/AuthContext.tsx`: Authentication context provider
- `src/lib`: Utility functions and Firebase configuration
  - `src/lib/firebase.ts`: Firebase initialization
  - `src/lib/firestore.ts`: Firestore database functions
  - `src/lib/storage.ts`: Firebase Storage functions
  - `src/lib/auth.ts`: Firebase Authentication functions
- `public`: Static assets

## Deployment

### 1. Install Firebase CLI

```bash
npm install -g firebase-tools
```

### 2. Login to Firebase

```bash
firebase login
```

### 3. Initialize Firebase project

```bash
firebase init
```

Select the Firebase project you created earlier and the services you want to use (Hosting, Firestore, Storage).

### 4. Build the application

```bash
bun run build
```

### 5. Deploy to Firebase

```bash
firebase deploy
```

## Firebase Configuration

The application uses the following Firebase services:

- **Firestore**: Stores data in the "chrost" collection
- **Storage**: Stores images in the "images" folder
- **Authentication**: Handles user authentication with email/password

Security rules for these services are defined in:
- `firestore.rules`: Security rules for Firestore
- `storage.rules`: Security rules for Storage

## Authentication

The application includes a complete email/password authentication system using Firebase Authentication:

### Features

- User registration with email and password
- User sign-in with email and password
- Password reset via email
- User sign-out
- Authentication state management with React Context

### Usage

1. **Authentication Components**:
   - `AuthForm`: A complete authentication form component that handles sign-up, sign-in, and password reset
   - `AuthStatus`: A component that displays the current authentication status

2. **Authentication API**:
   - `src/lib/auth.ts` provides the following functions:
     - `signUp(email, password)`: Register a new user
     - `signIn(email, password)`: Sign in an existing user
     - `logOut()`: Sign out the current user
     - `resetPassword(email)`: Send a password reset email
     - `getCurrentUser()`: Get the current user
     - `onAuthChange(callback)`: Subscribe to authentication state changes

3. **Authentication Context**:
   - `useAuth()` hook provides access to the current authentication state:
     ```jsx
     const { user, loading } = useAuth();

     if (loading) return <div>Loading...</div>;

     return user ? <div>Logged in as {user.email}</div> : <div>Not logged in</div>;
     ```

4. **Authentication Pages**:
   - `/auth`: A dedicated page for authentication (sign-up, sign-in, password reset)

## License

MIT
