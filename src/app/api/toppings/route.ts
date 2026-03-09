import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { isAdmin } from '@/lib/auth-utils';
import { z } from 'zod';

const toppingSchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อท็อปปิ้ง'),
  slug: z.string().min(1, 'กรุณากรอก slug'),
  price: z.number().min(0, 'ราคาต้องไม่ติดลบ'),
  isAvailable: z.boolean().default(true),
  applicableTo: z.enum(['DRINK', 'ROTI', 'ALL']).default('ALL'),
});

// GET /api/toppings - Public
export async function GET() {
  try {
    const toppings = await prisma.topping.findMany({
      orderBy: { createdAt: 'asc' },
    });
    return NextResponse.json(toppings);
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

// POST /api/toppings - Admin only
export async function POST(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const validation = toppingSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const topping = await prisma.topping.create({ data: validation.data });
    return NextResponse.json(topping, { status: 201 });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'slug นี้ถูกใช้งานแล้ว' }, { status: 400 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
