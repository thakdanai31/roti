import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth-utils';
import { z } from 'zod';

const updateSchema = z.object({
  quantity: z.number().int().positive('จำนวนต้องมากกว่า 0'),
});

// PUT /api/cart/[itemId] - Update item quantity
export async function PUT(
  request: Request,
  { params }: { params: { itemId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validation = updateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    // Verify the cart item belongs to the user
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: parseInt(params.itemId) },
      include: { cart: true },
    });

    if (!cartItem || cartItem.cart.userId !== parseInt(user.id)) {
      return NextResponse.json({ error: 'ไม่พบรายการ' }, { status: 404 });
    }

    await prisma.cartItem.update({
      where: { id: parseInt(params.itemId) },
      data: { quantity: validation.data.quantity },
    });

    return NextResponse.json({ message: 'อัปเดตจำนวนแล้ว' });
  } catch (error) {
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาด' },
      { status: 500 }
    );
  }
}

// DELETE /api/cart/[itemId] - Remove item from cart
export async function DELETE(
  request: Request,
  { params }: { params: { itemId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const cartItem = await prisma.cartItem.findUnique({
      where: { id: parseInt(params.itemId) },
      include: { cart: true },
    });

    if (!cartItem || cartItem.cart.userId !== parseInt(user.id)) {
      return NextResponse.json({ error: 'ไม่พบรายการ' }, { status: 404 });
    }

    await prisma.cartItem.delete({
      where: { id: parseInt(params.itemId) },
    });

    return NextResponse.json({ message: 'ลบรายการแล้ว' });
  } catch (error) {
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาด' },
      { status: 500 }
    );
  }
}
