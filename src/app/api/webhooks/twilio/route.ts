import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { validateTwilioSignature } from '@/lib/twilio';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const params: Record = {};
    
    formData.forEach((value, key) => {
      params[key] = value.toString();
    });

    const signature = request.headers.get('x-twilio-signature') || '';
    const url = request.url;
    
    if (process.env.NODE_ENV === 'production') {
      const isValid = validateTwilioSignature(signature, url, params);
      if (!isValid) {
        return NextResponse.json(
          { error: 'Invalid signature' },
          { status: 403 }
        );
      }
    }

    const {
      From: from,
      To: to,
      Body: body,
      MessageSid: messageSid,
      NumMedia: numMedia,
      MediaUrl0: mediaUrl,
    } = params;

    const channel = from.startsWith('whatsapp:') ? 'whatsapp' : 'sms';
    const phoneNumber = from.replace('whatsapp:', '');

    let contact = await prisma.contact.findFirst({
      where: {
        OR: [
          { phone: phoneNumber },
          { whatsapp: phoneNumber },
        ],
      },
    });

    if (!contact) {
      contact = await prisma.contact.create({
        data: {
          phone: channel === 'sms' ? phoneNumber : undefined,
          whatsapp: channel === 'whatsapp' ? phoneNumber : undefined,
          name: phoneNumber,
        },
      });
    }

    await prisma.message.create({
      data: {
        contactId: contact.id,
        channel,
        direction: 'inbound',
        body: body || '',
        status: 'delivered',
        metadata: {
          sid: messageSid,
          from,
          to,
          numMedia: parseInt(numMedia || '0'),
          mediaUrl,
        },
        sentAt: new Date(),
      },
    });

    await prisma.analytics.create({
      data: {
        channel,
        metric: 'inbound_message',
        value: 1,
      },
    });

    return new NextResponse(
      '',
      {
        status: 200,
        headers: {
          'Content-Type': 'text/xml',
        },
      }
    );
  } catch (error) {
    console.error('Twilio webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}