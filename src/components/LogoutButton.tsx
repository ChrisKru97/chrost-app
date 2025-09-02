'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { logOut } from '@/lib/auth';

export default function LogoutButton() {
  const { user, loading } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Handle logout
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logOut();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  // If loading or no user is logged in, show nothing
  if (loading || !user) {
    return null;
  }

  // If user is logged in, show logout button
  return (
    <button
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="hover:underline"
    >
      {isLoggingOut ? 'Odhlašování...' : 'Odhlásit se'}
    </button>
  );
}
