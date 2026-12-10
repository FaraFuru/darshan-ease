import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  BellRing,
  Building2,
  CalendarPlus,
  CheckCircle2,
  Download,
  QrCode,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import api from '../services/api';
import ModalDialog from '../components/ModalDialog';
import CrowdBadge from '../components/CrowdBadge';
import { exportToCSV, formatINRStrict } from '../utils/formatters';

export default function OrganizerDashboardPage() {
  const [temples, setTemples] = useState([]);
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // QR Pass Verifier
  const [verifyCode, setVerifyCode] = useState('');
  const [verifiedPass, setVerifiedPass] = useState(null);

  // Create Slot Modal
  const [slotModalOpen, setSlotModalOpen] = useState(false);
  const [slotForm, setSlotForm] = useState({
    templeId: '',
    title: '',
    poojaType: 'Special',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    startTime: '09:00 AM',
    endTime: '11:00 AM',
    totalSeats: 100,
    normalPrice: 150,
    vipPrice: 400,
    seniorFriendly: true,
    description: '',
  });

  // Broadcast Alert Modal
  const [alertTemple, setAlertTemple] = useState(null);
  const [alertForm, setAlertForm] = useState({
    title: '',
    message: '',
    crowdLevel: 'Moderate',
    baseWaitMinutes: 25,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, sRes, bRes, aRes] = await Promise.all([
        api.get('/temples/mine'),
        api.get('/slots/mine'),
        api.get('/bookings/organizer'),
        api.get('/admin/analytics'),
      ]);
      const myTemples = tRes.data.temples || [];
      setTemples(myTemples);
      setSlots(sRes.data.slots || []);
      setBookings(bRes.data.bookings || []);
      setAnalytics(aRes.data);
      if (myTemples[0] && !slotForm.templeId) {
        setSlotForm((prev) => ({ ...prev, templeId: myTemples[0]._id }));
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    if (!verifyCode.trim()) return;
    try {
      const { data } = await api.get(`/bookings/verify/${encodeURIComponent(verifyCode.trim())}`);
      setVerifiedPass(data.booking);
      toast.success(`Verified Pass ${data.booking.bookingCode} (${data.booking.queueToken})`);
    } catch (err) {
      setVerifiedPass(null);
      toast.error(err.message);
    }
  };

  const handleQueueUpdate = async (bookingId, queueStatus) => {
    try {
      await api.patch(`/bookings/${bookingId}/queue`, { queueStatus });
      toast.success(`Virtual Queue status moved to ${queueStatus}`);
      if (verifiedPass && verifiedPass._id === bookingId) {
        setVerifiedPass((prev) => ({ ...prev, queueStatus }));
      }
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    try {
      await api.post('/slots', slotForm);
      toast.success('New Darshan slot published!');
      setSlotModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteSlot = async (slotId) => {
    try {
      await api.delete(`/slots/${slotId}`);
      toast.success('Darshan slot removed');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleBroadcastAlert = async (e) => {
    e.preventDefault();
    if (!alertTemple) return;
    try {
      await api.post(`/temples/${alertTemple._id}/alert`, alertForm);
      toast.success('Live crowd alert broadcasted to all devotees!');
      setAlertTemple(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleExportBookings = () => {
    const rows = bookings.map((b) => ({
      BookingCode: b.bookingCode,
      QueueToken: b.queueToken,
      Temple: b.temple?.name,
      Slot: b.slot?.title,
      Date: b.bookingDate,
      Devotee: b.user?.name,
      Tier: b.ticketType,
      Count: b.devoteeCount,
      TicketsINR: b.ticketSubtotal,
      DonationINR: b.donationAmount,
      TotalINR: b.totalAmount,
      QueueStatus: b.queueStatus,
      Status: b.status,
    }));
    exportToCSV(rows, 'darshanease-organizer-bookings.csv');
    toast.success('CSV report downloaded');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-3xl bg-stone-200" />
      </div>
    );
  }

  const summary = analytics?.summary || {};

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
            Temple Operations & Queue Control
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-stone-900">
            Organizer Studio
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setSlotModalOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#7C1D24] px-4 text-sm font-bold text-white hover:bg-[#5E141A]"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Create Darshan Slot
          </button>
          <button
            type="button"
            onClick={handleExportBookings}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 text-sm font-bold text-stone-800 hover:bg-amber-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Bookings CSV
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Managed Temples', value: temples.length },
          { label: 'Active Darshan Slots', value: slots.length },
          { label: 'Devotees Scheduled', value: summary.totalDevotees || 0 },
          {
            label: 'Tickets + Seva Donations',
            value: formatINRStrict(summary.grossRevenue || 0),
          },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase text-stone-500">{kpi.label}</p>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#7C1D24]">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* 1-Click QR Pass Gate Verifier + Recharts Analytics */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-3xl border border-amber-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#7C1D24]">
            <QrCode className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-stone-900">
              Gate QR Pass Verifier
            </h2>
          </div>
          <p className="text-xs text-stone-600">
            Enter a devotee’s pass code (e.g., <code className="font-mono">DE-2026-A104F2</code>) to
            verify authenticity and check them in immediately.
          </p>
          <form onSubmit={handleVerifyCode} className="flex gap-2">
            <label htmlFor="qr-verify-input" className="sr-only">
              Booking Code
            </label>
            <input
              id="qr-verify-input"
              type="text"
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              placeholder="DE-2026-XXXXXX"
              className="flex-1 min-h-[44px] rounded-xl border border-stone-300 px-3 font-mono text-sm uppercase"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-stone-900 px-4 text-xs font-bold text-white"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Verify
            </button>
          </form>

          {verifiedPass && (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-emerald-950">
                  {verifiedPass.bookingCode} · {verifiedPass.queueToken}
                </span>
                <span className="rounded-full bg-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-950">
                  {verifiedPass.queueStatus}
                </span>
              </div>
              <p className="font-semibold text-stone-900">
                {verifiedPass.user?.name} ({verifiedPass.devoteeCount} devotees · {verifiedPass.ticketType})
              </p>
              <p className="text-xs text-stone-700">
                {verifiedPass.slot?.title} ({verifiedPass.bookingDate}, {verifiedPass.slot?.startTime})
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {['Boarding', 'Checked-In', 'Completed'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleQueueUpdate(verifiedPass._id, st)}
                    className="min-h-[38px] rounded-lg bg-[#7C1D24] px-3 text-xs font-bold text-white hover:bg-[#5E141A]"
                  >
                    Mark {st}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="lg:col-span-7 rounded-3xl border border-stone-200 bg-white p-6">
          <h2 className="font-display text-xl font-bold text-stone-900">
            Temple Revenue & Seva Donations Breakdown
          </h2>
          <p className="text-xs text-stone-600">
            Live MongoDB aggregation comparing ticket revenue vs charitable Seva donations per temple.
          </p>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.bookingsByTemple || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                <XAxis dataKey="city" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => formatINRStrict(val)} />
                <Legend />
                <Bar dataKey="ticketRevenue" name="Darshan Tickets (₹)" fill="#7C1D24" radius={[6, 6, 0, 0]} />
                <Bar dataKey="donations" name="Seva Donations (₹)" fill="#D97706" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Managed Temples & Live Crowd Broadcast */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-stone-900">My Assigned Temples</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {temples.map((t) => (
            <div
              key={t._id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#C2410C]">
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                    {t.city}, {t.state}
                  </span>
                  <CrowdBadge level={t.crowdLevel} waitMinutes={t.baseWaitMinutes} />
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-stone-900">{t.name}</h3>
                <p className="mt-1 text-xs text-stone-600">
                  Timings: {t.openTime} – {t.closeTime}
                </p>
                {t.activeAlert && (
                  <p className="mt-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-950">
                    Active Alert: {t.activeAlert}
                  </p>
                )}
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setAlertTemple(t);
                    setAlertForm({
                      title: 'Live Queue Advisory',
                      message: '',
                      crowdLevel: t.crowdLevel,
                      baseWaitMinutes: t.baseWaitMinutes,
                    });
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-100 px-4 text-xs font-bold text-[#7C1D24] hover:bg-amber-200"
                >
                  <BellRing className="h-4 w-4" aria-hidden="true" />
                  Broadcast Crowd Alert
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Container-Query Responsive Live Bookings & Queue Table */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-stone-900">
          Live Bookings & Virtual Queue Control ({bookings.length})
        </h2>
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="org-bookings-caption"
          className="table-wrapper"
        >
          <table className="de-table">
            <caption id="org-bookings-caption" className="sr-only">
              Organizer temple bookings and virtual queue check-in controls
            </caption>
            <thead>
              <tr>
                <th>Pass & Token</th>
                <th>Devotee</th>
                <th>Slot & Date</th>
                <th>Total</th>
                <th>Queue Status</th>
                <th>Quick Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <th>
                    <span className="font-mono text-xs">{b.bookingCode}</span>
                    <span className="block text-xs font-bold text-[#C2410C]">{b.queueToken}</span>
                  </th>
                  <td data-label="Devotee">
                    <div>
                      <span className="font-semibold text-stone-900">{b.user?.name}</span>
                      <span className="block text-xs text-stone-500">
                        {b.devoteeCount}x {b.ticketType}
                      </span>
                    </div>
                  </td>
                  <td data-label="Slot & Date">
                    <div>
                      <span className="font-medium">{b.slot?.title}</span>
                      <span className="block text-xs text-stone-500">
                        {b.bookingDate} · {b.slot?.startTime}
                      </span>
                    </div>
                  </td>
                  <td data-label="Total" className="font-bold">
                    {formatINRStrict(b.totalAmount)}
                  </td>
                  <td data-label="Queue Status">
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                      {b.queueStatus}
                    </span>
                  </td>
                  <td data-label="Quick Actions">
                    {b.status !== 'Cancelled' ? (
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQueueUpdate(b._id, 'Boarding')}
                          className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
                        >
                          Board
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQueueUpdate(b._id, 'Checked-In')}
                          className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-950 hover:bg-emerald-100"
                        >
                          Check-In
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQueueUpdate(b._id, 'Completed')}
                          className="rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-stone-800"
                        >
                          Done
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-rose-700">Cancelled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Managed Slots */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-stone-900">
          Scheduled Darshan Slots ({slots.length})
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {slots.map((s) => (
            <div key={s._id} className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase text-[#C2410C]">
                    {s.temple?.name}
                  </span>
                  <h3 className="font-bold text-stone-900">{s.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSlot(s._id)}
                  aria-label={`Delete slot ${s.title}`}
                  className="rounded-lg p-1.5 text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-stone-600">
                {s.date} · {s.startTime} – {s.endTime}
              </p>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                {s.availableSeats} / {s.totalSeats} seats open · Normal ₹{s.normalPrice} / VIP ₹{s.vipPrice}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Create Slot Modal */}
      <ModalDialog
        open={slotModalOpen}
        onClose={() => setSlotModalOpen(false)}
        title="Schedule New Darshan Slot"
        subtitle="Seats become immediately available for online booking."
      >
        <form onSubmit={handleCreateSlot} className="space-y-4">
          <div>
            <label htmlFor="slot-temple" className="block text-xs font-bold text-stone-700">
              Temple
            </label>
            <select
              id="slot-temple"
              required
              value={slotForm.templeId}
              onChange={(e) => setSlotForm({ ...slotForm, templeId: e.target.value })}
              className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3 text-sm"
            >
              {temples.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="slot-title" className="block text-xs font-bold text-stone-700">
                Slot Title
              </label>
              <input
                id="slot-title"
                required
                value={slotForm.title}
                onChange={(e) => setSlotForm({ ...slotForm, title: e.target.value })}
                placeholder="e.g., Seeghra Morning Darshan"
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="slot-pooja" className="block text-xs font-bold text-stone-700">
                Pooja Type
              </label>
              <select
                id="slot-pooja"
                value={slotForm.poojaType}
                onChange={(e) => setSlotForm({ ...slotForm, poojaType: e.target.value })}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3 text-sm"
              >
                {['General', 'Special', 'VIP', 'Abhishekam', 'Aarti'].map((pt) => (
                  <option key={pt} value={pt}>
                    {pt}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="slot-date" className="block text-xs font-bold text-stone-700">
                Date
              </label>
              <input
                id="slot-date"
                type="date"
                required
                value={slotForm.date}
                onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="slot-start" className="block text-xs font-bold text-stone-700">
                Start Time
              </label>
              <input
                id="slot-start"
                required
                value={slotForm.startTime}
                onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="slot-end" className="block text-xs font-bold text-stone-700">
                End Time
              </label>
              <input
                id="slot-end"
                required
                value={slotForm.endTime}
                onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="slot-seats" className="block text-xs font-bold text-stone-700">
                Total Seats
              </label>
              <input
                id="slot-seats"
                type="number"
                min={1}
                required
                value={slotForm.totalSeats}
                onChange={(e) => setSlotForm({ ...slotForm, totalSeats: Number(e.target.value) })}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="slot-normal" className="block text-xs font-bold text-stone-700">
                Normal Price (₹)
              </label>
              <input
                id="slot-normal"
                type="number"
                min={0}
                required
                value={slotForm.normalPrice}
                onChange={(e) => setSlotForm({ ...slotForm, normalPrice: Number(e.target.value) })}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="slot-vip" className="block text-xs font-bold text-stone-700">
                VIP Price (₹)
              </label>
              <input
                id="slot-vip"
                type="number"
                min={0}
                required
                value={slotForm.vipPrice}
                onChange={(e) => setSlotForm({ ...slotForm, vipPrice: Number(e.target.value) })}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="slot-desc" className="block text-xs font-bold text-stone-700">
              Description
            </label>
            <textarea
              id="slot-desc"
              rows={2}
              value={slotForm.description}
              onChange={(e) => setSlotForm({ ...slotForm, description: e.target.value })}
              placeholder="Include queue complex instructions or prasadam details"
              className="mt-1 w-full rounded-xl border border-stone-300 p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setSlotModalOpen(false)}
              className="min-h-[44px] rounded-xl border border-stone-300 px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#7C1D24] px-5 text-sm font-bold text-white"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Publish Slot
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Broadcast Crowd Alert Modal */}
      <ModalDialog
        open={Boolean(alertTemple)}
        onClose={() => setAlertTemple(null)}
        title="Broadcast Live Crowd Advisory"
        subtitle={alertTemple?.name}
      >
        <form onSubmit={handleBroadcastAlert} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="alert-crowd" className="block text-xs font-bold text-stone-700">
                Current Crowd Level
              </label>
              <select
                id="alert-crowd"
                value={alertForm.crowdLevel}
                onChange={(e) => setAlertForm({ ...alertForm, crowdLevel: e.target.value })}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3 text-sm"
              >
                {['Low', 'Moderate', 'High', 'Peak'].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="alert-wait" className="block text-xs font-bold text-stone-700">
                Base Wait Time (mins)
              </label>
              <input
                id="alert-wait"
                type="number"
                min={5}
                value={alertForm.baseWaitMinutes}
                onChange={(e) => setAlertForm({ ...alertForm, baseWaitMinutes: Number(e.target.value) })}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="alert-title" className="block text-xs font-bold text-stone-700">
              Advisory Headline
            </label>
            <input
              id="alert-title"
              required
              value={alertForm.title}
              onChange={(e) => setAlertForm({ ...alertForm, title: e.target.value })}
              className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="alert-msg" className="block text-xs font-bold text-stone-700">
              Message to Devotees
            </label>
            <textarea
              id="alert-msg"
              required
              rows={3}
              value={alertForm.message}
              onChange={(e) => setAlertForm({ ...alertForm, message: e.target.value })}
              placeholder="e.g., Gate 3 express lane is moving rapidly with 15-min wait."
              className="mt-1 w-full rounded-xl border border-stone-300 p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setAlertTemple(null)}
              className="min-h-[44px] rounded-xl border border-stone-300 px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#7C1D24] px-5 text-sm font-bold text-white"
            >
              Send Live Broadcast
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
