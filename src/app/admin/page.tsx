'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  HiCurrencyDollar, HiClipboardList, HiCheckCircle, HiClock,
  HiExclamationCircle, HiCube, HiUsers, HiTrendingUp,
} from 'react-icons/hi';

interface DashboardData {
  totalOrders: number;
  paidOrders: number;
  unpaidOrders: number;
  pendingVerificationOrders: number;
  failedOrders: number;
  totalRevenue: number;
  cashRevenue: number;
  transferRevenue: number;
  todayRevenue: number;
  monthlyRevenue: number;
  totalProducts: number;
  totalUsers: number;
  topProducts: { id: number; name: string; categoryType: string; totalQty: number; totalRevenue: number }[];
  topDrinks: { id: number; name: string; totalQty: number; totalRevenue: number }[];
  topRotis: { id: number; name: string; totalQty: number; totalRevenue: number }[];
  recentOrders: any[];
}

const orderStatusConfig: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'รอดำเนินการ', color: 'bg-yellow-100 text-yellow-700' },
  PREPARING: { label: 'กำลังเตรียม', color: 'bg-blue-100 text-blue-700' },
  COMPLETED: { label: 'เสร็จสิ้น', color: 'bg-green-100 text-green-700' },
  CANCELLED: { label: 'ยกเลิก', color: 'bg-red-100 text-red-700' },
};

