import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { isAdmin } from '@/lib/auth-utils';

// GET /api/admin/dashboard - Aggregate summary data
export async function GET() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Aggregate counts and revenue
    const [
      totalOrders,
      paidOrders,
      unpaidOrders,
      pendingVerificationOrders,
      failedOrders,
      totalRevenue,
      cashRevenue,
      transferRevenue,
      todayRevenue,
      monthlyRevenue,
      totalProducts,
      totalUsers,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { paymentStatus: 'PAID' } }),
      prisma.order.count({ where: { paymentStatus: 'UNPAID' } }),
      prisma.order.count({ where: { paymentStatus: 'PENDING_VERIFICATION' } }),
      prisma.order.count({ where: { paymentStatus: 'FAILED' } }),
      prisma.order.aggregate({
        where: { paymentStatus: 'PAID' },
        _sum: { totalAmount: true },
      }),
      prisma.order.aggregate({
        where: { paymentStatus: 'PAID', paymentMethod: 'CASH' },
        _sum: { totalAmount: true },
      }),
      prisma.order.aggregate({
        where: { paymentStatus: 'PAID', paymentMethod: 'TRANSFER' },
        _sum: { totalAmount: true },
      }),
      prisma.order.aggregate({
        where: { paymentStatus: 'PAID', paidAt: { gte: startOfToday } },
        _sum: { totalAmount: true },
      }),
      prisma.order.aggregate({
        where: { paymentStatus: 'PAID', paidAt: { gte: startOfMonth } },
        _sum: { totalAmount: true },
      }),
      prisma.product.count(),
      prisma.user.count({ where: { role: 'USER' } }),
    ]);

    // Top products by quantity sold (from PAID orders)
    const paidOrderIds = await prisma.order.findMany({
      where: { paymentStatus: 'PAID' },
      select: { id: true },
    });
    const paidIds = paidOrderIds.map((o) => o.id);

    const topProductsByQty = await prisma.orderItem.groupBy({
      by: ['productId'],
      where: { orderId: { in: paidIds } },
      _sum: { quantity: true, subtotal: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });

    // Enrich with product info and category
    const topProducts = await Promise.all(
      topProductsByQty.map(async (item) => {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
          include: { category: true },
        });
        return {
          id: item.productId,
          name: product?.name || '',
          categoryType: product?.category?.type || '',
          totalQty: item._sum.quantity || 0,
          totalRevenue: item._sum.subtotal || 0,
        };
      })
    );

    // Top drinks
    const drinkProducts = topProducts.filter((p) => p.categoryType === 'DRINK');
    // Top rotis
    const rotiProducts = topProducts.filter((p) => p.categoryType === 'ROTI');

    // If we didn't get enough from top 5, get specific category leaders
    let topDrinks = drinkProducts;
    let topRotis = rotiProducts;

    if (topDrinks.length < 3) {
      const drinkIds = await prisma.product.findMany({
        where: { category: { type: 'DRINK' } },
        select: { id: true },
      });
      const drinkTopItems = await prisma.orderItem.groupBy({
        by: ['productId'],
        where: { orderId: { in: paidIds }, productId: { in: drinkIds.map((d) => d.id) } },
        _sum: { quantity: true, subtotal: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      });
      topDrinks = await Promise.all(
        drinkTopItems.map(async (item) => {
          const product = await prisma.product.findUnique({ where: { id: item.productId } });
          return {
            id: item.productId,
            name: product?.name || '',
            categoryType: 'DRINK',
            totalQty: item._sum.quantity || 0,
            totalRevenue: item._sum.subtotal || 0,
          };
        })
      );
    }

    if (topRotis.length < 3) {
      const rotiIds = await prisma.product.findMany({
        where: { category: { type: 'ROTI' } },
        select: { id: true },
      });
      const rotiTopItems = await prisma.orderItem.groupBy({
        by: ['productId'],
        where: { orderId: { in: paidIds }, productId: { in: rotiIds.map((r) => r.id) } },
        _sum: { quantity: true, subtotal: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      });
      topRotis = await Promise.all(
        rotiTopItems.map(async (item) => {
          const product = await prisma.product.findUnique({ where: { id: item.productId } });
          return {
            id: item.productId,
            name: product?.name || '',
            categoryType: 'ROTI',
            totalQty: item._sum.quantity || 0,
            totalRevenue: item._sum.subtotal || 0,
          };
        })
      );
    }

    // Recent orders
    const recentOrders = await prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: { include: { product: true } },
      },
    });

    return NextResponse.json({
      totalOrders,
      paidOrders,
      unpaidOrders,
      pendingVerificationOrders,
      failedOrders,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      cashRevenue: cashRevenue._sum.totalAmount || 0,
      transferRevenue: transferRevenue._sum.totalAmount || 0,
      todayRevenue: todayRevenue._sum.totalAmount || 0,
      monthlyRevenue: monthlyRevenue._sum.totalAmount || 0,
      totalProducts,
      totalUsers,
      topProducts,
      topDrinks,
      topRotis,
      recentOrders,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลสรุป' },
      { status: 500 }
    );
  }
}
