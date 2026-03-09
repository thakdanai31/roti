import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { isAdmin } from '@/lib/auth-utils';

// PUT /api/products/[id]/options/[groupId] - Admin only
export async function PUT(
  request: Request,
  { params }: { params: { id: string; groupId: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();

    // Update group
    await prisma.productOptionGroup.update({
      where: { id: parseInt(params.groupId) },
      data: { name: body.name, required: body.required },
    });

    // Delete old values and create new ones
    if (body.values) {
      await prisma.productOptionValue.deleteMany({
        where: { groupId: parseInt(params.groupId) },
      });

      await prisma.productOptionValue.createMany({
        data: body.values.map((v: any) => ({
          groupId: parseInt(params.groupId),
          label: v.label,
          priceAdd: v.priceAdd || 0,
        })),
      });
    }

    const updated = await prisma.productOptionGroup.findUnique({
      where: { id: parseInt(params.groupId) },
      include: { values: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

// DELETE /api/products/[id]/options/[groupId] - Admin only
export async function DELETE(
  request: Request,
  { params }: { params: { id: string; groupId: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await prisma.productOptionGroup.delete({
      where: { id: parseInt(params.groupId) },
    });

    return NextResponse.json({ message: 'ลบตัวเลือกสำเร็จ' });
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
