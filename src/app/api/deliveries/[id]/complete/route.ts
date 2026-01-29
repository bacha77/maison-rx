import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';

// POST /api/deliveries/[id]/complete - Complete delivery with signature
export async function POST(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const token = getTokenFromHeader(request.headers.get('Authorization'));
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload || payload.role !== 'driver') {
            return NextResponse.json({ error: 'Only drivers can complete deliveries' }, { status: 403 });
        }

        const body = await request.json();
        const { signature, dobVerified, photoProof, gpsLat, gpsLng } = body;

        if (!signature || !dobVerified) {
            return NextResponse.json({ error: 'Signature and DOB verification required' }, { status: 400 });
        }

        // Update order status to delivered
        await prisma.order.update({
            where: { id: params.id },
            data: { status: 'delivered' },
        });

        // Update or create delivery record
        const existingDelivery = await prisma.delivery.findUnique({
            where: { orderId: params.id },
        });

        if (existingDelivery) {
            await prisma.delivery.update({
                where: { id: existingDelivery.id },
                data: {
                    status: 'completed',
                    signature,
                    dobVerified,
                    photoProof: photoProof || null,
                    deliveryLat: gpsLat || null,
                    deliveryLng: gpsLng || null,
                    deliveryTime: new Date(),
                },
            });
        } else {
            await prisma.delivery.create({
                data: {
                    orderId: params.id,
                    status: 'completed',
                    signature,
                    dobVerified,
                    photoProof: photoProof || null,
                    deliveryLat: gpsLat || null,
                    deliveryLng: gpsLng || null,
                    deliveryTime: new Date(),
                },
            });
        }

        // Create audit log
        await prisma.auditLog.create({
            data: {
                userId: payload.userId,
                action: 'DELIVERY_COMPLETED',
                entity: 'delivery',
                entityId: params.id,
                details: JSON.stringify({ dobVerified, hasSignature: !!signature }),
            },
        });

        return NextResponse.json({ message: 'Delivery completed successfully' });
    } catch (error) {
        console.error('Error completing delivery:', error);
        return NextResponse.json({ error: 'Failed to complete delivery' }, { status: 500 });
    }
}
