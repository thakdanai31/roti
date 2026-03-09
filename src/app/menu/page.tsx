'use client';

import { Suspense } from 'react';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { HiShoppingCart } from 'react-icons/hi';

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  isAvailable: boolean;
  category: { id: number; name: string; type: string };
}

const categoryTypes = [
  { value: '', label: 'ทั้งหมด', icon: '🍽️' },
  { value: 'DRINK', label: 'เมนูน้ำ', icon: '🥤' },
  { value: 'ROTI', label: 'เมนูโรตี', icon: '🫓' },
];

function MenuContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedType, setSelectedType] = useState(searchParams.get('type') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchProducts(); }, [selectedType]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = selectedType ? `?type=${selectedType}` : '';
      const res = await fetch(`/api/products${params}`);
      setProducts(await res.json());
    } catch { toast.error('เกิดข้อผิดพลาดในการโหลดเมนู'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-10 animate-fade-in">
        <h1 className="text-4xl font-bold text-gray-800 mb-3">เมนูของเรา</h1>
        <p className="text-gray-500 text-lg">เลือกเมนูโปรดของคุณ พร้อมท็อปปิ้งและตัวเลือกมากมาย</p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {categoryTypes.map((type) => (
          <button
            key={type.value}
            onClick={() => setSelectedType(type.value)}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 ${
              selectedType === type.value
                ? 'bg-primary-500 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-primary-50 shadow-sm'
            }`}
          >
            <span>{type.icon}</span>
            {type.label}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="text-center py-20">
          <div className="inline-block w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-500">กำลังโหลด...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <span className="text-6xl block mb-4">🫓</span>
          <p className="text-gray-500 text-lg">ไม่พบเมนูในหมวดหมู่นี้</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className={`bg-white rounded-2xl shadow-md hover:shadow-xl transition-all overflow-hidden group animate-slide-up ${
                !product.isAvailable ? 'opacity-70' : ''
              }`}
            >
              <Link href={`/menu/${product.id}`}>
                <div className="aspect-video bg-gray-100 overflow-hidden relative">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl bg-primary-50">
                      {product.category.type === 'DRINK' ? '🥤' : '🫓'}
                    </div>
                  )}
                  {!product.isAvailable && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="bg-red-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                        หมดชั่วคราว
                      </span>
                    </div>
                  )}
                </div>
              </Link>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    product.category.type === 'DRINK' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {product.category.name}
                  </span>
                  {!product.isAvailable && (
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                      ปิดการขาย
                    </span>
                  )}
                </div>
                <Link href={`/menu/${product.id}`}>
                  <h3 className="font-semibold text-gray-800 mb-1 hover:text-primary-600 transition-colors">
                    {product.name}
                  </h3>
                </Link>
                <p className="text-sm text-gray-500 mb-3 line-clamp-2">{product.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-primary-600">฿{product.price.toFixed(2)}</span>
                  <Link
                    href={`/menu/${product.id}`}
                    className={`bg-primary-500 hover:bg-primary-600 text-white p-2.5 rounded-xl transition-colors shadow-sm ${
                      !product.isAvailable ? 'opacity-40 pointer-events-none' : ''
                    }`}
                  >
                    <HiShoppingCart className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
        </div>
      }
    >
      <MenuContent />
    </Suspense>
  );
}
