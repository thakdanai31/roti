import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { isAdmin } from '@/lib/auth-utils';
import { z } from 'zod';

const productSchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อสินค้า'),
  slug: z.string().min(1, 'กรุณากรอก slug'),
  description: z.string().optional(),
  price: z.number().positive('ราคาต้องมากกว่า 0'),
  imageUrl: z.string().optional(),
  stock: z.number().int().min(0).default(0),
  isAvailable: z.boolean().default(true),
  categoryId: z.number().int().positive('กรุณาเลือกหมวดหมู่'),
});

// GET /api/products - Public
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const type = searchParams.get('type');

    const where: any = {};
    if (categoryId) {
      where.categoryId = parseInt(categoryId);
    }
    if (type) {
      where.category = { type };
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        optionGroups: {
          include: { values: true },
        },
        allowedToppings: {
          include: {
            topping: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลสินค้า' },
      { status: 500 }
    );
  }
}

// POST /api/products - Admin only
export async function POST(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const validation = productSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: validation.data,
      include: { category: true },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'slug นี้ถูกใช้งานแล้ว' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการสร้างสินค้า' },
      { status: 500 }
    );
  }
}
