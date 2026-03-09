import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { isAdmin } from '@/lib/auth-utils';
import { z } from 'zod';

const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  type: z.enum(['DRINK', 'ROTI']).optional(),
});

// GET /api/categories/[id]
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const category = await prisma.category.findUnique({
      where: { id: parseInt(params.id) },
      include: { products: true },
    });

    if (!category) {
      return NextResponse.json(
        { error: 'ไม่พบหมวดหมู่' },
        { status: 404 }
      );
    }

    return NextResponse.json(category);
  } catch (error) {
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาด' },
      { status: 500 }
    );
  }
}

// PUT /api/categories/[id] - Admin only
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const validation = updateCategorySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const category = await prisma.category.update({
      where: { id: parseInt(params.id) },
      data: validation.data,
    });

    return NextResponse.json(category);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'ไม่พบหมวดหมู่' }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการแก้ไขหมวดหมู่' },
      { status: 500 }
    );
  }
}

// DELETE /api/categories/[id] - Admin only
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await prisma.category.delete({
      where: { id: parseInt(params.id) },
    });

    return NextResponse.json({ message: 'ลบหมวดหมู่สำเร็จ' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'ไม่พบหมวดหมู่' }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการลบหมวดหมู่' },
      { status: 500 }
    );
  }
}
