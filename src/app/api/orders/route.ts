import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';

// GET /api/orders - List orders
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

        const url = new URL(request.url);
        const limit = parseInt(url.searchParams.get('limit') || '50');

        let orders;
        let stats = { pending: 0, ready: 0, inTransit: 0, delivered: 0 };

        if (payload.role === 'pharmacy') {
            // Get pharmacy for this user
            const pharmacy = await prisma.pharmacy.findUnique({
                where: { userId: payload.userId },
            });

            if (!pharmacy) {
                return NextResponse.json({ orders: [], stats });
            }

            orders = await prisma.order.findMany({
                where: { pharmacyId: pharmacy.id },
                orderBy: { createdAt: 'desc' },
                take: limit,
            });

            // Calculate stats
            const allOrders = await prisma.order.findMany({
                where: { pharmacyId: pharmacy.id },
                select: { status: true },
            });

            stats = {
                pending: allOrders.filter(o => o.status === 'pending').length,
                ready: allOrders.filter(o => o.status === 'ready').length,
                inTransit: allOrders.filter(o => ['assigned', 'picked_up', 'in_transit'].includes(o.status)).length,
                delivered: allOrders.filter(o => o.status === 'delivered').length,
            };
        } else if (payload.role === 'driver') {
            orders = await prisma.order.findMany({
                where: { driverId: payload.userId },
                orderBy: { createdAt: 'desc' },
                take: limit,
            });
        } else {
            // Admin - get all orders
            orders = await prisma.order.findMany({
                orderBy: { createdAt: 'desc' },
                take: limit,
            });
        }

        return NextResponse.json({ orders, stats });
    } catch (error) {
        console.error('Error fetching orders:', error);
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
    }
}

// POST /api/orders - Create new order
export async function POST(request: Request) {
    try {
        const token = getTokenFromHeader(request.headers.get('Authorization'));
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload || payload.role !== 'pharmacy') {
            return NextResponse.json({ error: 'Only pharmacies can create orders' }, { status: 403 });
        }

        const body = await request.json();
        const {
            patientName,
            patientDOB,
            patientPhone,
            medication,
            instructions,
            address,
            city,
            state,
            zipCode,
            priority,
            scheduledDate,
            notes,
        } = body;

        // Validate required fields
        if (!patientName || !patientDOB || !medication || !address || !city || !state || !zipCode) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Get pharmacy for this user
        const pharmacy = await prisma.pharmacy.findUnique({
            where: { userId: payload.userId },
        });

        if (!pharmacy) {
            return NextResponse.json({ error: 'Pharmacy not found' }, { status: 404 });
        }

        // Create order
        const order = await prisma.order.create({
            data: {
                patientName,
                patientDOB,
                patientPhone: patientPhone || null,
                medication,
                instructions: instructions || null,
                address,
                city,
                state,
                zipCode,
                priority: priority || 'standard',
                scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
                notes: notes || null,
                pharmacyId: pharmacy.id,
                status: 'pending',
            },
        });

        // Create audit log
        await prisma.auditLog.create({
            data: {
                userId: payload.userId,
                action: 'ORDER_CREATED',
                entity: 'order',
                entityId: order.id,
                details: JSON.stringify({ patientName, medication }),
            },
        });

        return NextResponse.json({ message: 'Order created', order });
    } catch (error) {
        console.error('Error creating order:', error);
        return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }
}
