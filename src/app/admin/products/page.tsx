'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiCog, HiSparkles } from 'react-icons/hi';

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  isAvailable: boolean;
  categoryId: number;
  category: { id: number; name: string; type: string };
  optionGroups: OptionGroup[];
  allowedToppings: { topping: Topping }[];
}

interface OptionGroup {
  id: number;
  name: string;
  required: boolean;
  values: { id: number; label: string; priceAdd: number }[];
}

interface Category {
  id: number;
  name: string;
  type: string;
}

interface Topping {
  id: number;
  name: string;
  price: number;
  applicableTo: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allToppings, setAllToppings] = useState<Topping[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [optionsModal, setOptionsModal] = useState<Product | null>(null);
  const [toppingsModal, setToppingsModal] = useState<Product | null>(null);
  const [form, setForm] = useState({
    name: '', slug: '', description: '', price: 0, imageUrl: '', stock: 0,
    isAvailable: true, categoryId: 0,
  });

  // Option group form
  const [optGroupForm, setOptGroupForm] = useState({
    name: '', required: true,
    values: [{ label: '', priceAdd: 0 }],
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchAllToppings();
  }, []);

  const fetchProducts = async () => {
    const res = await fetch('/api/products');
    setProducts(await res.json());
  };

  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    setCategories(await res.json());
  };

  const fetchAllToppings = async () => {
    const res = await fetch('/api/toppings');
    setAllToppings(await res.json());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editing ? `/api/products/${editing.id}` : '/api/products';
    const method = editing ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, price: Number(form.price), stock: Number(form.stock), categoryId: Number(form.categoryId) }),
    });

    if (res.ok) {
      toast.success(editing ? 'แก้ไขสินค้าสำเร็จ' : 'เพิ่มสินค้าสำเร็จ');
      resetForm();
      fetchProducts();
    } else {
      const data = await res.json();
      toast.error(data.error || 'เกิดข้อผิดพลาด');
    }
  };

  const resetForm = () => {
    setShowModal(false);
    setEditing(null);
    setForm({ name: '', slug: '', description: '', price: 0, imageUrl: '', stock: 0, isAvailable: true, categoryId: 0 });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('ต้องการลบสินค้านี้?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('ลบสินค้าสำเร็จ');
      fetchProducts();
    }
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name, slug: p.slug, description: p.description || '', price: p.price,
      imageUrl: p.imageUrl || '', stock: p.stock, isAvailable: p.isAvailable, categoryId: p.categoryId,
    });
    setShowModal(true);
  };

  const toggleAvailability = async (p: Product) => {
    const res = await fetch(`/api/products/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable: !p.isAvailable }),
    });
    if (res.ok) {
      toast.success(p.isAvailable ? 'ปิดการขาย' : 'เปิดการขาย');
      fetchProducts();
    }
  };

  // ========== Options Management ==========
  const addOptionGroup = async () => {
    if (!optionsModal) return;
    const res = await fetch(`/api/products/${optionsModal.id}/options`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(optGroupForm),
    });
    if (res.ok) {
      toast.success('เพิ่มตัวเลือกสำเร็จ');
      setOptGroupForm({ name: '', required: true, values: [{ label: '', priceAdd: 0 }] });
      fetchProducts();
      // refresh optionsModal data
      const updated = await fetch(`/api/products/${optionsModal.id}`);
      setOptionsModal(await updated.json());
    } else {
      const data = await res.json();
      toast.error(data.error || 'เกิดข้อผิดพลาด');
    }
  };

  const deleteOptionGroup = async (groupId: number) => {
    if (!optionsModal) return;
    const res = await fetch(`/api/products/${optionsModal.id}/options/${groupId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      toast.success('ลบตัวเลือกสำเร็จ');
      fetchProducts();
      const updated = await fetch(`/api/products/${optionsModal.id}`);
      setOptionsModal(await updated.json());
    }
  };

  // ========== Toppings Management ==========
  const saveAllowedToppings = async (toppingIds: number[]) => {
    if (!toppingsModal) return;
    const res = await fetch(`/api/products/${toppingsModal.id}/toppings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toppingIds }),
    });
    if (res.ok) {
      toast.success('บันทึกท็อปปิ้งสำเร็จ');
      fetchProducts();
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">จัดการสินค้า</h1>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="bg-primary-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-primary-600"
        >
          <HiPlus /> เพิ่มสินค้า
        </button>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm text-gray-500">สินค้า</th>
              <th className="px-4 py-3 text-left text-sm text-gray-500">ประเภท</th>
              <th className="px-4 py-3 text-left text-sm text-gray-500">ราคา</th>
              <th className="px-4 py-3 text-left text-sm text-gray-500">สต็อก</th>
              <th className="px-4 py-3 text-left text-sm text-gray-500">สถานะ</th>
              <th className="px-4 py-3 text-left text-sm text-gray-500">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-gray-400">{p.slug}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    p.category.type === 'DRINK' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {p.category.type === 'DRINK' ? '🥤 น้ำ' : '🫓 โรตี'}
                  </span>
                </td>
                <td className="px-4 py-3 text-primary-600 font-medium">฿{p.price.toFixed(2)}</td>
                <td className="px-4 py-3">{p.stock}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleAvailability(p)}
                    className={`text-xs px-3 py-1 rounded-full font-medium ${
                      p.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                    }`}
                  >
                    {p.isAvailable ? 'พร้อมขาย' : 'ปิดขาย'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {p.category.type === 'DRINK' && (
                      <button
                        onClick={() => setOptionsModal(p)}
                        className="text-purple-500 hover:text-purple-700 p-1"
                        title="จัดการตัวเลือก"
                      >
                        <HiCog className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => setToppingsModal(p)}
                      className="text-yellow-500 hover:text-yellow-700 p-1"
                      title="จัดการท็อปปิ้ง"
                    >
                      <HiSparkles className="w-4 h-4" />
                    </button>
                    <button onClick={() => openEdit(p)} className="text-blue-500 hover:text-blue-700 p-1">
                      <HiPencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700 p-1">
                      <HiTrash className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Product Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editing ? 'แก้ไขสินค้า' : 'เพิ่มสินค้า'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">ชื่อ</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border rounded-xl px-3 py-2" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Slug</label>
                  <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="w-full border rounded-xl px-3 py-2" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">รายละเอียด</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2" rows={2} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">ราคา (฿)</label>
                  <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full border rounded-xl px-3 py-2" min={0} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">สต็อก</label>
                  <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full border rounded-xl px-3 py-2" min={0} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">หมวดหมู่</label>
                  <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
                    className="w-full border rounded-xl px-3 py-2" required>
                    <option value={0}>เลือก</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">URL รูปภาพ</label>
                <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={form.isAvailable}
                  onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} className="w-4 h-4" />
                <label className="text-sm">พร้อมขาย</label>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-primary-500 text-white py-2 rounded-xl hover:bg-primary-600">
                  {editing ? 'บันทึก' : 'เพิ่ม'}
                </button>
                <button type="button" onClick={resetForm} className="flex-1 border py-2 rounded-xl hover:bg-gray-50">
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Options Management Modal (DRINK only) */}
      {optionsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              ⚙️ จัดการตัวเลือก — {optionsModal.name}
            </h2>

            {/* Existing option groups */}
            <div className="space-y-4 mb-6">
              {optionsModal.optionGroups.map((g) => (
                <div key={g.id} className="border rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">{g.name} {g.required && <span className="text-red-500 text-xs">*จำเป็น</span>}</h3>
                    <button onClick={() => deleteOptionGroup(g.id)} className="text-red-500 text-sm hover:text-red-700">
                      <HiTrash className="inline" /> ลบ
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {g.values.map((v) => (
                      <span key={v.id} className="text-sm bg-gray-100 px-3 py-1 rounded-full">
                        {v.label} {v.priceAdd > 0 && <span className="text-primary-600">+฿{v.priceAdd}</span>}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              {optionsModal.optionGroups.length === 0 && (
                <p className="text-gray-400 text-center py-4">ยังไม่มีตัวเลือก</p>
              )}
            </div>

            {/* Add new option group */}
            <div className="border-t pt-4">
              <h3 className="font-medium mb-3">เพิ่มตัวเลือกใหม่</h3>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <input
                    placeholder="ชื่อกลุ่ม (เช่น ขนาด)"
                    value={optGroupForm.name}
                    onChange={(e) => setOptGroupForm({ ...optGroupForm, name: e.target.value })}
                    className="flex-1 border rounded-xl px-3 py-2"
                  />
                  <label className="flex items-center gap-1 text-sm">
                    <input type="checkbox" checked={optGroupForm.required}
                      onChange={(e) => setOptGroupForm({ ...optGroupForm, required: e.target.checked })} />
                    จำเป็น
                  </label>
                </div>
                {optGroupForm.values.map((v, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input
                      placeholder="ชื่อตัวเลือก"
                      value={v.label}
                      onChange={(e) => {
                        const vals = [...optGroupForm.values];
                        vals[i] = { ...vals[i], label: e.target.value };
                        setOptGroupForm({ ...optGroupForm, values: vals });
                      }}
                      className="flex-1 border rounded-xl px-3 py-2"
                    />
                    <input
                      type="number"
                      placeholder="+฿"
                      value={v.priceAdd}
                      onChange={(e) => {
                        const vals = [...optGroupForm.values];
                        vals[i] = { ...vals[i], priceAdd: Number(e.target.value) };
                        setOptGroupForm({ ...optGroupForm, values: vals });
                      }}
                      className="w-24 border rounded-xl px-3 py-2"
                      min={0}
                    />
                    {optGroupForm.values.length > 1 && (
                      <button
                        onClick={() => {
                          const vals = optGroupForm.values.filter((_, j) => j !== i);
                          setOptGroupForm({ ...optGroupForm, values: vals });
                        }}
                        className="text-red-500"
                      >
                        <HiTrash />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setOptGroupForm({
                    ...optGroupForm,
                    values: [...optGroupForm.values, { label: '', priceAdd: 0 }],
                  })}
                  className="text-sm text-primary-500 hover:text-primary-700"
                >
                  + เพิ่มตัวเลือก
                </button>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={addOptionGroup}
                  disabled={!optGroupForm.name || optGroupForm.values.some((v) => !v.label)}
                  className="bg-primary-500 text-white px-4 py-2 rounded-xl hover:bg-primary-600 disabled:opacity-50"
                >
                  บันทึกกลุ่มตัวเลือก
                </button>
                <button
                  onClick={() => setOptionsModal(null)}
                  className="border px-4 py-2 rounded-xl hover:bg-gray-50"
                >
                  ปิด
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toppings Management Modal */}
      {toppingsModal && (
        <ToppingsModalComponent
          product={toppingsModal}
          allToppings={allToppings}
          onSave={saveAllowedToppings}
          onClose={() => setToppingsModal(null)}
        />
      )}
    </div>
  );
}

// Separate component for toppings modal
function ToppingsModalComponent({
  product,
  allToppings,
  onSave,
  onClose,
}: {
  product: Product;
  allToppings: Topping[];
  onSave: (ids: number[]) => void;
  onClose: () => void;
}) {
  const [selectedIds, setSelectedIds] = useState<number[]>(
    product.allowedToppings.map((at) => at.topping.id)
  );

  const toggle = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Filter toppings by product type
  const applicable = allToppings.filter(
    (t) => t.applicableTo === 'ALL' || t.applicableTo === product.category.type
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">
          ✨ ท็อปปิ้ง — {product.name}
        </h2>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {applicable.map((t) => (
            <label key={t.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedIds.includes(t.id)}
                onChange={() => toggle(t.id)}
                className="w-4 h-4"
              />
              <span className="flex-1">{t.name}</span>
              <span className="text-sm text-primary-600">+฿{t.price}</span>
            </label>
          ))}
        </div>
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => { onSave(selectedIds); onClose(); }}
            className="flex-1 bg-primary-500 text-white py-2 rounded-xl hover:bg-primary-600"
          >
            บันทึก
          </button>
          <button onClick={onClose} className="flex-1 border py-2 rounded-xl hover:bg-gray-50">
            ยกเลิก
          </button>
        </div>
      </div>
    </div>
  );
}
