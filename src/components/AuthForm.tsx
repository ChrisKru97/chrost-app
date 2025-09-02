'use client';

import { useState, FormEvent } from 'react';
import { signUp, signIn, resetPassword, logOut, UserData } from '../lib/auth';

type AuthMode = 'signin' | 'signup' | 'reset';

export default function AuthForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<AuthMode>('signin');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [user, setUser] = useState<UserData | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      if (mode === 'signup') {
        const userData = await signUp(email, password);
        setUser(userData);
        setSuccess('Account created successfully!');
      } else if (mode === 'signin') {
        const userData = await signIn(email, password);
        setUser(userData);
        setSuccess('Signed in successfully!');
      } else if (mode === 'reset') {
        await resetPassword(email);
        setSuccess('Password reset email sent!');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    }
  };

  const handleLogout = async () => {
    try {
      await logOut();
      setUser(null);
      setSuccess('Logged out successfully!');
    } catch (err: any) {
      setError(err.message || 'An error occurred during logout');
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      {user ? (
        <div>
          <h2 className="text-2xl font-bold mb-4">Welcome, {user.email}</h2>
          <p>You are currently signed in.</p>
          <button
            onClick={handleLogout}
            className="mt-4 w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Sign Out
          </button>
        </div>
      ) : (
        <>
          <h2 className="text-2xl font-bold mb-4">
            {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Sign Up' : 'Reset Password'}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                required
              />
            </div>

            {mode !== 'reset' && (
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                />
              </div>
            )}

            {error && (
              <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 p-2 bg-green-100 text-green-700 rounded">
                {success}
              </div>
            )}

            <div className="flex items-center justify-between mb-4">
              <button
                type="submit"
                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              >
                {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Sign Up' : 'Reset Password'}
              </button>
            </div>
          </form>

          <div className="text-center">
            {mode === 'signin' ? (
              <>
                <button
                  onClick={() => setMode('signup')}
                  className="text-blue-500 hover:text-blue-700 text-sm"
                >
                  Need an account? Sign Up
                </button>
                <span className="mx-2">|</span>
                <button
                  onClick={() => setMode('reset')}
                  className="text-blue-500 hover:text-blue-700 text-sm"
                >
                  Forgot Password?
                </button>
              </>
            ) : mode === 'signup' ? (
              <button
                onClick={() => setMode('signin')}
                className="text-blue-500 hover:text-blue-700 text-sm"
              >
                Already have an account? Sign In
              </button>
            ) : (
              <button
                onClick={() => setMode('signin')}
                className="text-blue-500 hover:text-blue-700 text-sm"
              >
                Back to Sign In
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
