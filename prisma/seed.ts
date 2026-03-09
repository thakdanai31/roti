import { PrismaClient, Role, CategoryType, ToppingApplicable } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data (order matters due to FK constraints)
  await prisma.cartItemTopping.deleteMany();
  await prisma.cartItemOption.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productAllowedTopping.deleteMany();
  await prisma.productOptionValue.deleteMany();
  await prisma.productOptionGroup.deleteMany();
  await prisma.topping.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // ========== Users ==========
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@roti-shop.com',
      password: adminPassword,
      role: Role.ADMIN,
    },
  });
  console.log('✅ Created admin:', admin.email);

  const userPassword = await bcrypt.hash('user123', 12);
  const user = await prisma.user.create({
    data: {
      name: 'สมชาย ใจดี',
      email: 'user@roti-shop.com',
      password: userPassword,
      role: Role.USER,
    },
  });
  console.log('✅ Created user:', user.email);

  // ========== Categories ==========
  const drinkCategory = await prisma.category.create({
    data: { name: 'เมนูน้ำ', slug: 'drink-menu', type: CategoryType.DRINK },
  });

  const rotiCategory = await prisma.category.create({
    data: { name: 'เมนูโรตี', slug: 'roti-menu', type: CategoryType.ROTI },
  });
  console.log('✅ Created categories: เมนูน้ำ, เมนูโรตี');

  // ========== Drink Products ==========
  const drinkProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'ชาไทย', slug: 'thai-tea',
        description: 'ชาไทยสูตรเด็ด หอมใบชา เข้มข้น หวานมัน',
        price: 35, imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400',
        stock: 100, isAvailable: true, categoryId: drinkCategory.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'ชาเขียว', slug: 'green-tea',
        description: 'ชาเขียวมัทฉะแท้ หอมละมุน สดชื่น',
        price: 40, imageUrl: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=400',
        stock: 100, isAvailable: true, categoryId: drinkCategory.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'กาแฟเย็น', slug: 'iced-coffee',
        description: 'กาแฟเย็นเข้มข้น คั่วบดสดใหม่ หอมกรุ่น',
        price: 40, imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400',
        stock: 100, isAvailable: true, categoryId: drinkCategory.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'โกโก้', slug: 'cocoa',
        description: 'โกโก้เข้มข้นแท้ หวานมัน อร่อยลงตัว',
        price: 40, imageUrl: 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=400',
        stock: 80, isAvailable: true, categoryId: drinkCategory.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'นมชมพู', slug: 'pink-milk',
        description: 'นมชมพูสูตรพิเศษ หวานหอม สีสันน่าดื่ม',
        price: 35, imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400',
        stock: 0, isAvailable: false, // disabled for testing
        categoryId: drinkCategory.id,
      },
    }),
  ]);

  // ========== Roti Products ==========
  const rotiProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'โรตีกล้วย', slug: 'roti-banana',
        description: 'โรตีกรอบนอกนุ่มใน สอดไส้กล้วยหอม ราดนมข้น',
        price: 35, imageUrl: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=400',
        stock: 50, isAvailable: true, categoryId: rotiCategory.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'โรตีช็อกโกแลต', slug: 'roti-chocolate',
        description: 'โรตีกรอบสอดไส้ช็อกโกแลตเข้มข้น หวานละมุน',
        price: 40, imageUrl: 'https://images.unsplash.com/photo-1517093157656-b9eccef91cb1?w=400',
        stock: 50, isAvailable: true, categoryId: rotiCategory.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'โรตีนม', slug: 'roti-milk',
        description: 'โรตีแผ่นบางกรอบ ราดนมข้นหวาน อร่อยคลาสสิก',
        price: 30, imageUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400',
        stock: 60, isAvailable: true, categoryId: rotiCategory.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'โรตีไข่', slug: 'roti-egg',
        description: 'โรตีใส่ไข่ กรอบนอกนุ่มใน ราดนมข้นหวาน',
        price: 30, imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
        stock: 50, isAvailable: true, categoryId: rotiCategory.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'โรตีชีส', slug: 'roti-cheese',
        description: 'โรตีสอดไส้ชีสเยิ้ม หอมมัน ละลายในปาก',
        price: 45, imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400',
        stock: 40, isAvailable: true, categoryId: rotiCategory.id,
      },
    }),
  ]);

  const allProducts = [...drinkProducts, ...rotiProducts];
  console.log(`✅ Created ${allProducts.length} products`);

  // ========== Option Groups for ALL Drink Products ==========
  for (const drink of drinkProducts) {
    // ขนาด
    await prisma.productOptionGroup.create({
      data: {
        productId: drink.id,
        name: 'ขนาด',
        required: true,
        values: {
          create: [
            { label: 'เล็ก', priceAdd: 0 },
            { label: 'กลาง', priceAdd: 5 },
            { label: 'ใหญ่', priceAdd: 10 },
          ],
        },
      },
    });

    // ความหวาน
    await prisma.productOptionGroup.create({
      data: {
        productId: drink.id,
        name: 'ความหวาน',
        required: true,
        values: {
          create: [
            { label: 'หวานน้อย', priceAdd: 0 },
            { label: 'ปกติ', priceAdd: 0 },
            { label: 'หวานมาก', priceAdd: 0 },
          ],
        },
      },
    });

    // ประเภท
    await prisma.productOptionGroup.create({
      data: {
        productId: drink.id,
        name: 'ประเภท',
        required: true,
        values: {
          create: [
            { label: 'เย็น', priceAdd: 0 },
            { label: 'ปั่น', priceAdd: 5 },
          ],
        },
      },
    });
  }
  console.log('✅ Created option groups for all drinks');

  // ========== Toppings ==========
  const toppings = await Promise.all([
    prisma.topping.create({ data: { name: 'ไข่มุก', slug: 'boba', price: 10, isAvailable: true, applicableTo: ToppingApplicable.ALL } }),
    prisma.topping.create({ data: { name: 'วิปครีม', slug: 'whip-cream', price: 10, isAvailable: true, applicableTo: ToppingApplicable.ALL } }),
    prisma.topping.create({ data: { name: 'กล้วย', slug: 'banana', price: 10, isAvailable: true, applicableTo: ToppingApplicable.ROTI } }),
    prisma.topping.create({ data: { name: 'ชีส', slug: 'cheese', price: 15, isAvailable: true, applicableTo: ToppingApplicable.ALL } }),
    prisma.topping.create({ data: { name: 'ช็อกโกแลตซอส', slug: 'chocolate-sauce', price: 10, isAvailable: true, applicableTo: ToppingApplicable.ALL } }),
    prisma.topping.create({ data: { name: 'นมข้น', slug: 'condensed-milk', price: 5, isAvailable: true, applicableTo: ToppingApplicable.ALL } }),
    prisma.topping.create({ data: { name: 'ฝอยทอง', slug: 'foi-thong', price: 15, isAvailable: true, applicableTo: ToppingApplicable.ALL } }),
  ]);
  console.log(`✅ Created ${toppings.length} toppings`);

  // ========== Allowed Toppings for all products ==========
  for (const product of allProducts) {
    const categoryType = product.categoryId === drinkCategory.id ? 'DRINK' : 'ROTI';
    for (const topping of toppings) {
      const applicable = topping.applicableTo === 'ALL' ||
        topping.applicableTo === categoryType;
      if (applicable) {
        await prisma.productAllowedTopping.create({
          data: { productId: product.id, toppingId: topping.id },
        });
      }
    }
  }
  console.log('✅ Assigned allowed toppings to products');

  // ========== Sample Orders ==========
  const now = new Date();
  const yesterday = new Date(now.getTime() - 86400000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 86400000);
  const lastWeek = new Date(now.getTime() - 7 * 86400000);

  const sampleOrders = [
    // Order 1: CASH + PAID + COMPLETED (today)
    {
      userId: user.id, totalAmount: 80, status: 'COMPLETED' as const,
      paymentMethod: 'CASH' as const, paymentStatus: 'PAID' as const,
      paidAt: now, createdAt: now,
      items: {
        create: [
          { productId: drinkProducts[0].id, quantity: 2, price: 35, unitPrice: 40, subtotal: 80,
            optionsSnapshot: JSON.stringify([{group:'ขนาด',label:'กลาง',priceAdd:5}]),
            toppingsSnapshot: JSON.stringify([]) },
        ],
      },
    },
    // Order 2: TRANSFER + PAID + COMPLETED (today)
    {
      userId: user.id, totalAmount: 115, status: 'COMPLETED' as const,
      paymentMethod: 'TRANSFER' as const, paymentStatus: 'PAID' as const,
      paymentProofUrl: 'https://placehold.co/400x600/png?text=Slip-1',
      paidAt: now, createdAt: now,
      items: {
        create: [
          { productId: drinkProducts[1].id, quantity: 1, price: 40, unitPrice: 50, subtotal: 50,
            optionsSnapshot: JSON.stringify([{group:'ขนาด',label:'ใหญ่',priceAdd:10}]),
            toppingsSnapshot: JSON.stringify([{name:'ไข่มุก',price:10}]) },
          { productId: rotiProducts[0].id, quantity: 1, price: 35, unitPrice: 65, subtotal: 65,
            optionsSnapshot: JSON.stringify([]),
            toppingsSnapshot: JSON.stringify([{name:'ชีส',price:15},{name:'ช็อกโกแลตซอส',price:10},{name:'นมข้น',price:5}]) },
        ],
      },
    },
    // Order 3: CASH + PAID + COMPLETED (yesterday)
    {
      userId: user.id, totalAmount: 90, status: 'COMPLETED' as const,
      paymentMethod: 'CASH' as const, paymentStatus: 'PAID' as const,
      paidAt: yesterday, createdAt: yesterday,
      items: {
        create: [
          { productId: rotiProducts[1].id, quantity: 2, price: 40, unitPrice: 45, subtotal: 90,
            optionsSnapshot: JSON.stringify([]),
            toppingsSnapshot: JSON.stringify([{name:'นมข้น',price:5}]) },
        ],
      },
    },
    // Order 4: TRANSFER + PAID + COMPLETED (yesterday)
    {
      userId: user.id, totalAmount: 145, status: 'COMPLETED' as const,
      paymentMethod: 'TRANSFER' as const, paymentStatus: 'PAID' as const,
      paymentProofUrl: 'https://placehold.co/400x600/png?text=Slip-2',
      paidAt: yesterday, createdAt: yesterday,
      items: {
        create: [
          { productId: drinkProducts[2].id, quantity: 1, price: 40, unitPrice: 55, subtotal: 55,
            optionsSnapshot: JSON.stringify([{group:'ขนาด',label:'ใหญ่',priceAdd:10},{group:'ประเภท',label:'ปั่น',priceAdd:5}]),
            toppingsSnapshot: JSON.stringify([]) },
          { productId: rotiProducts[2].id, quantity: 3, price: 30, unitPrice: 30, subtotal: 90,
            optionsSnapshot: JSON.stringify([]),
            toppingsSnapshot: JSON.stringify([]) },
        ],
      },
    },
    // Order 5: TRANSFER + PENDING_VERIFICATION (today, waiting for admin)
    {
      userId: user.id, totalAmount: 70, status: 'PENDING' as const,
      paymentMethod: 'TRANSFER' as const, paymentStatus: 'PENDING_VERIFICATION' as const,
      paymentProofUrl: 'https://placehold.co/400x600/png?text=Slip-3',
      createdAt: now,
      items: {
        create: [
          { productId: drinkProducts[3].id, quantity: 1, price: 40, unitPrice: 40, subtotal: 40,
            optionsSnapshot: JSON.stringify([{group:'ขนาด',label:'เล็ก',priceAdd:0}]),
            toppingsSnapshot: JSON.stringify([]) },
          { productId: rotiProducts[3].id, quantity: 1, price: 30, unitPrice: 30, subtotal: 30,
            optionsSnapshot: JSON.stringify([]),
            toppingsSnapshot: JSON.stringify([]) },
        ],
      },
    },
    // Order 6: CASH + UNPAID + PENDING (today)
    {
      userId: user.id, totalAmount: 45, status: 'PENDING' as const,
      paymentMethod: 'CASH' as const, paymentStatus: 'UNPAID' as const,
      createdAt: now,
      items: {
        create: [
          { productId: rotiProducts[4].id, quantity: 1, price: 45, unitPrice: 45, subtotal: 45,
            optionsSnapshot: JSON.stringify([]),
            toppingsSnapshot: JSON.stringify([]) },
        ],
      },
    },
    // Order 7: TRANSFER + FAILED (two days ago)
    {
      userId: user.id, totalAmount: 35, status: 'PENDING' as const,
      paymentMethod: 'TRANSFER' as const, paymentStatus: 'FAILED' as const,
      paymentProofUrl: 'https://placehold.co/400x600/png?text=InvalidSlip',
      paymentNote: 'สลิปไม่ชัดเจน กรุณาส่งใหม่',
      createdAt: twoDaysAgo,
      items: {
        create: [
          { productId: drinkProducts[0].id, quantity: 1, price: 35, unitPrice: 35, subtotal: 35,
            optionsSnapshot: JSON.stringify([{group:'ขนาด',label:'เล็ก',priceAdd:0}]),
            toppingsSnapshot: JSON.stringify([]) },
        ],
      },
    },
    // Order 8: CANCELLED (last week)
    {
      userId: user.id, totalAmount: 60, status: 'CANCELLED' as const,
      paymentMethod: 'CASH' as const, paymentStatus: 'CANCELLED' as const,
      createdAt: lastWeek,
      items: {
        create: [
          { productId: rotiProducts[0].id, quantity: 2, price: 30, unitPrice: 30, subtotal: 60,
            optionsSnapshot: JSON.stringify([]),
            toppingsSnapshot: JSON.stringify([]) },
        ],
      },
    },
  ];

  for (const orderData of sampleOrders) {
    await prisma.order.create({ data: orderData });
  }
  console.log(`✅ Created ${sampleOrders.length} sample orders`);

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
