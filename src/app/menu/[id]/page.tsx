'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { HiShoppingCart, HiArrowLeft } from 'react-icons/hi';
import Link from 'next/link';

interface OptionGroup {
  id: number;
  name: string;
  required: boolean;
  values: { id: number; label: string; priceAdd: number }[];
}

interface Topping {
  id: number;
  name: string;
  price: number;
}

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
  optionGroups: OptionGroup[];
  allowedToppings: { topping: Topping }[];
}

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({});
  const [selectedToppings, setSelectedToppings] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [params.id]);

  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/products/${params.id}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProduct(data);

      // Pre-select first option for each required group
      const defaults: Record<number, number> = {};
      data.optionGroups?.forEach((g: OptionGroup) => {
        if (g.required && g.values.length > 0) {
          defaults[g.id] = g.values[0].id;
        }
      });
      setSelectedOptions(defaults);
    } catch {
      toast.error('ไม่พบสินค้า');
    } finally {
      setLoading(false);
    }
  };

  const isDrink = product?.category.type === 'DRINK';

  // Calculate price
  const optionsPrice = Object.values(selectedOptions).reduce((sum, valueId) => {
    if (!product) return sum;
    for (const g of product.optionGroups) {
      const v = g.values.find((v) => v.id === valueId);
      if (v) return sum + v.priceAdd;
    }
    return sum;
  }, 0);

  const toppingsPrice = selectedToppings.reduce((sum, tid) => {
    const t = product?.allowedToppings.find((at) => at.topping.id === tid);
    return sum + (t?.topping.price || 0);
  }, 0);

  const unitPrice = (product?.price || 0) + optionsPrice + toppingsPrice;
  const totalPrice = unitPrice * quantity;

  const toggleTopping = (tid: number) => {
    setSelectedToppings((prev) => {
      if (prev.includes(tid)) return prev.filter((x) => x !== tid);
      if (prev.length >= 3) {
        toast.error('เลือกท็อปปิ้งได้ไม่เกิน 3 รายการต่อ 1 เมนู');
        return prev;
      }
      return [...prev, tid];
    });
  };

  const addToCart = async () => {
    if (!session) {
      toast.error('กรุณาเข้าสู่ระบบก่อนสั่งอาหาร');
      return;
    }

    if (!product) return;

    // Validate required options
    if (isDrink) {
      for (const g of product.optionGroups) {
        if (g.required && !selectedOptions[g.id]) {
          toast.error(`กรุณาเลือก${g.name}`);
          return;
        }
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          quantity,
          options: Object.values(selectedOptions),
          toppings: selectedToppings,
        }),
      });

      if (res.ok) {
        toast.success('เพิ่มลงตะกร้าแล้ว! 🛒');
        router.push('/cart');
      } else {
        const data = await res.json();
        toast.error(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 text-lg">ไม่พบสินค้า</p>
        <Link href="/menu" className="text-primary-500 mt-4 inline-block">กลับไปหน้าเมนู</Link>
      </div>
    );
  }

  const availableToppings = product.allowedToppings.map((at) => at.topping);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/menu" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-6">
        <HiArrowLeft /> กลับไปหน้าเมนู
      </Link>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">
          {/* Image */}
          <div className="aspect-square bg-gray-100 relative">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl bg-primary-50">
                {isDrink ? '🥤' : '🫓'}
              </div>
            )}
            {!product.isAvailable && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span className="bg-red-500 text-white px-6 py-2 rounded-full text-lg font-medium">
                  ปิดการขายชั่วคราว
                </span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col">
            <div className="flex-1">
              <span className={`text-xs px-2 py-1 rounded-full ${
                isDrink ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
              }`}>
                {product.category.name}
              </span>

              <h1 className="text-3xl font-bold text-gray-800 mt-3">{product.name}</h1>
              <p className="text-gray-500 mt-2">{product.description}</p>

              <div className="mt-4">
                <span className="text-sm text-gray-400">ราคาเริ่มต้น</span>
                <span className="text-2xl font-bold text-primary-600 ml-2">฿{product.price.toFixed(2)}</span>
              </div>

              {/* Options (DRINK only) */}
              {isDrink && product.optionGroups.length > 0 && (
                <div className="mt-6 space-y-4">
                  <h3 className="font-medium text-gray-700">ตัวเลือก</h3>
                  {product.optionGroups.map((g) => (
                    <div key={g.id}>
                      <label className="text-sm text-gray-600 mb-2 block">
                        {g.name} {g.required && <span className="text-red-500">*</span>}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {g.values.map((v) => (
                          <button
                            key={v.id}
                            onClick={() => setSelectedOptions({ ...selectedOptions, [g.id]: v.id })}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                              selectedOptions[g.id] === v.id
                                ? 'bg-primary-500 text-white shadow-md'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {v.label}
                            {v.priceAdd > 0 && (
                              <span className="ml-1 opacity-80">+฿{v.priceAdd}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Toppings */}
              {availableToppings.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-medium text-gray-700 mb-1">
                    ท็อปปิ้ง <span className="text-sm text-gray-400 font-normal">(เลือกได้ไม่เกิน 3 อย่าง)</span>
                  </h3>
                  <div className="space-y-2 mt-2">
                    {availableToppings.map((t) => (
                      <label
                        key={t.id}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                          selectedToppings.includes(t.id)
                            ? 'bg-primary-50 border-2 border-primary-400'
                            : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedToppings.includes(t.id)}
                          onChange={() => toggleTopping(t.id)}
                          className="w-4 h-4 accent-primary-500"
                        />
                        <span className="flex-1 text-sm">{t.name}</span>
                        <span className="text-sm text-primary-600 font-medium">+฿{t.price}</span>
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    เลือกแล้ว {selectedToppings.length}/3
                  </p>
                </div>
              )}
            </div>

            {/* Bottom: Qty + Price + Button */}
            <div className="mt-6 border-t pt-4">
              {/* Quantity */}
              <div className="flex items-center gap-4 mb-4">
                <span className="text-sm text-gray-600">จำนวน</span>
                <div className="flex items-center border rounded-xl">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 text-lg hover:bg-gray-100"
                  >-</button>
                  <span className="px-4 py-1 font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-1 text-lg hover:bg-gray-100"
                  >+</button>
                </div>
              </div>

              {/* Price Summary */}
              <div className="bg-gray-50 rounded-xl p-3 mb-4 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>ราคาสินค้า</span>
                  <span>฿{product.price.toFixed(2)}</span>
                </div>
                {optionsPrice > 0 && (
                  <div className="flex justify-between text-gray-500">
                    <span>ตัวเลือกเพิ่มเติม</span>
                    <span>+฿{optionsPrice.toFixed(2)}</span>
                  </div>
                )}
                {toppingsPrice > 0 && (
                  <div className="flex justify-between text-gray-500">
                    <span>ท็อปปิ้ง ({selectedToppings.length} รายการ)</span>
                    <span>+฿{toppingsPrice.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg text-primary-600 border-t pt-1">
                  <span>รวม ({quantity} ชิ้น)</span>
                  <span>฿{totalPrice.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={addToCart}
                disabled={!product.isAvailable || submitting}
                className="w-full bg-primary-500 hover:bg-primary-600 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <HiShoppingCart className="w-5 h-5" />
                {!product.isAvailable
                  ? 'สินค้านี้ปิดการขายชั่วคราว'
                  : submitting
                    ? 'กำลังเพิ่ม...'
                    : 'เพิ่มลงตะกร้า'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
