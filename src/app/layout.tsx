import type { Metadata } from 'next';
import { Prompt } from 'next/font/google';
import './globals.css';
import SessionProvider from '@/components/SessionProvider';
import Navbar from '@/components/Navbar';
import { Toaster } from 'react-hot-toast';

const prompt = Prompt({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-prompt',
});

export const metadata: Metadata = {
  title: 'Roti Shop - ร้านโรตีและเครื่องดื่ม',
  description: 'ร้านโรตีและเครื่องดื่มอร่อย สดใหม่ทุกวัน สั่งออนไลน์ได้ง่ายๆ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={prompt.variable}>
      <body className="font-sans antialiased">
        <SessionProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#363636',
                color: '#fff',
                borderRadius: '10px',
              },
              success: {
                style: {
                  background: '#166534',
                },
              },
              error: {
                style: {
                  background: '#991b1b',
                },
              },
            }}
          />
          <Navbar />
          <main className="min-h-screen">{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
