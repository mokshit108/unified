'use client';

import { useState, useEffect } from 'react';
import { BarChart3, Clock, Users } from 'lucide-react';

interface AnalyticsData {
  messagesByChannel: { channel: string; _count: { id: number } }[];
  avgResponseTimeSeconds: number;
  deliveryRates: { channel: string; status: string; _count: { id: number } }[];
  topContacts: {
    contact?: { name?: string; phone?: string };
    _count: { id: number };
  }[];
}

export default function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  useEffect(() => {
    fetchAnalytics();
  }, [days]);

  async function fetchAnalytics() {
    try {
      setLoading(true);
      const res = await fetch(`/api/analytics?days=${days}`);
      const analytics = await res.json();
      setData(analytics);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="p-4 text-gray-500">Loading analytics...</div>;
  }

  if (!data) {
    return <div className="p-4 text-red-500">Failed to load analytics</div>;
  }

  const totalMessages = data.messagesByChannel.reduce(
    (sum, item) => sum + item._count.id,
    0
  );

  const avgResponseMinutes = Math.round(data.avgResponseTimeSeconds / 60);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-gray-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-blue-600" />
            Analytics Dashboard
          </h1>
          <p className="text-gray-600 mt-2">Insights into your communication metrics</p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all font-medium"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl shadow-lg border border-blue-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 font-semibold text-gray-700">
              <BarChart3 className="w-6 h-6 text-blue-600" />
              Total Messages
            </h2>
          </div>
          <p className="text-4xl font-bold text-blue-700 mb-1">{totalMessages}</p>
          <p className="text-gray-600 text-sm font-medium">Across all channels</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-2xl shadow-lg border border-yellow-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 font-semibold text-gray-700">
              <Clock className="w-6 h-6 text-yellow-600" />
              Avg Response Time
            </h2>
          </div>
          <p className="text-4xl font-bold text-yellow-700 mb-1">{avgResponseMinutes}m</p>
          <p className="text-gray-600 text-sm font-medium">Time to first reply</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl shadow-lg border border-green-200 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 font-semibold text-gray-700">
              <Users className="w-6 h-6 text-green-600" />
              Active Contacts
            </h2>
          </div>
          <p className="text-4xl font-bold text-green-700 mb-1">{data.topContacts.length}</p>
          <p className="text-gray-600 text-sm font-medium">With recent activity</p>
        </div>
      </div>

      {/* Messages by Channel */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="font-bold text-xl mb-6 text-gray-800">Messages by Channel</h3>
        <div className="space-y-4">
          {data.messagesByChannel.map((item) => {
            const percentage = ((item._count.id / totalMessages) * 100).toFixed(1);
            return (
              <div key={item.channel} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700 capitalize">{item.channel}</span>
                  <span className="text-gray-600 font-medium">
                    {item._count.id} ({percentage}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Delivery Status */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="font-bold text-xl mb-6 text-gray-800">Delivery Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.deliveryRates.map((item, idx) => (
            <div
              key={idx}
              className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold text-gray-800 capitalize">{item.channel}</p>
                  <p className="text-sm text-gray-600 capitalize">{item.status}</p>
                </div>
                <div className="bg-blue-100 text-blue-700 rounded-full w-12 h-12 flex items-center justify-center font-bold">
                  {item._count.id}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Contacts */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="font-bold text-xl mb-6 text-gray-800">Top Contacts</h3>
        <div className="space-y-3">
          {data.topContacts.map((item, idx) => (
            <div
              key={idx}
              className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-all"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">
                      {item.contact?.name || item.contact?.phone || 'Unknown'}
                    </p>
                    {item.contact?.phone && (
                      <p className="text-gray-600 text-sm">{item.contact.phone}</p>
                    )}
                  </div>
                </div>
                <div className="bg-blue-100 text-blue-700 rounded-full px-4 py-2 font-semibold">
                  {item._count.id} messages
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
