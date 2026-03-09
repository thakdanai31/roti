import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { isAdmin } from '@/lib/auth-utils';
import { z } from 'zod';

const optionGroupSchema = z.object({
  name: z.string().min(1),
  required: z.boolean().default(true),
  values: z.array(z.object({
    label: z.string().min(1),
    priceAdd: z.number().min(0).default(0),
  })).min(1, 'ต้องมีตัวเลือกอย่างน้อย 1 รายการ'),
});

// GET /api/products/[id]/options - Public
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const groups = await prisma.productOptionGroup.findMany({
      where: { productId: parseInt(params.id) },
      include: { values: true },
      orderBy: { createdAt: 'asc' },
    });
    return NextResponse.json(groups);
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

// POST /api/products/[id]/options - Admin only
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const validation = optionGroupSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { values, ...groupData } = validation.data;

    const group = await prisma.productOptionGroup.create({
      data: {
        ...groupData,
        productId: parseInt(params.id),
        values: {
          create: values,
        },
      },
      include: { values: true },
    });

    return NextResponse.json(group, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
