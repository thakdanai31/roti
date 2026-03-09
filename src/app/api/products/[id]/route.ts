import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { isAdmin } from '@/lib/auth-utils';
import { z } from 'zod';

const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  description: z.string().optional(),
  price: z.number().positive().optional(),
  imageUrl: z.string().optional(),
  stock: z.number().int().min(0).optional(),
  isAvailable: z.boolean().optional(),
  categoryId: z.number().int().positive().optional(),
});

// GET /api/products/[id]
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: parseInt(params.id) },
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
    });

    if (!product) {
      return NextResponse.json({ error: 'ไม่พบสินค้า' }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

// PUT /api/products/[id] - Admin only
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const validation = updateProductSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const product = await prisma.product.update({
      where: { id: parseInt(params.id) },
      data: validation.data,
      include: { category: true },
    });

    return NextResponse.json(product);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'ไม่พบสินค้า' }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการแก้ไขสินค้า' },
      { status: 500 }
    );
  }
}

// DELETE /api/products/[id] - Admin only
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await prisma.product.delete({
      where: { id: parseInt(params.id) },
    });

    return NextResponse.json({ message: 'ลบสินค้าสำเร็จ' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'ไม่พบสินค้า' }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการลบสินค้า' },
      { status: 500 }
    );
  }
}
