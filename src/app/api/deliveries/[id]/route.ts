import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';

// GET /api/deliveries/[id] - Get delivery details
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

        // Try to find by order ID first
        const order = await prisma.order.findUnique({
            where: { id: params.id },
            include: { delivery: true },
        });

        if (!order) {
            return NextResponse.json({ error: 'Delivery not found' }, { status: 404 });
        }

        const delivery = {
            id: order.id,
            patientName: order.patientName,
            patientDOB: order.patientDOB,
            medication: order.medication,
            address: order.address,
            city: order.city,
            state: order.state,
            zipCode: order.zipCode,
            notes: order.notes,
        };

        return NextResponse.json({ delivery });
    } catch (error) {
        console.error('Error fetching delivery:', error);
        return NextResponse.json({ error: 'Failed to fetch delivery' }, { status: 500 });
    }
}

// PATCH /api/deliveries/[id] - Update delivery status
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
        const { status } = body;

        // Update order status
        const order = await prisma.order.update({
            where: { id: params.id },
            data: { status },
        });

        // Update delivery record if exists
        const delivery = await prisma.delivery.findUnique({
            where: { orderId: params.id },
        });

        if (delivery) {
            await prisma.delivery.update({
                where: { id: delivery.id },
                data: { status },
            });
        }

        // Create audit log
        await prisma.auditLog.create({
            data: {
                userId: payload.userId,
                action: 'DELIVERY_STATUS_UPDATED',
                entity: 'delivery',
                entityId: params.id,
                details: JSON.stringify({ status }),
            },
        });

        return NextResponse.json({ message: 'Delivery updated' });
    } catch (error) {
        console.error('Error updating delivery:', error);
        return NextResponse.json({ error: 'Failed to update delivery' }, { status: 500 });
    }
}
