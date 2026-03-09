import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth-utils';
import { z } from 'zod';

const addItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive().default(1),
  options: z.array(z.number().int().positive()).optional().default([]),
  toppings: z.array(z.number().int().positive()).optional().default([]),
  note: z.string().optional(),
});

// GET /api/cart - Get current user's cart
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: parseInt(user.id) },
      include: {
        items: {
          include: {
            product: {
              include: { category: true },
            },
            options: {
              include: {
                optionValue: {
                  include: { group: true },
                },
              },
            },
            toppings: {
              include: { topping: true },
            },
          },
        },
      },
    });

    if (!cart) {
      return NextResponse.json({ items: [], total: 0 });
    }

    // Calculate totals per item
    const items = cart.items.map((item) => {
      const optionsPrice = item.options.reduce(
        (sum, o) => sum + o.optionValue.priceAdd, 0
      );
      const toppingsPrice = item.toppings.reduce(
        (sum, t) => sum + t.topping.price, 0
      );
      const unitPrice = item.product.price + optionsPrice + toppingsPrice;
      const subtotal = unitPrice * item.quantity;

      return {
        ...item,
        unitPrice,
        subtotal,
      };
    });

    const total = items.reduce((sum, item) => sum + item.subtotal, 0);

    return NextResponse.json({ ...cart, items, total });
  } catch (error) {
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลตะกร้า' },
      { status: 500 }
    );
  }
}

// POST /api/cart - Add item to cart
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validation = addItemSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { productId, quantity, options, toppings, note } = validation.data;
    const userId = parseInt(user.id);

    // Check product exists and is available
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: true,
        allowedToppings: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'ไม่พบสินค้า' },
        { status: 400 }
      );
    }

    if (!product.isAvailable) {
      return NextResponse.json(
        { error: 'สินค้านี้ปิดการขายชั่วคราว' },
        { status: 400 }
      );
    }

    if (product.stock < quantity) {
      return NextResponse.json(
        { error: 'สินค้านี้หมดชั่วคราว ไม่สามารถสั่งได้' },
        { status: 400 }
      );
    }

    // Validate toppings (max 3)
    if (toppings.length > 3) {
      return NextResponse.json(
        { error: 'เลือกท็อปปิ้งได้ไม่เกิน 3 รายการต่อ 1 เมนู' },
        { status: 400 }
      );
    }

    // Validate toppings are allowed for this product
    const allowedToppingIds = product.allowedToppings.map((at) => at.toppingId);
    for (const tid of toppings) {
      if (!allowedToppingIds.includes(tid)) {
        return NextResponse.json(
          { error: 'ท็อปปิ้งนี้ไม่สามารถใช้กับสินค้านี้ได้' },
          { status: 400 }
        );
      }
    }

    // Compute unitPrice
    let optionsPrice = 0;
    if (options.length > 0) {
      const optionValues = await prisma.productOptionValue.findMany({
        where: { id: { in: options } },
      });
      optionsPrice = optionValues.reduce((sum, ov) => sum + ov.priceAdd, 0);
    }

    let toppingsPrice = 0;
    if (toppings.length > 0) {
      const toppingItems = await prisma.topping.findMany({
        where: { id: { in: toppings } },
      });
      toppingsPrice = toppingItems.reduce((sum, t) => sum + t.price, 0);
    }

    const unitPrice = product.price + optionsPrice + toppingsPrice;

    // Get or create cart
    let cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId } });
    }

    // Always create new cart item (different options/toppings = different item)
    const cartItem = await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        quantity,
        unitPrice,
        note,
        options: options.length > 0 ? {
          create: options.map((ovId) => ({ optionValueId: ovId })),
        } : undefined,
        toppings: toppings.length > 0 ? {
          create: toppings.map((tid) => ({ toppingId: tid })),
        } : undefined,
      },
    });

    return NextResponse.json({ message: 'เพิ่มสินค้าลงตะกร้าแล้ว' });
  } catch (error) {
    console.error('Add to cart error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการเพิ่มสินค้า' },
      { status: 500 }
    );
  }
}

// DELETE /api/cart - Clear cart
export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: parseInt(user.id) },
    });

    if (cart) {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
      });
    }

    return NextResponse.json({ message: 'ล้างตะกร้าแล้ว' });
  } catch (error) {
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาด' },
      { status: 500 }
    );
  }
}
