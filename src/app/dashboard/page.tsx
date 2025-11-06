'use client';

import { useState } from 'react';
import Inbox from '@/components/inbox';
import Composer from '@/components/composer';
import AnalyticsDashboard from '@/components/analytics-dashboard';
import { BarChart3, MessageSquare, Settings, LogOut } from 'lucide-react';

type View = 'inbox' | 'analytics' | 'settings';

export default function DashboardPage() {
  const [view, setView] = useState<View>('inbox');
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [selectedContactName, setSelectedContactName] = useState<string>('');

  const handleSelectContact = async (contactId: string) => {
    setSelectedContactId(contactId);
    try {
      const res = await fetch(`/api/contacts?search=${contactId}`);
      const data = await res.json();
      const contact = data.contacts.find((c: any) => c.id === contactId);
      setSelectedContactName(contact?.name || contact?.phone || 'Contact');
    } catch (err) {
      console.error('Failed to load contact name:', err);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-gray-50 to-gray-100 p-10">
      {/* Sidebar */}
      <aside className="w-72 bg-gradient-to-b from-white to-gray-50 shadow-xl border-r border-gray-200 p-6 flex flex-col justify-between sticky top-0 h-screen">
        <div>
          <div className="mb-8">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-3 rounded-xl shadow-lg">
              <h1 className="text-2xl font-bold text-center">Unified Inbox</h1>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-2">
            <button
              onClick={() => setView('inbox')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all duration-200 ${
                view === 'inbox'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg transform scale-105'
                  : 'hover:bg-gray-100 text-gray-700 hover:shadow-md'
              }`}
            >
              <MessageSquare size={22} />
              <span className="font-semibold">Inbox</span>
            </button>

            <button
              onClick={() => setView('analytics')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all duration-200 ${
                view === 'analytics'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg transform scale-105'
                  : 'hover:bg-gray-100 text-gray-700 hover:shadow-md'
              }`}
            >
              <BarChart3 size={22} />
              <span className="font-semibold">Analytics</span>
            </button>

            <button
              onClick={() => setView('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all duration-200 ${
                view === 'settings'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg transform scale-105'
                  : 'hover:bg-gray-100 text-gray-700 hover:shadow-md'
              }`}
            >
              <Settings size={22} />
              <span className="font-semibold">Settings</span>
            </button>
          </nav>
        </div>

        {/* Sign Out */}
        <button
          onClick={() => {
            fetch('/api/auth/sign-out', { method: 'POST' }).then(() => {
              window.location.href = '/';
            });
          }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 hover:text-red-600 transition-all duration-200 text-gray-700 border border-gray-200 hover:border-red-200"
        >
          <LogOut size={20} />
          <span className="font-medium">Sign Out</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {view === 'inbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl mx-auto">
            {/* Inbox panel */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
              <Inbox
                onSelectContact={handleSelectContact}
                selectedContactId={selectedContactId || undefined}
              />
            </div>

            {/* Message Composer */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
              {selectedContactId ? (
                <Composer
                  contactId={selectedContactId}
                  contactName={selectedContactName}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full min-h-[600px] text-gray-400 p-8">
                  <MessageSquare size={64} className="mb-4 opacity-50" />
                  <p className="text-lg font-medium">Select a contact</p>
                  <p className="text-sm mt-2">to start messaging</p>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'analytics' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 max-w-7xl mx-auto">
            <AnalyticsDashboard />
          </div>
        )}

        {view === 'settings' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 space-y-8 max-w-4xl mx-auto">
            <div className="border-b border-gray-200 pb-4">
              <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <Settings size={32} className="text-blue-600" />
                Settings
              </h2>
              <p className="text-gray-600 mt-2">Manage your account and integration settings</p>
            </div>

            <section className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border border-blue-100">
              <h3 className="font-semibold text-lg mb-4 text-gray-800">Twilio Configuration</h3>
              <div className="space-y-3 text-sm">
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <p className="font-medium text-gray-700 mb-1">Phone Number</p>
                  <p className="text-gray-600">Configure in your <code className="bg-gray-100 px-2 py-1 rounded">.env.local</code></p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <p className="font-medium text-gray-700 mb-1">WhatsApp Number</p>
                  <p className="text-gray-600">Configure in your <code className="bg-gray-100 px-2 py-1 rounded">.env.local</code></p>
                </div>
              </div>
            </section>

            <section className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100">
              <h3 className="font-semibold text-lg mb-4 text-gray-800">Webhook Configuration</h3>
              <p className="text-sm text-gray-600 mb-4">
                Configure this URL in your Twilio console:
              </p>
              <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-x-auto border border-gray-700">
                <code>https://your-domain.com/api/webhooks/twilio</code>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
