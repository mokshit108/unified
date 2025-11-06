import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';

const createContactSchema = z.object({
  name: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  whatsapp: z.string().optional(),
  twitter: z.string().optional(),
  facebook: z.string().optional(),
  tags: z.array(z.string()).default([]),
  metadata: z.record(z.any()).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');

    const contacts = await prisma.contact.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: {
        _count: {
          select: { messages: true },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            createdAt: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    const formatted = contacts.map((contact) => ({
      ...contact,
      messageCount: contact._count.messages,
      lastMessageAt: contact.messages[0]?.createdAt,
      _count: undefined,
      messages: undefined,
    }));

    return NextResponse.json({ contacts: formatted });
  } catch (error) {
    console.error('GET /api/contacts error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contacts' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createContactSchema.parse(body);

    if (validated.phone || validated.email) {
      const existing = await prisma.contact.findFirst({
        where: {
          OR: [
            ...(validated.phone ? [{ phone: validated.phone }] : []),
            ...(validated.email ? [{ email: validated.email }] : []),
          ],
        },
      });

      if (existing) {
        return NextResponse.json(
          { error: 'Contact with this phone or email already exists' },
          { status: 409 }
        );
      }
    }

    const contact = await prisma.contact.create({
      data: validated,
    });

    return NextResponse.json({ contact }, { status: 201 });
  } catch (error) {
    console.error('POST /api/contacts error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create contact' },
      { status: 500 }
    );
  }
}