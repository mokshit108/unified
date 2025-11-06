'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, Phone, Mail, Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ContactProfile } from '@/types';

interface InboxProps {
  onSelectContact: (contactId: string) => void;
  selectedContactId?: string;
}

export default function Inbox({ onSelectContact, selectedContactId }: InboxProps) {
  const [contacts, setContacts] = useState<ContactProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [search, setSearch] = useState('');

  // State for new contact modal
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [formErr, setFormErr] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchContacts();
    const interval = setInterval(fetchContacts, 3000);
    return () => clearInterval(interval);
  }, [search]);

  async function fetchContacts() {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);

      const res = await fetch(`/api/contacts?${params}`);
      const data = await res.json();
      setContacts(data.contacts || []);
    } catch (error) {
      console.error('Failed to fetch contacts:', error);
    } finally {
      setLoading(false);
    }
  }

  const channelIcon = (channel: string) => {
    switch (channel) {
      case 'sms':
        return <MessageSquare className="w-4 h-4 text-blue-500" />;
      case 'whatsapp':
        return <Phone className="w-4 h-4 text-green-500" />;
      case 'email':
        return <Mail className="w-4 h-4 text-red-500" />;
      default:
        return <MessageSquare className="w-4 h-4 text-gray-400" />;
    }
  };

  if (loading) {
    return <div className="p-4 text-gray-500">Loading contacts...</div>;
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
        <h2 className="font-bold text-2xl text-gray-800 mb-2">Inbox</h2>
        <p className="text-sm text-gray-600">{contacts.length} contacts</p>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="relative">
          <input
            type="text"
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-3 pl-10 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all placeholder-gray-400"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Filter buttons */}
      <div className="flex gap-2 p-4 border-b border-gray-200 bg-gray-50">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            filter === 'all' 
              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md' 
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            filter === 'unread' 
              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md' 
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          Unread
        </button>
      </div>

      {/* Contact list */}
      <div className="flex-1 overflow-y-auto bg-white">
        {contacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-gray-400">
            <Users className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg font-medium">No contacts yet</p>
            <p className="text-sm mt-2">Create one to get started</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                onClick={() => onSelectContact(contact.id)}
                className={`p-4 cursor-pointer transition-all duration-200 ${
                  selectedContactId === contact.id 
                    ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-l-4 border-blue-500' 
                    : 'hover:bg-gray-50 border-l-4 border-transparent'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {channelIcon(contact.phone ? 'sms' : contact.email ? 'email' : 'sms')}
                      <span className="font-semibold text-gray-900">
                        {contact.name || contact.phone || contact.email || 'Unknown Contact'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                      {contact.phone && (
                        <span className="flex items-center gap-1">
                          <Phone size={14} />
                          {contact.phone}
                        </span>
                      )}
                      {contact.email && (
                        <span className="flex items-center gap-1">
                          <Mail size={14} />
                          {contact.email}
                        </span>
                      )}
                    </div>
                    {contact.tags?.length > 0 && (
                      <div className="flex gap-2 mb-2">
                        {contact.tags.slice(0, 2).map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {contact.lastMessageAt && (
                      <p className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(contact.lastMessageAt), { addSuffix: true })}
                      </p>
                    )}
                  </div>

                  <div className="ml-4 text-right">
                    <div className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold">
                      {contact.messageCount}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New Contact button */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <button
          onClick={() => setShowModal(true)}
          className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl font-semibold flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Contact
        </button>
        {showModal && (
          <div className="fixed inset-0 z-20 flex items-center justify-center bg-black bg-opacity-40">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 relative focus:outline-none">
              <h2 className="text-2xl font-bold mb-6 text-center text-blue-700">Create New Contact</h2>
              <button
                className="absolute top-3 right-3 p-2 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
                onClick={() => { setShowModal(false); setFormErr(null); }}
                aria-label="Close"
                type="button"
              >
                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setFormErr(null);
                  if (!form.phone && !form.email) {
                    setFormErr('Please provide at least a phone or email');
                    return;
                  }
                  setFormLoading(true);
                  try {
                    const res = await fetch('/api/contacts', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        name: form.name,
                        phone: form.phone,
                        email: form.email,
                        tags: [],
                      }),
                    });
                    if (res.ok) {
                      setShowModal(false);
                      setForm({ name: '', phone: '', email: '' });
                      fetchContacts();
                    } else {
                      const data = await res.json();
                      setFormErr(data.error || 'Failed to create contact');
                    }
                  } catch (err) {
                    setFormErr('Failed to create contact');
                  } finally {
                    setFormLoading(false);
                  }
                }}
                className="space-y-5"
              >
                <div>
                  <label htmlFor="contactName" className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    id="contactName"
                    type="text"
                    placeholder="Full name"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 disabled:bg-gray-100"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    autoFocus
                    disabled={formLoading}
                  />
                </div>
                <div>
                  <label htmlFor="contactPhone" className="block text-sm font-medium text-gray-700 mb-1">Phone<span className="text-gray-400 font-normal"> (optional)</span></label>
                  <input
                    id="contactPhone"
                    type="text"
                    placeholder="Phone number"
                    className={
                      `w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-green-400 disabled:bg-gray-100` + 
                      (!form.phone && !form.email && formErr ? ' border-red-500' : ' border-gray-300')
                    }
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    disabled={formLoading}
                  />
                </div>
                <div>
                  <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700 mb-1">Email<span className="text-gray-400 font-normal"> (optional)</span></label>
                  <input
                    id="contactEmail"
                    type="email"
                    placeholder="Email address"
                    className={
                      `w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 disabled:bg-gray-100` + 
                      (!form.phone && !form.email && formErr ? ' border-red-500' : ' border-gray-300')
                    }
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    disabled={formLoading}
                  />
                </div>
                {formErr && <div className="text-red-600 text-sm mb-1 text-center">{formErr}</div>}
                <div className="flex gap-4 mt-6">
                  <button
                    type="button"
                    className="flex-1 px-4 py-2 rounded-lg bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 ring-1 ring-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 transition"
                    onClick={() => { setShowModal(false); setFormErr(null); }}
                    disabled={formLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-300 transition disabled:opacity-60"
                  >
                    {formLoading ? 'Creating...' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
