import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser, isAdmin } from '@/lib/auth-utils';
import { z } from 'zod';

const updateOrderSchema = z.object({
  status: z.enum(['PENDING', 'PREPARING', 'COMPLETED', 'CANCELLED']).optional(),
  paymentStatus: z.enum(['UNPAID', 'PENDING_VERIFICATION', 'PAID', 'FAILED', 'CANCELLED']).optional(),
  paymentNote: z.string().optional().nullable(),
});

// GET /api/orders/[id]
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const order = await prisma.order.findUnique({
      where: { id: parseInt(params.id) },
      include: {
        items: {
          include: { product: true },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'ไม่พบออเดอร์' }, { status: 404 });
    }

    // Non-admin can only see own orders
    if (user.role !== 'ADMIN' && order.userId !== parseInt(user.id)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    return NextResponse.json(order);
  } catch (error) {
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาด' },
      { status: 500 }
    );
  }
}

// PUT /api/orders/[id] - Update order status and/or payment status (Admin only)
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const validation = updateOrderSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const data: any = {};

    if (validation.data.status) {
      data.status = validation.data.status;
    }

    if (validation.data.paymentStatus) {
      data.paymentStatus = validation.data.paymentStatus;

      // Auto-set paidAt when marking as PAID
      if (validation.data.paymentStatus === 'PAID') {
        data.paidAt = new Date();
      }
      // Clear paidAt for non-paid statuses
      if (['UNPAID', 'FAILED', 'CANCELLED', 'PENDING_VERIFICATION'].includes(validation.data.paymentStatus)) {
        data.paidAt = null;
      }
    }

    if (validation.data.paymentNote !== undefined) {
      data.paymentNote = validation.data.paymentNote;
    }

    const order = await prisma.order.update({
      where: { id: parseInt(params.id) },
      data,
      include: {
        items: { include: { product: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json(order);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'ไม่พบออเดอร์' }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการอัปเดตออเดอร์' },
      { status: 500 }
    );
  }
}

// DELETE /api/orders/[id] - Admin only
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await prisma.order.delete({
      where: { id: parseInt(params.id) },
    });

    return NextResponse.json({ message: 'ลบออเดอร์สำเร็จ' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'ไม่พบออเดอร์' }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการลบออเดอร์' },
      { status: 500 }
    );
  }
}
