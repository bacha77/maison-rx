import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';

// GET /api/admin/stats - Get admin dashboard stats
export async function GET(request: Request) {
    try {
        const token = getTokenFromHeader(request.headers.get('Authorization'));
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload || payload.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const [
            totalPharmacies,
            totalDrivers,
            totalOrders,
            ordersToday,
            deliveriesCompleted,
        ] = await Promise.all([
            prisma.pharmacy.count(),
            prisma.user.count({ where: { role: 'driver' } }),
            prisma.order.count(),
            prisma.order.count({ where: { createdAt: { gte: today } } }),
            prisma.order.count({ where: { status: 'delivered', updatedAt: { gte: today } } }),
        ]);

        // Calculate delivery rate (mock for now)
        const deliveryRate = totalOrders > 0 ? Math.round((deliveriesCompleted / Math.max(ordersToday, 1)) * 100) : 99;

        return NextResponse.json({
            totalPharmacies,
            totalDrivers,
            totalOrders,
            ordersToday,
            deliveriesCompleted,
            deliveryRate: Math.min(deliveryRate, 100),
        });
    } catch (error) {
        console.error('Error fetching admin stats:', error);
        return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
    }
}
