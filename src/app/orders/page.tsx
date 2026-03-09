'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

interface Order {
  id: number;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  paymentProofUrl: string | null;
  paidAt: string | null;
  createdAt: string;
  items: OrderItem[];
}

interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  unitPrice: number;
  subtotal: number;
  optionsSnapshot: string | null;
  toppingsSnapshot: string | null;
  product: { name: string };
}

const statusLabels: Record<string, { label: string; color: string; icon: string }> = {
  PENDING: { label: 'รอดำเนินการ', color: 'bg-yellow-100 text-yellow-700', icon: '⏳' },
  PREPARING: { label: 'กำลังเตรียม', color: 'bg-blue-100 text-blue-700', icon: '👨‍🍳' },
  COMPLETED: { label: 'เสร็จสิ้น', color: 'bg-green-100 text-green-700', icon: '✅' },
  CANCELLED: { label: 'ยกเลิก', color: 'bg-red-100 text-red-700', icon: '❌' },
};

const paymentStatusLabels: Record<string, { label: string; color: string }> = {
  UNPAID: { label: 'ยังไม่ชำระ', color: 'bg-gray-100 text-gray-600' },
  PENDING_VERIFICATION: { label: 'รอตรวจสอบ', color: 'bg-amber-100 text-amber-700' },
  PAID: { label: 'ชำระแล้ว', color: 'bg-green-100 text-green-700' },
  FAILED: { label: 'ไม่สำเร็จ', color: 'bg-red-100 text-red-700' },
  CANCELLED: { label: 'ยกเลิก', color: 'bg-gray-100 text-gray-500' },
};

const paymentMethodLabels: Record<string, { label: string; icon: string }> = {
  CASH: { label: 'เงินสด', icon: '💵' },
  TRANSFER: { label: 'โอนเงิน', icon: '🏦' },
};

export default function OrdersPage() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      setOrders(await res.json());
    } catch {} finally {
      setLoading(false);
    }
  };

  const parseSnapshot = (json: string | null) => {
    if (!json) return [];
    try { return JSON.parse(json); } catch { return []; }
  };

  if (!session) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 text-lg mb-4">กรุณาเข้าสู่ระบบ</p>
        <Link href="/login" className="text-primary-500">เข้าสู่ระบบ</Link>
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
      <h1 className="text-3xl font-bold text-gray-800 mb-6">📋 ประวัติคำสั่งซื้อ</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <span className="text-6xl block mb-4">📋</span>
          <p className="text-gray-500 text-lg mb-4">ยังไม่มีคำสั่งซื้อ</p>
          <Link href="/menu" className="text-primary-500">ดูเมนู</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const s = statusLabels[order.status];
            const ps = paymentStatusLabels[order.paymentStatus];
            const pm = paymentMethodLabels[order.paymentMethod];
            const isExpanded = expandedId === order.id;
            return (
              <div key={order.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{s?.icon}</span>
                    <div className="text-left">
                      <div className="font-medium">ออเดอร์ #{order.id}</div>
                      <div className="text-sm text-gray-400">
                        {new Date(order.createdAt).toLocaleString('th-TH')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap justify-end">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s?.color}`}>
                      {s?.label}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ps?.color}`}>
                      {ps?.label}
                    </span>
                    <span className="font-bold text-primary-600">฿{order.totalAmount.toFixed(2)}</span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t px-4 pb-4">
                    {/* Payment Info */}
                    <div className="bg-gray-50 rounded-xl p-3 mt-3 mb-3">
                      <div className="flex flex-wrap gap-3 text-sm">
                        <span>
                          {pm?.icon} วิธีชำระ: <strong>{pm?.label}</strong>
                        </span>
                        <span>
                          สถานะ: <strong className={paymentStatusLabels[order.paymentStatus]?.color?.replace('bg-', 'text-').split(' ')[1]}>
                            {ps?.label}
                          </strong>
                        </span>
                        {order.paidAt && (
                          <span>ชำระเมื่อ: {new Date(order.paidAt).toLocaleString('th-TH')}</span>
                        )}
                      </div>
                      {order.paymentProofUrl && (
                        <div className="mt-2">
                          <a href={order.paymentProofUrl} target="_blank" rel="noopener noreferrer"
                            className="text-sm text-blue-500 hover:text-blue-700 underline">
                            📎 ดูหลักฐานการโอน
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Items */}
                    <div className="space-y-3">
                      {order.items.map((item) => {
                        const options = parseSnapshot(item.optionsSnapshot);
                        const toppings = parseSnapshot(item.toppingsSnapshot);
                        return (
                          <div key={item.id} className="flex justify-between items-start bg-gray-50 rounded-xl p-3">
                            <div>
                              <div className="font-medium text-sm">{item.product.name} x{item.quantity}</div>
                              {options.length > 0 && (
                                <div className="text-xs text-gray-500 mt-0.5">
                                  {options.map((o: any, i: number) => (
                                    <span key={i} className="mr-2">{o.group}: {o.label}{o.priceAdd > 0 ? ` (+฿${o.priceAdd})` : ''}</span>
                                  ))}
                                </div>
                              )}
                              {toppings.length > 0 && (
                                <div className="text-xs text-gray-500 mt-0.5">
                                  ท็อปปิ้ง: {toppings.map((t: any) => `${t.name} (+฿${t.price})`).join(', ')}
                                </div>
                              )}
                            </div>
                            <div className="text-right flex-shrink-0 ml-4">
                              <div className="text-xs text-gray-400">฿{item.unitPrice.toFixed(2)} x {item.quantity}</div>
                              <div className="font-medium text-primary-600">฿{item.subtotal.toFixed(2)}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
