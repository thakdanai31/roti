import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser, isAdmin } from '@/lib/auth-utils';
import { z } from 'zod';

// GET /api/orders - Get orders (user's own or all for admin)
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isAdminUser = user.role === 'ADMIN';
    const where = isAdminUser ? {} : { userId: parseInt(user.id) };

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลออเดอร์' },
      { status: 500 }
    );
  }
}

// POST /api/orders - Create order from cart with payment info
const checkoutSchema = z.object({
  paymentMethod: z.enum(['TRANSFER', 'CASH']),
  paymentProofUrl: z.string().url().optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(user.id);

    // Parse body
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      // Default to CASH if no body
      body = { paymentMethod: 'CASH' };
    }

    const validation = checkoutSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'กรุณาเลือกวิธีชำระเงิน' },
        { status: 400 }
      );
    }

    const { paymentMethod, paymentProofUrl } = validation.data;

    // Validate: TRANSFER must have proof URL
    if (paymentMethod === 'TRANSFER' && !paymentProofUrl) {
      return NextResponse.json(
        { error: 'กรุณาแนบหลักฐานการโอนเงิน' },
        { status: 400 }
      );
    }

    // Get user's cart with options and toppings
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
            options: {
              include: {
                optionValue: { include: { group: true } },
              },
            },
            toppings: {
              include: { topping: true },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { error: 'ตะกร้าว่างเปล่า' },
        { status: 400 }
      );
    }

    // Re-validate all products are available
    for (const item of cart.items) {
      if (!item.product.isAvailable) {
        return NextResponse.json(
          { error: `สินค้า "${item.product.name}" ปิดการขายชั่วคราว` },
          { status: 400 }
        );
      }
      if (item.product.stock < item.quantity) {
        return NextResponse.json(
          { error: `สินค้า "${item.product.name}" มีสต็อกไม่เพียงพอ` },
          { status: 400 }
        );
      }
    }

    // Calculate totals with options and toppings
    const orderItems = cart.items.map((item) => {
      const optionsPrice = item.options.reduce(
        (sum, o) => sum + o.optionValue.priceAdd, 0
      );
      const toppingsPrice = item.toppings.reduce(
        (sum, t) => sum + t.topping.price, 0
      );
      const unitPrice = item.product.price + optionsPrice + toppingsPrice;
      const subtotal = unitPrice * item.quantity;

      const optionsSnapshot = item.options.map((o) => ({
        group: o.optionValue.group.name,
        label: o.optionValue.label,
        priceAdd: o.optionValue.priceAdd,
      }));

      const toppingsSnapshot = item.toppings.map((t) => ({
        name: t.topping.name,
        price: t.topping.price,
      }));

      return {
        productId: item.productId,
        quantity: item.quantity,
        price: item.product.price,
        unitPrice,
        subtotal,
        optionsSnapshot: JSON.stringify(optionsSnapshot),
        toppingsSnapshot: JSON.stringify(toppingsSnapshot),
      };
    });

    const totalAmount = orderItems.reduce((sum, item) => sum + item.subtotal, 0);

    // Determine payment status
    let paymentStatus: 'UNPAID' | 'PENDING_VERIFICATION';
    if (paymentMethod === 'TRANSFER') {
      paymentStatus = 'PENDING_VERIFICATION';
    } else {
      paymentStatus = 'UNPAID';
    }

    // Create order in transaction
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalAmount,
          status: 'PENDING',
          paymentMethod,
          paymentStatus,
          paymentProofUrl: paymentProofUrl || null,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: { product: true },
          },
        },
      });

      // Update stock
      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // Clear cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return newOrder;
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการสร้างออเดอร์' },
      { status: 500 }
    );
  }
}
