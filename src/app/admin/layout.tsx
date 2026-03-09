'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  HiHome,
  HiTag,
  HiCube,
  HiClipboardList,
  HiUsers,
  HiArrowLeft,
  HiSparkles,
} from 'react-icons/hi';

const sidebarItems = [
  { href: '/admin', label: 'แดชบอร์ด', icon: HiHome },
  { href: '/admin/categories', label: 'หมวดหมู่', icon: HiTag },
  { href: '/admin/products', label: 'สินค้า', icon: HiCube },
  { href: '/admin/toppings', label: 'ท็อปปิ้ง', icon: HiSparkles },
  { href: '/admin/orders', label: 'ออเดอร์', icon: HiClipboardList },
  { href: '/admin/customers', label: 'ลูกค้า', icon: HiUsers },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex-shrink-0 hidden lg:block">
        <div className="p-6">
          <h2 className="text-xl font-bold text-primary-400 mb-1">
            ⚙️ Admin Panel
          </h2>
          <p className="text-gray-400 text-sm">จัดการร้านโรตี</p>
        </div>
        <nav className="px-3 space-y-1">
          {sidebarItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/admin' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 px-3">
          <Link
            href="/"
            className="flex items-center gap-2 px-4 py-3 text-gray-400 hover:text-white transition-colors"
          >
            <HiArrowLeft className="w-5 h-5" />
            กลับหน้าร้าน
          </Link>
        </div>
      </aside>

      {/* Mobile Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-gray-900 z-50 border-t border-gray-800">
        <nav className="flex justify-around py-2">
          {sidebarItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/admin' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center px-3 py-1.5 text-xs ${
                  isActive ? 'text-primary-400' : 'text-gray-400'
                }`}
              >
                <item.icon className="w-5 h-5 mb-0.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 bg-gray-50 pb-20 lg:pb-8">
        {children}
      </main>
    </div>
  );
}
