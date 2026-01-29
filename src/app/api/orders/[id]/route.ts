import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';

// GET /api/orders/[id] - Get order details
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const token = getTokenFromHeader(request.headers.get('Authorization'));
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
        }

        const order = await prisma.order.findUnique({
            where: { id: params.id },
            include: {
                pharmacy: true,
                delivery: true,
            },
        });

        if (!order) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        return NextResponse.json({ order });
    } catch (error) {
        console.error('Error fetching order:', error);
        return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
    }
}

// PATCH /api/orders/[id] - Update order status
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const token = getTokenFromHeader(request.headers.get('Authorization'));
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
        }

        const body = await request.json();
        const { status, driverId } = body;

        const order = await prisma.order.findUnique({
            where: { id: params.id },
        });

        if (!order) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        // Update order
        const updatedOrder = await prisma.order.update({
            where: { id: params.id },
            data: {
                ...(status && { status }),
                ...(driverId && { driverId }),
            },
        });

        // If status is 'ready', create a delivery record
        if (status === 'ready' && !order.delivery) {
            await prisma.delivery.create({
                data: {
                    orderId: order.id,
                    status: 'pending',
                },
            });
        }

        // Create audit log
        await prisma.auditLog.create({
            data: {
                userId: payload.userId,
                action: 'ORDER_UPDATED',
                entity: 'order',
                entityId: order.id,
                details: JSON.stringify({ status, previousStatus: order.status }),
            },
        });

        return NextResponse.json({ message: 'Order updated', order: updatedOrder });
    } catch (error) {
        console.error('Error updating order:', error);
        return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
    }
}

// DELETE /api/orders/[id] - Cancel order
export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const token = getTokenFromHeader(request.headers.get('Authorization'));
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
        }

        const order = await prisma.order.update({
            where: { id: params.id },
            data: { status: 'cancelled' },
        });

        // Create audit log
        await prisma.auditLog.create({
            data: {
                userId: payload.userId,
                action: 'ORDER_CANCELLED',
                entity: 'order',
                entityId: order.id,
            },
        });

        return NextResponse.json({ message: 'Order cancelled' });
    } catch (error) {
        console.error('Error cancelling order:', error);
        return NextResponse.json({ error: 'Failed to cancel order' }, { status: 500 });
    }
}
