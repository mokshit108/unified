import { Channel, SendMessagePayload } from '@/types';
import { sendSMS, sendWhatsApp } from './twilio';
import prisma from './prisma';
import sgMail from '@sendgrid/mail';

interface ChannelSender {
  send(payload: SendMessagePayload): Promise;
}

class SMSSender implements ChannelSender {
  async send(payload: SendMessagePayload) {
    try {
      const contact = await prisma.contact.findUnique({
        where: { id: payload.contactId },
      });

      if (!contact?.phone) {
        return { success: false, error: 'Contact has no phone number' };
      }

      const twilioMessage = await sendSMS(
        contact.phone,
        payload.body,
        payload.metadata?.mediaUrl
      );

      const message = await prisma.message.create({
        data: {
          contactId: payload.contactId,
          channel: 'sms',
          direction: 'outbound',
          body: payload.body,
          status: 'sent',
          metadata: { sid: twilioMessage.sid },
          scheduledFor: payload.scheduledFor,
          sentAt: new Date(),
        },
      });

      return { success: true, messageId: message.id };
    } catch (error) {
      console.error('SMS send error:', error);
      return { success: false, error: String(error) };
    }
  }
}

class WhatsAppSender implements ChannelSender {
  async send(payload: SendMessagePayload) {
    try {
      const contact = await prisma.contact.findUnique({
        where: { id: payload.contactId },
      });

      const phone = contact?.whatsapp || contact?.phone;
      if (!phone) {
        return { success: false, error: 'Contact has no WhatsApp number' };
      }

      const twilioMessage = await sendWhatsApp(
        phone,
        payload.body,
        payload.metadata?.mediaUrl
      );

      const message = await prisma.message.create({
        data: {
          contactId: payload.contactId,
          channel: 'whatsapp',
          direction: 'outbound',
          body: payload.body,
          status: 'sent',
          metadata: { sid: twilioMessage.sid },
          scheduledFor: payload.scheduledFor,
          sentAt: new Date(),
        },
      });

      return { success: true, messageId: message.id };
    } catch (error) {
      console.error('WhatsApp send error:', error);
      return { success: false, error: String(error) };
    }
  }
}

class EmailSender implements ChannelSender {
  async send(payload: SendMessagePayload) {
    try {
      if (!process.env.SENDGRID_API_KEY) {
        throw new Error('SendGrid API key not configured');
      }
      sgMail.setApiKey(process.env.SENDGRID_API_KEY);

      const contact = await prisma.contact.findUnique({
        where: { id: payload.contactId },
      });

      if (!contact?.email) {
        return { success: false, error: 'Contact has no email address' };
      }
      const from = process.env.SENDGRID_FROM_EMAIL || 'no-reply@example.com';
      const msg = {
        to: contact.email,
        from,
        subject: payload.metadata?.subject || 'Message from Unified Inbox',
        text: payload.body,
        html: `<p>${payload.body}</p>`,
      };
      const sgResponse = await sgMail.send(msg);
      const message = await prisma.message.create({
        data: {
          contactId: payload.contactId,
          channel: 'email',
          direction: 'outbound',
          body: payload.body,
          status: 'sent',
          metadata: { sgResponse: sgResponse[0]?.statusCode },
          scheduledFor: payload.scheduledFor,
          sentAt: new Date(),
        },
      });
      return { success: true, messageId: message.id };
    } catch (error) {
      console.error('Email send error:', error);
      return { success: false, error: String(error) };
    }
  }
}

export function createSender(channel: Channel): ChannelSender {
  switch (channel) {
    case 'sms':
      return new SMSSender();
    case 'whatsapp':
      return new WhatsAppSender();
    case 'email':
      return new EmailSender();
    default:
      throw new Error(`Unsupported channel: ${channel}`);
  }
}

export async function processScheduledMessages() {
  const now = new Date();
  
  const scheduled = await prisma.message.findMany({
    where: {
      status: 'scheduled',
      scheduledFor: {
        lte: now,
      },
    },
    include: {
      contact: true,
    },
  });

  for (const msg of scheduled) {
    const sender = createSender(msg.channel as Channel);
    const result = await sender.send({
      contactId: msg.contactId,
      channel: msg.channel as Channel,
      body: msg.body,
      metadata: msg.metadata as any,
    });

    if (result.success) {
      await prisma.message.update({
        where: { id: msg.id },
        data: { status: 'sent', sentAt: now },
      });
    } else {
      await prisma.message.update({
        where: { id: msg.id },
        data: { status: 'failed', metadata: { error: result.error } },
      });
    }
  }
}