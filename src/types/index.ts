export type Channel = 'sms' | 'whatsapp' | 'email' | 'twitter' | 'facebook';

export type MessageDirection = 'inbound' | 'outbound';

export type MessageStatus = 'sent' | 'delivered' | 'read' | 'failed' | 'scheduled';

export type UserRole = 'viewer' | 'editor' | 'admin';

export interface UnifiedMessage {
  id: string;
  contactId: string;
  contactName?: string;
  channel: Channel;
  direction: MessageDirection;
  body: string;
  status: MessageStatus;
  metadata?: Record;
  scheduledFor?: Date;
  sentAt?: Date;
  createdAt: Date;
}

export interface ContactProfile {
  id: string;
  name?: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
  twitter?: string;
  facebook?: string;
  tags: string[];
  metadata?: Record;
  messageCount: number;
  lastMessageAt?: Date;
}

export interface SendMessagePayload {
  contactId: string;
  channel: Channel;
  body: string;
  scheduledFor?: Date;
  metadata?: Record;
}

export interface AnalyticsMetric {
  channel: Channel;
  metric: string;
  value: number;
  date: Date;
}

export interface NoteData {
  id: string;
  contactId: string;
  userId: string;
  userName?: string;
  content: string;
  isPrivate: boolean;
  mentions: string[];
  createdAt: Date;
  updatedAt: Date;
}