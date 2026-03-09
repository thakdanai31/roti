'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { HiTrash, HiShoppingCart } from 'react-icons/hi';
import Link from 'next/link';

interface CartItemOption {
  optionValue: {
    label: string;
    priceAdd: number;
    group: { name: string };
  };
}

interface CartItemTopping {
  topping: { name: string; price: number };
}

interface CartItem {
  id: number;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  note: string | null;
  product: {
    id: number;
    name: string;
    price: number;
    imageUrl: string;
    isAvailable: boolean;
    category: { type: string };
  };
  options: CartItemOption[];
  toppings: CartItemTopping[];
}

export default function CartPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
  const [proofUrl, setProofUrl] = useState('');

  useEffect(() => { fetchCart(); }, []);

  const fetchCart = async () => {
    try {
      const res = await fetch('/api/cart');
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch {
      toast.error('เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (itemId: number) => {
    const res = await fetch(`/api/cart/${itemId}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('ลบรายการแล้ว');
      fetchCart();
    }
  };

  const updateQuantity = async (itemId: number, quantity: number) => {
    if (quantity < 1) return;
    const res = await fetch(`/api/cart/${itemId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity }),
    });
    if (res.ok) fetchCart();
  };

  const clearCart = async () => {
    if (!confirm('ต้องการล้างตะกร้า?')) return;
    const res = await fetch('/api/cart', { method: 'DELETE' });
    if (res.ok) {
      toast.success('ล้างตะกร้าแล้ว');
      fetchCart();
    }
  };

  const checkout = async () => {
    if (paymentMethod === 'TRANSFER' && !proofUrl.trim()) {
      toast.error('กรุณากรอก URL หลักฐานการโอนเงิน');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentMethod,
          paymentProofUrl: paymentMethod === 'TRANSFER' ? proofUrl.trim() : null,
        }),
      });

      if (res.ok) {
        toast.success('สร้างออเดอร์สำเร็จ! 🎉');
        router.push('/orders');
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

  if (!session) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <HiShoppingCart className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500 text-lg mb-4">กรุณาเข้าสู่ระบบเพื่อดูตะกร้า</p>
        <Link href="/login" className="text-primary-500 hover:text-primary-600 font-medium">เข้าสู่ระบบ</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">🛒 ตะกร้าของคุณ</h1>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <HiShoppingCart className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg mb-4">ตะกร้าว่างเปล่า</p>
          <Link href="/menu" className="text-primary-500 hover:text-primary-600 font-medium">ดูเมนู</Link>
        </div>
      ) : (
        <>
          {/* Cart Items */}
          <div className="space-y-4 mb-6">
            {items.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl shadow-sm p-4 flex gap-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                  {item.product.imageUrl ? (
                    <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">
                      {item.product.category.type === 'DRINK' ? '🥤' : '🫓'}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-800">{item.product.name}</h3>
                      {!item.product.isAvailable && (
                        <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">ปิดการขาย</span>
                      )}
                    </div>
                    <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-600">
                      <HiTrash className="w-5 h-5" />
                    </button>
                  </div>

                  {item.options.length > 0 && (
                    <div className="text-sm text-gray-500 mt-1">
                      {item.options.map((o, i) => (
                        <span key={i} className="mr-2">
                          {o.optionValue.group.name}: {o.optionValue.label}
                          {o.optionValue.priceAdd > 0 && ` (+฿${o.optionValue.priceAdd})`}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.toppings.length > 0 && (
                    <div className="text-sm text-gray-500 mt-1">
                      ท็อปปิ้ง: {item.toppings.map((t) => `${t.topping.name} (+฿${t.topping.price})`).join(', ')}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center border rounded-lg">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-2 py-0.5 text-gray-500 hover:bg-gray-100">-</button>
                      <span className="px-3 py-0.5 font-medium text-sm">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-2 py-0.5 text-gray-500 hover:bg-gray-100">+</button>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-400">฿{item.unitPrice.toFixed(2)} x {item.quantity}</div>
                      <div className="font-bold text-primary-600">฿{item.subtotal.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Payment Method Selection */}
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">💳 วิธีชำระเงิน</h2>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={() => setPaymentMethod('CASH')}
                className={`p-4 rounded-xl border-2 text-center transition-all ${
                  paymentMethod === 'CASH'
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="text-3xl block mb-2">💵</span>
                <span className="font-medium">เงินสด</span>
                <p className="text-xs text-gray-400 mt-1">ชำระที่หน้าร้าน</p>
              </button>
              <button
                onClick={() => setPaymentMethod('TRANSFER')}
                className={`p-4 rounded-xl border-2 text-center transition-all ${
                  paymentMethod === 'TRANSFER'
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="text-3xl block mb-2">🏦</span>
                <span className="font-medium">โอนเงิน</span>
                <p className="text-xs text-gray-400 mt-1">โอนผ่านธนาคาร</p>
              </button>
            </div>

            {paymentMethod === 'CASH' && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-700">
                <p className="font-medium mb-1">💵 ชำระเงินสดที่หน้าร้าน</p>
                <p>กรุณาเตรียมเงินสดให้พร้อม ชำระเงินตอนรับสินค้าหรือที่หน้าร้าน</p>
              </div>
            )}

            {paymentMethod === 'TRANSFER' && (
              <div className="space-y-4">
                {/* Bank Account Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="font-medium text-blue-800 mb-2">🏦 ข้อมูลบัญชีร้าน</p>
                  <div className="text-sm text-blue-700 space-y-1">
                    <p>ธนาคาร: <strong>กสิกรไทย (KBank)</strong></p>
                    <p>ชื่อบัญชี: <strong>ร้านอาอีฉะ โรตี</strong></p>
                    <p>เลขบัญชี: <strong>xxx-x-xxxxx-x</strong></p>
                  </div>
                </div>

                {/* Proof URL Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    หลักฐานการโอนเงิน (URL สลิป) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="url"
                    value={proofUrl}
                    onChange={(e) => setProofUrl(e.target.value)}
                    placeholder="https://example.com/slip.jpg"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                  />
                  <p className="text-xs text-gray-400 mt-1">กรุณาแนบลิงก์รูปสลิปการโอนเงิน</p>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-bold">ยอดรวม</span>
              <span className="text-2xl font-bold text-primary-600">฿{total.toFixed(2)}</span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={checkout}
                disabled={submitting}
                className="flex-1 bg-primary-500 hover:bg-primary-600 text-white py-3 rounded-xl font-medium transition-colors disabled:opacity-50"
              >
                {submitting
                  ? 'กำลังสร้างออเดอร์...'
                  : paymentMethod === 'TRANSFER'
                    ? '🏦 ยืนยันและส่งหลักฐานการโอน'
                    : '💵 ยืนยันคำสั่งซื้อ (เงินสด)'}
              </button>
              <button onClick={clearCart} className="border px-4 py-3 rounded-xl hover:bg-gray-50 text-gray-500">
                ล้างตะกร้า
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
