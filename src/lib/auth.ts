import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { auth } from './firebase';

// Type for user data
export interface UserData {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

// Convert Firebase User to UserData
export function mapUserData(user: User): UserData {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };
}

// Sign up with email and password
export async function signUp(email: string, password: string): Promise<UserData> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    return mapUserData(userCredential.user);
  } catch (error: any) {
    console.error('Error signing up:', error);
    throw error;
  }
}

// Sign in with email and password
export async function signIn(email: string, password: string): Promise<UserData> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return mapUserData(userCredential.user);
  } catch (error: any) {
    console.error('Error signing in:', error);
    throw error;
  }
}

// Sign out
export async function logOut(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error: any) {
    console.error('Error signing out:', error);
    throw error;
  }
}

// Send password reset email
export async function resetPassword(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error: any) {
    console.error('Error resetting password:', error);
    throw error;
  }
}

// Get current user
export function getCurrentUser(): User | null {
  return auth.currentUser;
}

// Subscribe to auth state changes
export function onAuthChange(callback: (user: UserData | null) => void): () => void {
  return onAuthStateChanged(auth, (user) => {
    callback(user ? mapUserData(user) : null);
  });
}
