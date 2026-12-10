import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  CalendarPlus,
  Download,
  FileClock,
  Shield,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import api from '../services/api';
import ModalDialog from '../components/ModalDialog';
import { exportToCSV, formatINRStrict } from '../utils/formatters';

const PIE_COLORS = ['#7C1D24', '#D97706', '#059669', '#2563EB'];

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [temples, setTemples] = useState([]);
  const [events, setEvents] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventForm, setEventForm] = useState({
    templeId: '',
    title: '',
    eventDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
    startTime: '05:00 AM',
    endTime: '10:00 PM',
    expectedCrowdMultiplier: 1.6,
    description: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, uRes, tRes, eRes, lRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users'),
        api.get('/temples'),
        api.get('/events'),
        api.get('/admin/audit-logs'),
      ]);
      setAnalytics(aRes.data);
      setUsers(uRes.data.users || []);
      const tList = tRes.data.temples || [];
      setTemples(tList);
      setEvents(eRes.data.events || []);
      setAuditLogs(lRes.data.logs || []);
      if (tList[0] && !eventForm.templeId) {
        setEventForm((prev) => ({ ...prev, templeId: tList[0]._id }));
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleUserStatus = async (userId, status) => {
    try {
      await api.patch(`/admin/users/${userId}`, { status });
      toast.success(`Account status updated to ${status}`);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('Account removed');
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/events', eventForm);
      toast.success('Festival event scheduled & crowd advisory broadcasted!');
      setEventModalOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await api.delete(`/events/${eventId}`);
      toast.success('Event removed');
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleExportAnalyticsCSV = () => {
    const rows = (analytics?.bookingsByTemple || []).map((r) => ({
      Temple: r.templeName,
      City: r.city,
      CrowdLevel: r.crowdLevel,
      Bookings: r.bookings,
      TotalDevotees: r.devotees,
      TicketRevenueINR: r.ticketRevenue,
      SevaDonationsINR: r.donations,
      GrossRevenueINR: r.totalRevenue,
    }));
    exportToCSV(rows, 'darshanease-platform-analytics.csv');
    toast.success('Platform analytics CSV exported');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-72 animate-pulse rounded-3xl bg-stone-200" />
      </div>
    );
  }

  const s = analytics?.summary || {};

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#C2410C]">
            <Shield className="h-4 w-4" aria-hidden="true" />
            System Governance & Telemetry
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-stone-900">
            Admin Console
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setEventModalOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#7C1D24] px-4 text-sm font-bold text-white hover:bg-[#5E141A]"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Schedule Festival
          </button>
          <button
            type="button"
            onClick={handleExportAnalyticsCSV}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 text-sm font-bold text-stone-800 hover:bg-amber-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Devotees', value: s.totalUsers || 0 },
          { label: 'Organizers', value: s.totalOrganizers || 0 },
          { label: 'Verified Temples', value: s.totalTemples || 0 },
          { label: 'Active Bookings', value: s.activeBookings || 0 },
          { label: 'Gross + Seva Funds', value: formatINRStrict(s.grossRevenue || 0) },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-amber-200 bg-white p-4 shadow-xs">
            <p className="text-[11px] font-bold uppercase text-stone-500">{k.label}</p>
            <p className="mt-1.5 font-display text-2xl font-extrabold text-[#7C1D24]">{k.value}</p>
          </div>
        ))}
      </div>

      {/* Console Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {[
          { id: 'analytics', label: 'Analytics & Charts' },
          { id: 'users', label: `Users & Organizers (${users.length})` },
          { id: 'events', label: `Festival Events (${events.length})` },
          { id: 'audit', label: `Immutable Audit Log (${auditLogs.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[42px] rounded-xl px-4 text-sm font-bold transition ${
              activeTab === tab.id
                ? 'bg-[#7C1D24] text-white'
                : 'border border-stone-200 bg-white text-stone-700 hover:bg-amber-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Recharts Analytics */}
      {activeTab === 'analytics' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="lg:col-span-7 rounded-3xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold text-stone-900">
              Revenue & Seva Donations by Temple
            </h2>
            <p className="text-xs text-stone-600">MongoDB Aggregation across active bookings</p>
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.bookingsByTemple || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="city" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val) => formatINRStrict(val)} />
                  <Legend />
                  <Bar dataKey="ticketRevenue" name="Tickets (₹)" fill="#7C1D24" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="donations" name="Seva Donations (₹)" fill="#D97706" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-5 rounded-3xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold text-stone-900">
              Ticket Tier Mix (Normal vs VIP)
            </h2>
            <p className="text-xs text-stone-600">Share of active darshan bookings by tier</p>
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics?.ticketMix || []}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {(analytics?.ticketMix || []).map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-7 rounded-3xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold text-stone-900">
              Daily Devotee Inflow & Revenue Trend
            </h2>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.dailyTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue (₹)"
                    stroke="#7C1D24"
                    fill="#FDE68A"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="donations"
                    name="Donations (₹)"
                    stroke="#059669"
                    fill="#A7F3D0"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="lg:col-span-5 rounded-3xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold text-stone-900">
              Seva Donation Causes Raised
            </h2>
            <div className="mt-4 space-y-3">
              {(analytics?.donationCauses || []).map((c) => (
                <div
                  key={c.cause}
                  className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-stone-900">{c.cause}</p>
                    <p className="text-xs text-stone-600">{c.contributors} contributor(s)</p>
                  </div>
                  <span className="font-extrabold text-[#7C1D24]">{formatINRStrict(c.amount)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: Users & Organizers Table */}
      {activeTab === 'users' && (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="admin-users-caption"
          className="table-wrapper"
        >
          <table className="de-table">
            <caption id="admin-users-caption" className="sr-only">
              Platform users and temple organizers governance directory
            </caption>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <th>{u.name}</th>
                  <td data-label="Email" className="font-mono text-xs">
                    {u.email}
                  </td>
                  <td data-label="Role">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-bold uppercase">
                      {u.role}
                    </span>
                  </td>
                  <td data-label="Status">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        u.status === 'active'
                          ? 'bg-emerald-100 text-emerald-900'
                          : u.status === 'pending'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-rose-100 text-rose-900'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td data-label="Actions">
                    {u.role !== 'admin' && (
                      <div className="flex flex-wrap gap-1.5">
                        {u.status !== 'active' && (
                          <button
                            type="button"
                            onClick={() => handleUserStatus(u._id, 'active')}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white"
                          >
                            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" /> Approve
                          </button>
                        )}
                        {u.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => handleUserStatus(u._id, 'suspended')}
                            className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-bold text-white"
                          >
                            <UserX className="h-3.5 w-3.5" aria-hidden="true" /> Suspend
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u._id)}
                          aria-label={`Delete ${u.name}`}
                          className="rounded-lg border border-rose-300 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Temple Events */}
      {activeTab === 'events' && (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((ev) => (
            <article key={ev._id} className="rounded-2xl border border-amber-200 bg-white p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase text-[#C2410C]">
                    {ev.temple?.name} · {ev.eventDate}
                  </span>
                  <h3 className="font-display text-lg font-bold text-stone-900">{ev.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteEvent(ev._id)}
                  aria-label={`Delete event ${ev.title}`}
                  className="rounded-lg p-1.5 text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm text-stone-600">{ev.description}</p>
              <p className="text-xs font-semibold text-stone-500">
                {ev.startTime} – {ev.endTime} · Surge Factor: {ev.expectedCrowdMultiplier}x ({ev.status})
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Tab 4: Immutable Audit Logs */}
      {activeTab === 'audit' && (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="audit-log-caption"
          className="table-wrapper"
        >
          <table className="de-table">
            <caption id="audit-log-caption" className="sr-only">
              Immutable system audit logs for security and governance compliance
            </caption>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Target</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log._id}>
                  <th className="whitespace-nowrap text-xs">
                    <span className="inline-flex items-center gap-1">
                      <FileClock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </th>
                  <td data-label="Actor">
                    {log.actorName}{' '}
                    <span className="text-xs uppercase text-stone-500">({log.actorRole})</span>
                  </td>
                  <td data-label="Action">
                    <span className="rounded bg-stone-900 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-200">
                      {log.action}
                    </span>
                  </td>
                  <td data-label="Target" className="text-xs font-semibold">
                    {log.targetType}
                  </td>
                  <td data-label="Details" className="text-xs text-stone-700">
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Schedule Festival Modal */}
      <ModalDialog
        open={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title="Schedule Temple Festival Event"
        subtitle="Automatically updates the Smart Crowd Predictor multiplier and broadcasts a festival alert."
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <div>
            <label htmlFor="ev-temple" className="block text-xs font-bold text-stone-700">
              Temple
            </label>
            <select
              id="ev-temple"
              required
              value={eventForm.templeId}
              onChange={(e) => setEventForm({ ...eventForm, templeId: e.target.value })}
              className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3 text-sm"
            >
              {temples.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ev-title" className="block text-xs font-bold text-stone-700">
              Festival Title
            </label>
            <input
              id="ev-title"
              required
              value={eventForm.title}
              onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
              placeholder="e.g., Brahmotsavam Grand Procession"
              className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ev-date" className="block text-xs font-bold text-stone-700">
                Event Date
              </label>
              <input
                id="ev-date"
                type="date"
                required
                value={eventForm.eventDate}
                onChange={(e) => setEventForm({ ...eventForm, eventDate: e.target.value })}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ev-mult" className="block text-xs font-bold text-stone-700">
                Expected Crowd Multiplier (1.0 – 3.0x)
              </label>
              <input
                id="ev-mult"
                type="number"
                step="0.1"
                min="1"
                max="3"
                value={eventForm.expectedCrowdMultiplier}
                onChange={(e) =>
                  setEventForm({ ...eventForm, expectedCrowdMultiplier: Number(e.target.value) })
                }
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="ev-desc" className="block text-xs font-bold text-stone-700">
              Description
            </label>
            <textarea
              id="ev-desc"
              required
              rows={3}
              value={eventForm.description}
              onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEventModalOpen(false)}
              className="min-h-[44px] rounded-xl border border-stone-300 px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#7C1D24] px-5 text-sm font-bold text-white"
            >
              Publish Festival
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
