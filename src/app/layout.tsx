'use client';

import './globals.css';
import { Inter } from 'next/font/google';
import { AuthProvider } from '../contexts/AuthContext';
import Head from 'next/head';
import LogoutButton from '@/components/LogoutButton';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <Head>
        <title>Chrost App</title>
        <meta name="description" content="A modern application for managing and displaying Chrost data and images" />
      </Head>
      <body className={inter.className}>
        <AuthProvider>
          <header className="bg-primary text-white shadow-md">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
              <h1 className="text-2xl font-bold">Chrost App</h1>
              <nav>
                <ul className="flex space-x-4">
                  <li>
                    <a href="/" className="hover:underline">Zprávy</a>
                  </li>
                  <li>
                    <a href="/images" className="hover:underline">Fotky</a>
                  </li>
                  <li>
                    <a href="/manage-magazine" className="hover:underline">Správa chrostu</a>
                  </li>
                  <li>
                    <LogoutButton />
                  </li>
                </ul>
              </nav>
            </div>
          </header>
          <main className="container mx-auto px-4 py-8">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
