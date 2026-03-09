'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useState } from 'react';
import { HiMenu, HiX, HiShoppingCart, HiUser } from 'react-icons/hi';

export default function Navbar() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  const isAdmin = session?.user?.role === 'ADMIN';

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-primary-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-3xl">🫓</span>
            <span className="text-xl font-bold text-gradient">อาอีฉ๊ะ โรตี</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              href="/"
              className="text-gray-700 hover:text-primary-600 transition-colors font-medium"
            >
              หน้าแรก
            </Link>
            <Link
              href="/menu"
              className="text-gray-700 hover:text-primary-600 transition-colors font-medium"
            >
              เมนู
            </Link>

            {session ? (
              <>
                <Link
                  href="/cart"
                  className="relative text-gray-700 hover:text-primary-600 transition-colors"
                >
                  <HiShoppingCart className="w-6 h-6" />
                </Link>
                <Link
                  href="/orders"
                  className="text-gray-700 hover:text-primary-600 transition-colors font-medium"
                >
                  ประวัติสั่งซื้อ
                </Link>

                {isAdmin && (
                  <Link
                    href="/admin"
                    className="text-primary-600 hover:text-primary-700 transition-colors font-medium"
                  >
                    แอดมิน
                  </Link>
                )}

                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1 text-sm text-gray-500">
                    <HiUser className="w-4 h-4" />
                    <span>{session.user.name}</span>
                    {isAdmin && (
                      <span className="bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded-full">
                        Admin
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg text-sm transition-colors"
                  >
                    ออกจากระบบ
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/login"
                  className="text-gray-700 hover:text-primary-600 transition-colors font-medium"
                >
                  เข้าสู่ระบบ
                </Link>
                <Link
                  href="/register"
                  className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg transition-colors font-medium shadow-sm"
                >
                  สมัครสมาชิก
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-gray-700"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <HiX className="w-6 h-6" /> : <HiMenu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 animate-fade-in">
          <div className="px-4 py-3 space-y-2">
            <Link
              href="/"
              className="block py-2 text-gray-700 hover:text-primary-600 font-medium"
              onClick={() => setIsOpen(false)}
            >
              หน้าแรก
            </Link>
            <Link
              href="/menu"
              className="block py-2 text-gray-700 hover:text-primary-600 font-medium"
              onClick={() => setIsOpen(false)}
            >
              เมนู
            </Link>

            {session ? (
              <>
                <Link
                  href="/cart"
                  className="block py-2 text-gray-700 hover:text-primary-600 font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  🛒 ตะกร้า
                </Link>
                <Link
                  href="/orders"
                  className="block py-2 text-gray-700 hover:text-primary-600 font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  📋 ประวัติสั่งซื้อ
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="block py-2 text-primary-600 font-medium"
                    onClick={() => setIsOpen(false)}
                  >
                    ⚙️ แอดมิน
                  </Link>
                )}
                <div className="pt-2 border-t border-gray-100">
                  <p className="text-sm text-gray-500 py-1">
                    👤 {session.user.name}{' '}
                    {isAdmin && (
                      <span className="bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded-full">
                        Admin
                      </span>
                    )}
                  </p>
                  <button
                    onClick={() => {
                      signOut({ callbackUrl: '/' });
                      setIsOpen(false);
                    }}
                    className="w-full mt-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-sm transition-colors"
                  >
                    ออกจากระบบ
                  </button>
                </div>
              </>
            ) : (
              <div className="pt-2 border-t border-gray-100 space-y-2">
                <Link
                  href="/login"
                  className="block py-2 text-center text-gray-700 hover:text-primary-600 font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  เข้าสู่ระบบ
                </Link>
                <Link
                  href="/register"
                  className="block py-2 text-center bg-primary-500 text-white rounded-lg font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  สมัครสมาชิก
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