const paymentStatusConfig: Record<string, { label: string; color: string }> = {
  UNPAID: { label: 'ยังไม่ชำระ', color: 'bg-gray-100 text-gray-600' },
  PENDING_VERIFICATION: { label: 'รอตรวจสอบ', color: 'bg-amber-100 text-amber-700' },
  PAID: { label: 'ชำระแล้ว', color: 'bg-green-100 text-green-700' },
  FAILED: { label: 'ไม่สำเร็จ', color: 'bg-red-100 text-red-700' },
  CANCELLED: { label: 'ยกเลิก', color: 'bg-gray-100 text-gray-500' },
};

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchDashboard(); }, []);

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/admin/dashboard');
      if (res.ok) setData(await res.json());
    } catch {
      toast.error('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!data) return <p className="text-gray-500 text-center py-10">ไม่สามารถโหลดข้อมูลได้</p>;

  const statCards = [
    { label: 'ยอดขายรวม (ชำระแล้ว)', value: `฿${data.totalRevenue.toFixed(2)}`, icon: HiCurrencyDollar, color: 'from-emerald-500 to-emerald-600' },
    { label: 'ออเดอร์ทั้งหมด', value: data.totalOrders, icon: HiClipboardList, color: 'from-blue-500 to-blue-600' },
    { label: 'ชำระแล้ว', value: data.paidOrders, icon: HiCheckCircle, color: 'from-green-500 to-green-600' },
    { label: 'รอตรวจสอบ', value: data.pendingVerificationOrders, icon: HiClock, color: 'from-amber-500 to-amber-600' },
    { label: 'ยังไม่ชำระ', value: data.unpaidOrders, icon: HiExclamationCircle, color: 'from-gray-500 to-gray-600' },
    { label: 'ยอดเงินสด', value: `฿${data.cashRevenue.toFixed(2)}`, icon: HiCurrencyDollar, color: 'from-lime-500 to-lime-600' },
    { label: 'ยอดโอนเงิน', value: `฿${data.transferRevenue.toFixed(2)}`, icon: HiTrendingUp, color: 'from-purple-500 to-purple-600' },
    { label: 'ยอดวันนี้', value: `฿${data.todayRevenue.toFixed(2)}`, icon: HiCurrencyDollar, color: 'from-orange-500 to-orange-600' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">แดชบอร์ด</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`bg-gradient-to-br ${card.color} rounded-2xl p-5 text-white shadow-lg`}
          >
            <div className="flex items-center justify-between mb-3">
              <card.icon className="w-7 h-7 opacity-80" />
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-white/80 text-sm mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Monthly Revenue + Extra Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">📊 สรุปรายเดือน</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">ยอดเดือนนี้</span>
              <span className="font-bold text-primary-600">฿{data.monthlyRevenue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">สินค้าทั้งหมด</span>
              <span className="font-bold">{data.totalProducts}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">ลูกค้าทั้งหมด</span>
              <span className="font-bold">{data.totalUsers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">ชำระไม่สำเร็จ</span>
              <span className="font-bold text-red-500">{data.failedOrders}</span>
            </div>
          </div>
        </div>

        {/* Top Drinks */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">🥤 เมนูน้ำขายดี</h3>
          {data.topDrinks.length === 0 ? (
            <p className="text-gray-400 text-sm">ยังไม่มีข้อมูล</p>
          ) : (
            <div className="space-y-3">
              {data.topDrinks.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{p.name}</div>
                    <div className="text-xs text-gray-400">{p.totalQty} แก้ว · ฿{p.totalRevenue.toFixed(0)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Rotis */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">🫓 เมนูโรตีขายดี</h3>
          {data.topRotis.length === 0 ? (
            <p className="text-gray-400 text-sm">ยังไม่มีข้อมูล</p>
          ) : (
            <div className="space-y-3">
              {data.topRotis.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-orange-100 text-orange-700 rounded-full flex items-center justify-center text-xs font-bold">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{p.name}</div>
                    <div className="text-xs text-gray-400">{p.totalQty} ชิ้น · ฿{p.totalRevenue.toFixed(0)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Products Overall */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">🏆 สินค้าขายดีรวม</h2>
        {data.topProducts.length === 0 ? (
          <p className="text-gray-400 text-center py-4">ยังไม่มีข้อมูล</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b">
                  <th className="pb-2 font-medium">อันดับ</th>
                  <th className="pb-2 font-medium">สินค้า</th>
                  <th className="pb-2 font-medium">หมวดหมู่</th>
                  <th className="pb-2 font-medium text-right">จำนวนชิ้น</th>
                  <th className="pb-2 font-medium text-right">ยอดขาย</th>
                </tr>
              </thead>
              <tbody>
                {data.topProducts.map((p, i) => (
                  <tr key={p.id} className="border-b border-gray-50">
                    <td className="py-2">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                        i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-600' : 'bg-gray-300'
                      }`}>{i + 1}</span>
                    </td>
                    <td className="py-2 font-medium">{p.name}</td>
                    <td className="py-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        p.categoryType === 'DRINK' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                      }`}>{p.categoryType === 'DRINK' ? 'เมนูน้ำ' : 'เมนูโรตี'}</span>
                    </td>
                    <td className="py-2 text-right">{p.totalQty}</td>
                    <td className="py-2 text-right font-medium text-primary-600">฿{p.totalRevenue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">ออเดอร์ล่าสุด</h2>
        {data.recentOrders.length === 0 ? (
          <p className="text-gray-500 text-center py-8">ยังไม่มีออเดอร์</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b border-gray-100">
                  <th className="pb-3 font-medium">#</th>
                  <th className="pb-3 font-medium">ลูกค้า</th>
                  <th className="pb-3 font-medium">จำนวนเงิน</th>
                  <th className="pb-3 font-medium">สถานะ</th>
                  <th className="pb-3 font-medium">ชำระเงิน</th>
                  <th className="pb-3 font-medium">วิธี</th>
                  <th className="pb-3 font-medium">วันที่</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order: any) => {
                  const os = orderStatusConfig[order.status] || orderStatusConfig.PENDING;
                  const ps = paymentStatusConfig[order.paymentStatus] || paymentStatusConfig.UNPAID;
                  return (
                    <tr key={order.id} className="border-b border-gray-50">
                      <td className="py-3 text-gray-800">#{order.id}</td>
                      <td className="py-3 text-gray-600">{order.user?.name || '-'}</td>
                      <td className="py-3 font-medium text-gray-800">฿{order.totalAmount.toFixed(2)}</td>
                      <td className="py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${os.color}`}>
                          {os.label}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ps.color}`}>
                          {ps.label}
                        </span>
                      </td>
                      <td className="py-3 text-sm">
                        {order.paymentMethod === 'CASH' ? '💵' : '🏦'}
                      </td>
                      <td className="py-3 text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString('th-TH')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
