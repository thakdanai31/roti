import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { isAdmin } from '@/lib/auth-utils';

// GET /api/toppings/[id]
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const topping = await prisma.topping.findUnique({
      where: { id: parseInt(params.id) },
    });
    if (!topping) {
      return NextResponse.json({ error: 'ไม่พบท็อปปิ้ง' }, { status: 404 });
    }
    return NextResponse.json(topping);
  } catch (error) {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

// PUT /api/toppings/[id] - Admin only
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const topping = await prisma.topping.update({
      where: { id: parseInt(params.id) },
      data: body,
    });
    return NextResponse.json(topping);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'ไม่พบท็อปปิ้ง' }, { status: 404 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

// DELETE /api/toppings/[id] - Admin only
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await prisma.topping.delete({ where: { id: parseInt(params.id) } });
    return NextResponse.json({ message: 'ลบท็อปปิ้งสำเร็จ' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'ไม่พบท็อปปิ้ง' }, { status: 404 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
