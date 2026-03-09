'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiSparkles } from 'react-icons/hi';

interface Topping {
  id: number;
  name: string;
  slug: string;
  price: number;
  isAvailable: boolean;
  applicableTo: string;
}

const applicableLabels: Record<string, string> = {
  ALL: 'ทุกเมนู',
  DRINK: 'เมนูน้ำ',
  ROTI: 'เมนูโรตี',
};

export default function AdminToppingsPage() {
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Topping | null>(null);
  const [form, setForm] = useState({
    name: '', slug: '', price: 0, isAvailable: true, applicableTo: 'ALL',
  });

  useEffect(() => { fetchToppings(); }, []);

  const fetchToppings = async () => {
    const res = await fetch('/api/toppings');
    setToppings(await res.json());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editing ? `/api/toppings/${editing.id}` : '/api/toppings';
    const method = editing ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, price: Number(form.price) }),
    });

    if (res.ok) {
      toast.success(editing ? 'แก้ไขท็อปปิ้งสำเร็จ' : 'เพิ่มท็อปปิ้งสำเร็จ');
      setShowModal(false);
      setEditing(null);
      setForm({ name: '', slug: '', price: 0, isAvailable: true, applicableTo: 'ALL' });
      fetchToppings();
    } else {
      const data = await res.json();
      toast.error(data.error || 'เกิดข้อผิดพลาด');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('ต้องการลบท็อปปิ้งนี้?')) return;
    const res = await fetch(`/api/toppings/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('ลบท็อปปิ้งสำเร็จ');
      fetchToppings();
    }
  };

  const openEdit = (topping: Topping) => {
    setEditing(topping);
    setForm({
      name: topping.name,
      slug: topping.slug,
      price: topping.price,
      isAvailable: topping.isAvailable,
      applicableTo: topping.applicableTo,
    });
    setShowModal(true);
  };

  const toggleAvailability = async (topping: Topping) => {
    const res = await fetch(`/api/toppings/${topping.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable: !topping.isAvailable }),
    });
    if (res.ok) {
      toast.success(topping.isAvailable ? 'ปิดการขายท็อปปิ้ง' : 'เปิดการขายท็อปปิ้ง');
      fetchToppings();
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">จัดการท็อปปิ้ง</h1>
        <button
          onClick={() => {
            setEditing(null);
            setForm({ name: '', slug: '', price: 0, isAvailable: true, applicableTo: 'ALL' });
            setShowModal(true);
          }}
          className="bg-primary-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-primary-600"
        >
          <HiPlus /> เพิ่มท็อปปิ้ง
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm text-gray-500">ชื่อ</th>
              <th className="px-6 py-3 text-left text-sm text-gray-500">Slug</th>
              <th className="px-6 py-3 text-left text-sm text-gray-500">ราคา</th>
              <th className="px-6 py-3 text-left text-sm text-gray-500">ใช้กับ</th>
              <th className="px-6 py-3 text-left text-sm text-gray-500">สถานะ</th>
              <th className="px-6 py-3 text-left text-sm text-gray-500">การกระทำ</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {toppings.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium">
                  <HiSparkles className="inline w-4 h-4 text-yellow-500 mr-1" />
                  {t.name}
                </td>
                <td className="px-6 py-4 text-gray-500">{t.slug}</td>
                <td className="px-6 py-4 text-primary-600 font-medium">+฿{t.price.toFixed(2)}</td>
                <td className="px-6 py-4">
                  <span className="text-xs px-2 py-1 rounded-full bg-gray-100">
                    {applicableLabels[t.applicableTo]}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleAvailability(t)}
                    className={`text-xs px-3 py-1 rounded-full font-medium ${
                      t.isAvailable
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-600'
                    }`}
                  >
                    {t.isAvailable ? 'พร้อมขาย' : 'ปิดขาย'}
                  </button>
                </td>
                <td className="px-6 py-4 flex gap-2">
                  <button onClick={() => openEdit(t)} className="text-blue-500 hover:text-blue-700"><HiPencil /></button>
                  <button onClick={() => handleDelete(t.id)} className="text-red-500 hover:text-red-700"><HiTrash /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editing ? 'แก้ไขท็อปปิ้ง' : 'เพิ่มท็อปปิ้ง'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">ชื่อ</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Slug</label>
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">ราคาเพิ่ม (฿)</label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="w-full border rounded-xl px-3 py-2"
                  min={0}
                  step={0.01}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">ใช้กับเมนูประเภท</label>
                <select
                  value={form.applicableTo}
                  onChange={(e) => setForm({ ...form, applicableTo: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2"
                >
                  <option value="ALL">ทุกเมนู</option>
                  <option value="DRINK">เมนูน้ำ</option>
                  <option value="ROTI">เมนูโรตี</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  className="w-4 h-4"
                />
                <label className="text-sm">พร้อมขาย</label>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-primary-500 text-white py-2 rounded-xl hover:bg-primary-600">
                  {editing ? 'บันทึก' : 'เพิ่ม'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 border py-2 rounded-xl hover:bg-gray-50">
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
