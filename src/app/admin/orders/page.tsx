'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

interface Order {
  id: number;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  paymentProofUrl: string | null;
  paymentNote: string | null;
  paidAt: string | null;
  createdAt: string;
  user: { id: number; name: string; email: string };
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

const statusLabels: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'รอดำเนินการ', color: 'bg-yellow-100 text-yellow-700' },
  PREPARING: { label: 'กำลังเตรียม', color: 'bg-blue-100 text-blue-700' },
  COMPLETED: { label: 'เสร็จสิ้น', color: 'bg-green-100 text-green-700' },
  CANCELLED: { label: 'ยกเลิก', color: 'bg-red-100 text-red-700' },
};

const paymentStatusLabels: Record<string, { label: string; color: string }> = {
  UNPAID: { label: 'ยังไม่ชำระ', color: 'bg-gray-100 text-gray-600' },
  PENDING_VERIFICATION: { label: 'รอตรวจสอบ', color: 'bg-amber-100 text-amber-700' },
  PAID: { label: 'ชำระแล้ว', color: 'bg-green-100 text-green-700' },
  FAILED: { label: 'ไม่สำเร็จ', color: 'bg-red-100 text-red-700' },
  CANCELLED: { label: 'ยกเลิก', color: 'bg-gray-100 text-gray-500' },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [paymentNote, setPaymentNote] = useState('');

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    const res = await fetch('/api/orders');
    setOrders(await res.json());
  };

  const updateOrder = async (orderId: number, data: any) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast.success('อัปเดตสำเร็จ');
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        const updated = await res.json();
        setSelectedOrder(updated);
      }
    }
  };

  const parseSnapshot = (json: string | null) => {
    if (!json) return [];
    try { return JSON.parse(json); } catch { return []; }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">จัดการออเดอร์</h1>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-3 text-left text-sm text-gray-500">#</th>
                <th className="px-3 py-3 text-left text-sm text-gray-500">ลูกค้า</th>
                <th className="px-3 py-3 text-left text-sm text-gray-500">ยอดรวม</th>
                <th className="px-3 py-3 text-left text-sm text-gray-500">สถานะออเดอร์</th>
                <th className="px-3 py-3 text-left text-sm text-gray-500">ชำระเงิน</th>
                <th className="px-3 py-3 text-left text-sm text-gray-500">การชำระ</th>
                <th className="px-3 py-3 text-left text-sm text-gray-500">วันที่</th>
                <th className="px-3 py-3 text-left text-sm text-gray-500">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-3 py-3 font-medium">#{order.id}</td>
                  <td className="px-3 py-3">
                    <div className="text-sm">{order.user.name}</div>
                    <div className="text-xs text-gray-400">{order.user.email}</div>
                  </td>
                  <td className="px-3 py-3 font-medium text-primary-600">฿{order.totalAmount.toFixed(2)}</td>
                  <td className="px-3 py-3">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrder(order.id, { status: e.target.value })}
                      className={`text-xs px-2 py-1 rounded-full font-medium border-0 ${statusLabels[order.status]?.color}`}
                    >
                      <option value="PENDING">รอดำเนินการ</option>
                      <option value="PREPARING">กำลังเตรียม</option>
                      <option value="COMPLETED">เสร็จสิ้น</option>
                      <option value="CANCELLED">ยกเลิก</option>
                    </select>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-xs">
                      {order.paymentMethod === 'CASH' ? '💵 เงินสด' : '🏦 โอน'}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      value={order.paymentStatus}
                      onChange={(e) => updateOrder(order.id, { paymentStatus: e.target.value })}
                      className={`text-xs px-2 py-1 rounded-full font-medium border-0 ${paymentStatusLabels[order.paymentStatus]?.color}`}
                    >
                      <option value="UNPAID">ยังไม่ชำระ</option>
                      <option value="PENDING_VERIFICATION">รอตรวจสอบ</option>
                      <option value="PAID">ชำระแล้ว</option>
                      <option value="FAILED">ไม่สำเร็จ</option>
                      <option value="CANCELLED">ยกเลิก</option>
                    </select>
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleString('th-TH')}
                  </td>
                  <td className="px-3 py-3">
                    <button
                      onClick={() => { setSelectedOrder(order); setPaymentNote(order.paymentNote || ''); }}
                      className="text-sm text-primary-500 hover:text-primary-700"
                    >
                      ดูรายละเอียด
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">ออเดอร์ #{selectedOrder.id}</h2>

            {/* Customer Info */}
            <div className="mb-4 text-sm text-gray-500">
              <p>ลูกค้า: {selectedOrder.user.name} ({selectedOrder.user.email})</p>
              <p>วันที่: {new Date(selectedOrder.createdAt).toLocaleString('th-TH')}</p>
            </div>

            {/* Payment Info */}
            <div className="bg-gray-50 rounded-xl p-3 mb-4">
              <h3 className="font-medium text-sm mb-2">💳 ข้อมูลการชำระเงิน</h3>
              <div className="text-sm space-y-1">
                <p>วิธี: {selectedOrder.paymentMethod === 'CASH' ? '💵 เงินสด' : '🏦 โอนเงิน'}</p>
                <p>สถานะ: <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${paymentStatusLabels[selectedOrder.paymentStatus]?.color}`}>
                  {paymentStatusLabels[selectedOrder.paymentStatus]?.label}
                </span></p>
                {selectedOrder.paidAt && (
                  <p>ชำระเมื่อ: {new Date(selectedOrder.paidAt).toLocaleString('th-TH')}</p>
                )}
              </div>

              {/* Proof Image/URL */}
              {selectedOrder.paymentProofUrl && (
                <div className="mt-3">
                  <p className="text-xs text-gray-500 mb-1">หลักฐานการโอน:</p>
                  <a href={selectedOrder.paymentProofUrl} target="_blank" rel="noopener noreferrer">
                    <img
                      src={selectedOrder.paymentProofUrl}
                      alt="หลักฐานการโอน"
                      className="w-full max-w-xs rounded-lg border cursor-pointer hover:opacity-80"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  </a>
                  <a href={selectedOrder.paymentProofUrl} target="_blank" rel="noopener noreferrer"
                    className="text-xs text-blue-500 hover:underline mt-1 block">
                    🔗 เปิดลิงก์เต็ม
                  </a>
                </div>
              )}

              {/* Payment Note */}
              <div className="mt-3">
                <label className="text-xs text-gray-500 mb-1 block">หมายเหตุการชำระ:</label>
                <textarea
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="เพิ่มหมายเหตุ..."
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                  rows={2}
                />
                <button
                  onClick={() => updateOrder(selectedOrder.id, { paymentNote })}
                  className="mt-1 text-xs bg-primary-500 text-white px-3 py-1 rounded-lg hover:bg-primary-600"
                >
                  บันทึกหมายเหตุ
                </button>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-3">
              {selectedOrder.items.map((item) => {
                const options = parseSnapshot(item.optionsSnapshot);
                const toppings = parseSnapshot(item.toppingsSnapshot);
                return (
                  <div key={item.id} className="border rounded-xl p-3">
                    <div className="flex justify-between">
                      <span className="font-medium">{item.product.name} x{item.quantity}</span>
                      <span className="text-primary-600 font-medium">฿{item.subtotal.toFixed(2)}</span>
                    </div>
                    {options.length > 0 && (
                      <div className="text-sm text-gray-500 mt-1">
                        {options.map((o: any, i: number) => (
                          <span key={i} className="mr-2">
                            {o.group}: {o.label}
                            {o.priceAdd > 0 && ` (+฿${o.priceAdd})`}
                          </span>
                        ))}
                      </div>
                    )}
                    {toppings.length > 0 && (
                      <div className="text-sm text-gray-500 mt-1">
                        ท็อปปิ้ง: {toppings.map((t: any) => `${t.name} (+฿${t.price})`).join(', ')}
                      </div>
                    )}
                    <div className="text-xs text-gray-400 mt-1">
                      ราคาต่อชิ้น: ฿{item.unitPrice.toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t mt-4 pt-4 flex justify-between items-center">
              <span className="text-lg font-bold">ยอดรวม: ฿{selectedOrder.totalAmount.toFixed(2)}</span>
              <button onClick={() => setSelectedOrder(null)} className="border px-4 py-2 rounded-xl hover:bg-gray-50">
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
