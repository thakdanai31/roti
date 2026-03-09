'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash } from 'react-icons/hi';

interface Category {
  id: number;
  name: string;
  slug: string;
  type: string;
  _count: { products: number };
}

const typeLabels: Record<string, string> = {
  DRINK: 'เมนูน้ำ 🥤',
  ROTI: 'เมนูโรตี 🫓',
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', slug: '', type: 'DRINK' });

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    setCategories(await res.json());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editing ? `/api/categories/${editing.id}` : '/api/categories';
    const method = editing ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      toast.success(editing ? 'แก้ไขหมวดหมู่สำเร็จ' : 'เพิ่มหมวดหมู่สำเร็จ');
      setShowModal(false);
      setEditing(null);
      setForm({ name: '', slug: '', type: 'DRINK' });
      fetchCategories();
    } else {
      const data = await res.json();
      toast.error(data.error || 'เกิดข้อผิดพลาด');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('ต้องการลบหมวดหมู่นี้?')) return;
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('ลบหมวดหมู่สำเร็จ');
      fetchCategories();
    }
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({ name: cat.name, slug: cat.slug, type: cat.type });
    setShowModal(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">จัดการหมวดหมู่</h1>
        <button
          onClick={() => { setEditing(null); setForm({ name: '', slug: '', type: 'DRINK' }); setShowModal(true); }}
          className="bg-primary-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-primary-600"
        >
          <HiPlus /> เพิ่มหมวดหมู่
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm text-gray-500">ID</th>
              <th className="px-6 py-3 text-left text-sm text-gray-500">ชื่อ</th>
              <th className="px-6 py-3 text-left text-sm text-gray-500">Slug</th>
              <th className="px-6 py-3 text-left text-sm text-gray-500">ประเภท</th>
              <th className="px-6 py-3 text-left text-sm text-gray-500">สินค้า</th>
              <th className="px-6 py-3 text-left text-sm text-gray-500">การกระทำ</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">{cat.id}</td>
                <td className="px-6 py-4 font-medium">{cat.name}</td>
                <td className="px-6 py-4 text-gray-500">{cat.slug}</td>
                <td className="px-6 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    cat.type === 'DRINK'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-orange-100 text-orange-700'
                  }`}>
                    {typeLabels[cat.type] || cat.type}
                  </span>
                </td>
                <td className="px-6 py-4">{cat._count.products} รายการ</td>
                <td className="px-6 py-4 flex gap-2">
                  <button onClick={() => openEdit(cat)} className="text-blue-500 hover:text-blue-700"><HiPencil /></button>
                  <button onClick={() => handleDelete(cat.id)} className="text-red-500 hover:text-red-700"><HiTrash /></button>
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
              {editing ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่'}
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
                <label className="block text-sm font-medium mb-1">ประเภท</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2"
                >
                  <option value="DRINK">เมนูน้ำ 🥤</option>
                  <option value="ROTI">เมนูโรตี 🫓</option>
                </select>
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
