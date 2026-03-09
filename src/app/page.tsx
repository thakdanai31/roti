import Link from 'next/link';

export const dynamic = 'force-dynamic';

async function getStats() {
  try {
    const { default: prisma } = await import('@/lib/prisma');
    const [categories, products] = await Promise.all([
      prisma.category.findMany({ include: { _count: { select: { products: true } } } }),
      prisma.product.findMany({ where: { isAvailable: true }, take: 6, include: { category: true }, orderBy: { createdAt: 'desc' } }),
    ]);
    return { categories, products };
  } catch {
    return { categories: [], products: [] };
  }
}

export default async function HomePage() {
  const { categories, products } = await getStats();

  return (
    <div className="max-w-7xl mx-auto px-4">
      {/* Hero */}
      <section className="text-center py-16 animate-fade-in">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          ร้านโรตี & เครื่องดื่ม
        </h1>
        <p className="text-gray-500 text-xl mb-8 max-w-2xl mx-auto">
          เมนูโรตีกรอบนอกนุ่มใน และเครื่องดื่มสดชื่น
          พร้อมท็อปปิ้งและตัวเลือกมากมาย
        </p>
        <Link
          href="/menu"
          className="bg-primary-500 text-white px-8 py-3 rounded-xl text-lg font-medium hover:bg-primary-600 transition-colors shadow-lg"
        >
          🫓 ดูเมนูทั้งหมด
        </Link>
      </section>

      {/* Categories */}
      <section className="py-10">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">หมวดหมู่เมนู</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {categories.map((cat: any) => (
            <Link
              key={cat.id}
              href={`/menu?type=${cat.type}`}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all p-8 text-center group"
            >
              <span className="text-5xl block mb-4">
                {cat.type === 'DRINK' ? '🥤' : '🫓'}
              </span>
              <h3 className="text-xl font-bold text-gray-800 group-hover:text-primary-600 transition-colors">
                {cat.name}
              </h3>
              <p className="text-gray-400 mt-2">{cat._count.products} เมนู</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      {products.length > 0 && (
        <section className="py-10">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">เมนูแนะนำ</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p: any) => (
              <Link
                key={p.id}
                href={`/menu/${p.id}`}
                className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all overflow-hidden group"
              >
                <div className="aspect-video bg-gray-100 overflow-hidden">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl bg-primary-50">
                      {p.category.type === 'DRINK' ? '🥤' : '🫓'}
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    p.category.type === 'DRINK' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {p.category.name}
                  </span>
                  <h3 className="font-semibold text-gray-800 mt-2">{p.name}</h3>
                  <p className="text-primary-600 font-bold mt-1">฿{p.price.toFixed(2)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
