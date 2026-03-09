import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { isAdmin } from '@/lib/auth-utils';

// GET /api/products/[id]/toppings
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const allowed = await prisma.productAllowedTopping.findMany({
      where: { productId: parseInt(params.id) },
      include: { topping: true },
    });
    return NextResponse.json(allowed.map((a) => a.topping));
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

// PUT /api/products/[id]/toppings - Admin: set allowed toppings
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { toppingIds } = await request.json();
    const productId = parseInt(params.id);

    // Remove existing
    await prisma.productAllowedTopping.deleteMany({
      where: { productId },
    });

    // Create new
    if (toppingIds && toppingIds.length > 0) {
      await prisma.productAllowedTopping.createMany({
        data: toppingIds.map((toppingId: number) => ({
          productId,
          toppingId,
        })),
      });
    }

    const updated = await prisma.productAllowedTopping.findMany({
      where: { productId },
      include: { topping: true },
    });

    return NextResponse.json(updated.map((a) => a.topping));
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
