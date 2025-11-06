import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { subDays } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '7');

    const startDate = subDays(new Date(), days);

    const messagesByChannel = await prisma.message.groupBy({
      by: ['channel'],
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      _count: {
        id: true,
      },
    });

    const avgResponseTime = await prisma.$queryRaw<Array>`
      SELECT AVG(EXTRACT(EPOCH FROM (reply.created_at - original.created_at))) as avg
      FROM "Message" original
      JOIN "Message" reply ON reply.contact_id = original.contact_id
      WHERE original.direction = 'inbound'
        AND reply.direction = 'outbound'
        AND reply.created_at > original.created_at
        AND original.created_at >= ${startDate}
      LIMIT 1000
    `;

    const deliveryRates = await prisma.message.groupBy({
      by: ['channel', 'status'],
      where: {
        direction: 'outbound',
        createdAt: {
          gte: startDate,
        },
      },
      _count: {
        id: true,
      },
    });

    const topContacts = await prisma.message.groupBy({
      by: ['contactId'],
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 10,
    });

    const contactIds = topContacts.map((c) => c.contactId);
    const contacts = await prisma.contact.findMany({
      where: {
        id: {
          in: contactIds,
        },
      },
      select: {
        id: true,
        name: true,
        phone: true,
      },
    });

    const topContactsWithNames = topContacts.map((tc) => ({
      ...tc,
      contact: contacts.find((c) => c.id === tc.contactId),
    }));

    return NextResponse.json({
      messagesByChannel,
      avgResponseTimeSeconds: avgResponseTime[0]?.avg || 0,
      deliveryRates,
      topContacts: topContactsWithNames,
    });
  } catch (error) {
    console.error('GET /api/analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}