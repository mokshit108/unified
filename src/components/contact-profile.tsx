'use client';

import { useState, useEffect } from 'react';
import { X, Phone, Mail, MessageSquare } from 'lucide-react';
import { ContactProfile as ContactProfileType, NoteData } from '@/types';

interface ContactProfileProps {
  contactId: string;
  onClose: () => void;
}

export default function ContactProfile({ contactId, onClose }: ContactProfileProps) {
  const [contact, setContact] = useState<ContactProfileType | null>(null);
  const [notes, setNotes] = useState<NoteData[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContactDetails();
  }, [contactId]);

  async function fetchContactDetails() {
    try {
      const res = await fetch(`/api/contacts?search=${contactId}`);
      const data = await res.json();
      const contactData = data.contacts.find((c: any) => c.id === contactId);
      setContact(contactData);

      // Fetch related notes if available
      const notesRes = await fetch(`/api/notes?contactId=${contactId}`);
      const notesData = await notesRes.json();
      setNotes(notesData.notes || []);
    } catch (error) {
      console.error('Failed to fetch contact:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddNote() {
    if (!newNote.trim()) return;

    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactId,
          content: newNote,
          isPrivate: false,
        }),
      });

      if (res.ok) {
        setNewNote('');
        fetchContactDetails();
      }
    } catch (error) {
      console.error('Failed to add note:', error);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">No contact found.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full border-l bg-white">
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b">
        <h2 className="text-lg font-semibold">Contact Profile</h2>
        <button
          onClick={onClose}
          className="p-2 rounded-full hover:bg-gray-100 transition"
          title="Close profile"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Contact Info */}
      <div className="p-4 space-y-3">
        <h3 className="text-xl font-semibold">{contact.name || 'Unnamed Contact'}</h3>

        <div className="space-y-2 text-gray-700">
          {contact.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-blue-500" />
              <span>{contact.phone}</span>
            </div>
          )}
          {contact.email && (
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-purple-500" />
              <span>{contact.email}</span>
            </div>
          )}
          {contact.whatsapp && (
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-green-500" />
              <span>{contact.whatsapp}</span>
            </div>
          )}
        </div>

        <div className="pt-2 text-sm text-gray-600">
          <p>Total messages: {contact.messageCount || 0}</p>
        </div>

        {contact.tags && contact.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {contact.tags.map((tag: string, idx: number) => (
              <span
                key={idx}
                className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Notes Section */}
      <div className="flex-1 p-4 border-t overflow-y-auto">
        <h4 className="font-semibold mb-2">Notes</h4>

        <textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Add a note..."
          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
        />

        <button
          onClick={handleAddNote}
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
        >
          Add Note
        </button>

        <div className="mt-4 space-y-3">
          {notes.length === 0 ? (
            <p className="text-gray-500">No notes yet.</p>
          ) : (
            notes.map((note) => (
              <div key={note.id} className="p-3 border rounded-lg bg-gray-50">
                <p className="text-gray-800">{note.content}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(note.createdAt).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
