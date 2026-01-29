import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';

// GET /api/deliveries - List deliveries for driver
export async function GET(request: Request) {
    try {
        const token = getTokenFromHeader(request.headers.get('Authorization'));
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
        }

        let deliveries;
        let stats = { assigned: 0, inProgress: 0, completed: 0 };

        if (payload.role === 'driver') {
            // Get orders assigned to this driver
            const orders = await prisma.order.findMany({
                where: {
                    driverId: payload.userId,
                    status: { notIn: ['delivered', 'cancelled'] },
                },
                orderBy: [
                    { priority: 'desc' },
                    { createdAt: 'asc' },
                ],
            });

            deliveries = orders.map(order => ({
                id: order.id,
                orderId: order.id,
                patientName: order.patientName,
                medication: order.medication,
                address: order.address,
                city: order.city,
                state: order.state,
                status: order.status,
                priority: order.priority,
            }));

            // Calculate stats
            const allDriverOrders = await prisma.order.findMany({
                where: { driverId: payload.userId },
                select: { status: true, createdAt: true },
            });

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            stats = {
                assigned: allDriverOrders.filter(o => o.status === 'assigned').length,
                inProgress: allDriverOrders.filter(o => ['picked_up', 'in_transit', 'arrived'].includes(o.status)).length,
                completed: allDriverOrders.filter(o => o.status === 'delivered' && o.createdAt >= today).length,
            };
        } else {
            // Admin can see all deliveries
            const allDeliveries = await prisma.delivery.findMany({
                include: { order: true },
                orderBy: { createdAt: 'desc' },
                take: 100,
            });

            deliveries = allDeliveries.map(d => ({
                id: d.id,
                orderId: d.orderId,
                patientName: d.order.patientName,
                medication: d.order.medication,
                address: d.order.address,
                city: d.order.city,
                state: d.order.state,
                status: d.status,
                priority: d.order.priority,
            }));
        }

        return NextResponse.json({ deliveries, stats });
    } catch (error) {
        console.error('Error fetching deliveries:', error);
        return NextResponse.json({ error: 'Failed to fetch deliveries' }, { status: 500 });
    }
}
