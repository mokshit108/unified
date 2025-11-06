'use client';

import { useState, useEffect } from 'react';
import { Send, Clock, MessageSquare } from 'lucide-react';
import { Channel, UnifiedMessage } from '@/types';
import { formatDistanceToNow } from 'date-fns';

interface ComposerProps {
  contactId: string;
  contactName?: string;
}

export default function Composer({ contactId, contactName }: ComposerProps) {
  const [messages, setMessages] = useState<UnifiedMessage[]>([]);
  const [body, setBody] = useState('');
  const [channel, setChannel] = useState<Channel>('sms');
  const [scheduling, setScheduling] = useState(false);
  const [scheduledFor, setScheduledFor] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [contactId]);

  async function fetchMessages() {
    try {
      const res = await fetch(`/api/messages?contactId=${contactId}`);
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSend() {
    if (!body.trim()) return;
    setSending(true);

    try {
      const payload = {
        contactId,
        channel,
        body,
        ...(scheduling && scheduledFor && { scheduledFor }),
      };

      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setBody('');
        setScheduling(false);
        setScheduledFor('');
        fetchMessages();
      } else {
        const error = await res.json();
        alert(`Failed to send: ${error.error}`);
      }
    } catch (error) {
      console.error('Send error:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  }

  const channelBadgeColor = (ch: string) => {
    switch (ch) {
      case 'sms':
        return 'bg-blue-100 text-blue-700';
      case 'whatsapp':
        return 'bg-green-100 text-green-700';
      case 'email':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-xl text-gray-800">{contactName || 'Contact'}</h2>
            <p className="text-sm text-gray-600 mt-1">{messages.length} messages</p>
          </div>
        </div>
      </div>

      {/* Message list */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        {loading ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <svg className="animate-spin h-8 w-8 text-blue-500 mx-auto mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p>Loading messages...</p>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <MessageSquare size={64} className="mb-4 opacity-50" />
            <p className="text-lg font-medium">No messages yet</p>
            <p className="text-sm mt-2">Start a conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.direction === 'outbound' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[75%] rounded-2xl p-4 shadow-sm ${
                  msg.direction === 'outbound'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                    : 'bg-white text-gray-900 border border-gray-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className={`text-xs font-semibold px-2 py-1 rounded-lg ${
                      msg.direction === 'outbound'
                        ? 'bg-white/20 text-white'
                        : channelBadgeColor(msg.channel)
                    }`}
                  >
                    {msg.channel.toUpperCase()}
                  </div>
                  {msg.status === 'scheduled' && (
                    <div className="flex items-center gap-1 text-xs opacity-80">
                      <Clock size={12} />
                      <span>Scheduled</span>
                    </div>
                  )}
                </div>

                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.body}</p>

                <p
                  className={`text-xs mt-2 ${
                    msg.direction === 'outbound'
                      ? 'text-blue-100'
                      : 'text-gray-500'
                  }`}
                >
                  {msg.sentAt
                    ? formatDistanceToNow(new Date(msg.sentAt), { addSuffix: true })
                    : 'Sending...'}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Channel buttons */}
      <div className="flex gap-2 p-4 border-t border-gray-200 bg-gray-50">
        <button
          onClick={() => setChannel('sms')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            channel === 'sms'
              ? 'bg-blue-500 text-white shadow-md'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          SMS
        </button>
        <button
          onClick={() => setChannel('whatsapp')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            channel === 'whatsapp'
              ? 'bg-green-500 text-white shadow-md'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          WhatsApp
        </button>
        <button
          onClick={() => setChannel('email')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            channel === 'email'
              ? 'bg-purple-500 text-white shadow-md'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          Email
        </button>
      </div>

      {/* Scheduler */}
      {scheduling && (
        <div className="p-4 border-t border-gray-200 bg-indigo-50 flex flex-col gap-3">
          <label className="text-sm font-medium text-gray-700">Schedule for:</label>
          <input
            type="datetime-local"
            value={scheduledFor}
            onChange={(e) => setScheduledFor(e.target.value)}
            className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
          />
        </div>
      )}

      {/* Composer */}
      <div className="p-4 border-t border-gray-200 bg-white flex items-end gap-3">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Type a message..."
          className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl resize-none focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all placeholder-gray-400"
          rows={3}
        />

        <button
          onClick={() => setScheduling(!scheduling)}
          className={`p-3 rounded-xl transition-all ${
            scheduling
              ? 'bg-indigo-500 text-white shadow-md'
              : 'border-2 border-gray-200 hover:bg-gray-50'
          }`}
          title="Schedule message"
        >
          <Clock className="w-5 h-5" />
        </button>

        <button
          onClick={handleSend}
          disabled={sending || !body.trim()}
          className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          title="Send message"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
