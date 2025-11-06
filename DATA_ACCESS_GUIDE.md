# Data Access Guide

This guide explains how to access all data from the Unified Inbox application through the available API endpoints.

## Table of Contents
- [API Base URL](#api-base-url)
- [Authentication](#authentication)
- [Contacts API](#contacts-api)
- [Messages API](#messages-api)
- [Analytics API](#analytics-api)
- [Example Code](#example-code)

---

## API Base URL

All API endpoints are prefixed with `/api`:
- Development: `http://localhost:3000/api`
- Production: `https://your-domain.com/api`

---

## Authentication

Before accessing protected endpoints, you need to authenticate. The application uses session-based authentication.

### Sign Up
```javascript
POST /api/auth/sign-up
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "yourpassword",
  "name": "John Doe"  // Optional
}
```

### Sign In
```javascript
POST /api/auth/sign-in
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

### Sign Out
```javascript
POST /api/auth/sign-out
```

---

## Contacts API

### Get All Contacts

**Endpoint:** `GET /api/contacts`

**Query Parameters:**
- `search` (optional): Search by name, phone, or email

**Example Request:**
```javascript
// Get all contacts
fetch('/api/contacts')
  .then(res => res.json())
  .then(data => console.log(data.contacts));

// Search contacts
fetch('/api/contacts?search=john')
  .then(res => res.json())
  .then(data => console.log(data.contacts));
```

**Response:**
```json
{
  "contacts": [
    {
      "id": "contact-id",
      "name": "John Doe",
      "phone": "+1234567890",
      "email": "john@example.com",
      "whatsapp": "+1234567890",
      "twitter": "@johndoe",
      "facebook": "johndoe",
      "tags": ["VIP", "Customer"],
      "metadata": {},
      "messageCount": 15,
      "lastMessageAt": "2024-01-15T10:30:00Z",
      "createdAt": "2024-01-01T08:00:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Create a Contact

**Endpoint:** `POST /api/contacts`

**Request Body:**
```json
{
  "name": "Jane Smith",
  "phone": "+1234567890",
  "email": "jane@example.com",
  "whatsapp": "+1234567890",
  "twitter": "@janesmith",
  "facebook": "janesmith",
  "tags": ["New Customer"],
  "metadata": {
    "customField": "value"
  }
}
```

**Example:**
```javascript
fetch('/api/contacts', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'Jane Smith',
    phone: '+1234567890',
    email: 'jane@example.com',
    tags: ['New Customer']
  })
})
  .then(res => res.json())
  .then(data => console.log(data.contact));
```

---

## Messages API

### Get All Messages

**Endpoint:** `GET /api/messages`

**Query Parameters:**
- `contactId` (optional): Filter by contact ID
- `channel` (optional): Filter by channel (sms, whatsapp, email, twitter, facebook)
- `status` (optional): Filter by status (sent, delivered, read, failed, scheduled)

**Example Requests:**
```javascript
// Get all messages
fetch('/api/messages')
  .then(res => res.json())
  .then(data => console.log(data.messages));

// Get messages for a specific contact
fetch('/api/messages?contactId=contact-id-123')
  .then(res => res.json())
  .then(data => console.log(data.messages));

// Get SMS messages only
fetch('/api/messages?channel=sms')
  .then(res => res.json())
  .then(data => console.log(data.messages));

// Get failed messages
fetch('/api/messages?status=failed')
  .then(res => res.json())
  .then(data => console.log(data.messages));
```

**Response:**
```json
{
  "messages": [
    {
      "id": "message-id",
      "contactId": "contact-id",
      "channel": "sms",
      "direction": "inbound",
      "body": "Hello, I need help!",
      "status": "delivered",
      "metadata": {},
      "scheduledFor": null,
      "sentAt": "2024-01-15T10:30:00Z",
      "createdAt": "2024-01-15T10:30:00Z",
      "contact": {
        "id": "contact-id",
        "name": "John Doe",
        "phone": "+1234567890",
        "email": "john@example.com"
      },
      "user": {
        "id": "user-id",
        "name": "Agent Name"
      }
    }
  ]
}
```

### Send a Message

**Endpoint:** `POST /api/messages`

**Request Body:**
```json
{
  "contactId": "contact-id",
  "channel": "sms",
  "body": "Hello! How can I help you?",
  "scheduledFor": "2024-01-16T10:00:00Z",  // Optional - ISO datetime string
  "metadata": {  // Optional
    "campaignId": "campaign-123"
  }
}
```

**Available Channels:**
- `sms`
- `whatsapp`
- `email`
- `twitter`
- `facebook`

**Example:**
```javascript
// Send immediately
fetch('/api/messages', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    contactId: 'contact-id-123',
    channel: 'sms',
    body: 'Hello! How can I help you?'
  })
})
  .then(res => res.json())
  .then(data => console.log(data));

// Schedule a message
fetch('/api/messages', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    contactId: 'contact-id-123',
    channel: 'whatsapp',
    body: 'Reminder: Your appointment is tomorrow!',
    scheduledFor: '2024-01-16T10:00:00Z'
  })
})
  .then(res => res.json())
  .then(data => console.log(data));
```

---

## Analytics API

### Get Analytics Data

**Endpoint:** `GET /api/analytics`

**Query Parameters:**
- `days` (optional): Number of days to analyze (default: 7). Options: 7, 30, 90

**Example Requests:**
```javascript
// Last 7 days (default)
fetch('/api/analytics')
  .then(res => res.json())
  .then(data => console.log(data));

// Last 30 days
fetch('/api/analytics?days=30')
  .then(res => res.json())
  .then(data => console.log(data));

// Last 90 days
fetch('/api/analytics?days=90')
  .then(res => res.json())
  .then(data => console.log(data));
```

**Response:**
```json
{
  "messagesByChannel": [
    {
      "channel": "sms",
      "_count": {
        "id": 150
      }
    },
    {
      "channel": "whatsapp",
      "_count": {
        "id": 75
      }
    },
    {
      "channel": "email",
      "_count": {
        "id": 50
      }
    }
  ],
  "avgResponseTimeSeconds": 1800,
  "deliveryRates": [
    {
      "channel": "sms",
      "status": "delivered",
      "_count": {
        "id": 145
      }
    },
    {
      "channel": "sms",
      "status": "failed",
      "_count": {
        "id": 5
      }
    }
  ],
  "topContacts": [
    {
      "contactId": "contact-id-1",
      "_count": {
        "id": 25
      },
      "contact": {
        "id": "contact-id-1",
        "name": "John Doe",
        "phone": "+1234567890"
      }
    }
  ]
}
```

**Response Fields Explained:**
- `messagesByChannel`: Count of messages grouped by channel
- `avgResponseTimeSeconds`: Average response time in seconds (time between inbound and outbound messages)
- `deliveryRates`: Message counts grouped by channel and status
- `topContacts`: Top 10 contacts with most messages

---

## Example Code

### Complete Data Fetching Example (JavaScript/TypeScript)

```typescript
// Types
interface Contact {
  id: string;
  name?: string;
  phone?: string;
  email?: string;
  messageCount: number;
  lastMessageAt?: string;
}

interface Message {
  id: string;
  contactId: string;
  channel: string;
  direction: 'inbound' | 'outbound';
  body: string;
  status: string;
  sentAt?: string;
  createdAt: string;
}

interface Analytics {
  messagesByChannel: Array<{ channel: string; _count: { id: number } }>;
  avgResponseTimeSeconds: number;
  deliveryRates: Array<{ channel: string; status: string; _count: { id: number } }>;
  topContacts: Array<{ contactId: string; _count: { id: number }; contact?: { name?: string; phone?: string } }>;
}

// Fetch all contacts
async function getAllContacts(): Promise<Contact[]> {
  const response = await fetch('/api/contacts');
  const data = await response.json();
  return data.contacts;
}

// Search contacts
async function searchContacts(query: string): Promise<Contact[]> {
  const response = await fetch(`/api/contacts?search=${encodeURIComponent(query)}`);
  const data = await response.json();
  return data.contacts;
}

// Get messages for a contact
async function getContactMessages(contactId: string): Promise<Message[]> {
  const response = await fetch(`/api/messages?contactId=${contactId}`);
  const data = await response.json();
  return data.messages;
}

// Get all messages
async function getAllMessages(filters?: {
  channel?: string;
  status?: string;
}): Promise<Message[]> {
  const params = new URLSearchParams();
  if (filters?.channel) params.append('channel', filters.channel);
  if (filters?.status) params.append('status', filters.status);
  
  const response = await fetch(`/api/messages?${params}`);
  const data = await response.json();
  return data.messages;
}

// Send a message
async function sendMessage(
  contactId: string,
  channel: string,
  body: string,
  scheduledFor?: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const payload: any = { contactId, channel, body };
  if (scheduledFor) payload.scheduledFor = scheduledFor;
  
  const response = await fetch('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return await response.json();
}

// Get analytics
async function getAnalytics(days: number = 7): Promise<Analytics> {
  const response = await fetch(`/api/analytics?days=${days}`);
  return await response.json();
}

// Usage examples
async function exampleUsage() {
  // Get all contacts
  const contacts = await getAllContacts();
  console.log('All contacts:', contacts);
  
  // Search for a contact
  const searchResults = await searchContacts('john');
  console.log('Search results:', searchResults);
  
  // Get messages for first contact
  if (contacts.length > 0) {
    const messages = await getContactMessages(contacts[0].id);
    console.log('Messages:', messages);
  }
  
  // Get all SMS messages
  const smsMessages = await getAllMessages({ channel: 'sms' });
  console.log('SMS messages:', smsMessages);
  
  // Get analytics for last 30 days
  const analytics = await getAnalytics(30);
  console.log('Analytics:', analytics);
  
  // Send a message
  if (contacts.length > 0) {
    const result = await sendMessage(
      contacts[0].id,
      'sms',
      'Hello! This is a test message.'
    );
    console.log('Send result:', result);
  }
}
```

### Using with React Hooks

```typescript
import { useState, useEffect } from 'react';

function useContacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchContacts() {
      try {
        setLoading(true);
        const data = await getAllContacts();
        setContacts(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch contacts');
      } finally {
        setLoading(false);
      }
    }

    fetchContacts();
    // Refresh every 5 seconds
    const interval = setInterval(fetchContacts, 5000);
    return () => clearInterval(interval);
  }, []);

  return { contacts, loading, error };
}

function useMessages(contactId?: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!contactId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    async function fetchMessages() {
      try {
        setLoading(true);
        const data = await getContactMessages(contactId);
        setMessages(data);
      } catch (err) {
        console.error('Failed to fetch messages:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [contactId]);

  return { messages, loading };
}

function useAnalytics(days: number = 7) {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const data = await getAnalytics(days);
        setAnalytics(data);
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, [days]);

  return { analytics, loading };
}
```

---

## Error Handling

All API endpoints return standard HTTP status codes:

- `200`: Success
- `201`: Created (for POST requests)
- `400`: Bad Request (invalid input)
- `401`: Unauthorized (not authenticated)
- `404`: Not Found
- `409`: Conflict (e.g., duplicate contact)
- `500`: Internal Server Error

**Error Response Format:**
```json
{
  "error": "Error message here",
  "details": {}  // Optional, may contain validation errors
}
```

**Example Error Handling:**
```typescript
async function safeFetch(url: string, options?: RequestInit) {
  try {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}
```

---

## Rate Limiting & Best Practices

1. **Polling Interval**: When polling for updates, use reasonable intervals (3-5 seconds minimum)
2. **Error Handling**: Always handle errors gracefully
3. **Loading States**: Show loading indicators during API calls
4. **Caching**: Consider caching data client-side to reduce API calls
5. **Debouncing**: Debounce search inputs to avoid excessive API calls

---

## Webhook Integration

### Twilio Webhook

The application accepts webhooks from Twilio at:
```
POST /api/webhooks/twilio
```

Configure this URL in your Twilio console to receive incoming messages automatically.

---

## Additional Resources

- **Frontend Components**: See `src/components/` for React component examples
- **API Routes**: See `src/app/api/` for API implementation details
- **Database Schema**: See `prisma/schema.prisma` for data models

---

## Support

For questions or issues, please check:
1. API route implementations in `src/app/api/`
2. Type definitions in `src/types/index.ts`
3. Database schema in `prisma/schema.prisma`
