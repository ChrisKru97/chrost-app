'use client';

import { useAuth } from '../contexts/AuthContext';
import Link from 'next/link';

export default function AuthStatus() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="text-gray-600">Loading authentication status...</div>;
  }

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      {user ? (
        <div>
          <h2 className="text-xl font-semibold mb-2">Authenticated</h2>
          <p className="mb-2">
            You are signed in as <span className="font-medium">{user.email}</span>
          </p>
          <Link
            href="/auth"
            className="text-blue-500 hover:text-blue-700 underline"
          >
            Manage your account
          </Link>
        </div>
      ) : (
        <div>
          <h2 className="text-xl font-semibold mb-2">Not Authenticated</h2>
          <p className="mb-2">
            You are not currently signed in.
          </p>
          <Link
            href="/auth"
            className="text-blue-500 hover:text-blue-700 underline"
          >
            Sign in or create an account
          </Link>
        </div>
      )}
    </div>
  );
}
