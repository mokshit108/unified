import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { createSender } from '@/lib/integrations';
import { Channel } from '@/types';

const sendMessageSchema = z.object({
  contactId: z.string(),
  channel: z.enum(['sms', 'whatsapp', 'email', 'twitter', 'facebook']),
  body: z.string().min(1),
  scheduledFor: z.string().datetime().optional(),
  metadata: z.record(z.any()).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const contactId = searchParams.get('contactId');
    const channel = searchParams.get('channel');
    const status = searchParams.get('status');

    const messages = await prisma.message.findMany({
      where: {
        ...(contactId && { contactId }),
        ...(channel && { channel }),
        ...(status && { status }),
      },
      include: {
        contact: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 100,
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('GET /api/messages error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = sendMessageSchema.parse(body);

    if (validated.scheduledFor) {
      const message = await prisma.message.create({
        data: {
          contactId: validated.contactId,
          channel: validated.channel,
          direction: 'outbound',
          body: validated.body,
          status: 'scheduled',
          scheduledFor: new Date(validated.scheduledFor),
          metadata: validated.metadata,
        },
      });

      return NextResponse.json({
        success: true,
        message: 'Message scheduled',
        messageId: message.id,
      });
    }

    const sender = createSender(validated.channel as Channel);
    const result = await sender.send({
      contactId: validated.contactId,
      channel: validated.channel as Channel,
      body: validated.body,
      metadata: validated.metadata,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      messageId: result.messageId,
    });
  } catch (error) {
    console.error('POST /api/messages error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}