import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Calendar,
  CalendarClock,
  Clock,
  QrCode,
  RefreshCw,
  Ticket,
  Users,
  XCircle,
} from 'lucide-react';
import api from '../services/api';
import ModalDialog from '../components/ModalDialog';
import QRPassCard from '../components/QRPassCard';
import TempleImage from '../components/TempleImage';
import { formatINRStrict } from '../utils/formatters';

const STATUS_BADGES = {
  Confirmed: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  'Checked-In': 'bg-blue-100 text-blue-900 border-blue-300',
  Completed: 'bg-stone-100 text-stone-800 border-stone-300',
  Cancelled: 'bg-rose-100 text-rose-900 border-rose-300',
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const [passBooking, setPassBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [altSlots, setAltSlots] = useState([]);
  const [newSlotId, setNewSlotId] = useState('');
  const [processing, setProcessing] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data.bookings || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const openReschedule = async (booking) => {
    setRescheduleTarget(booking);
    setNewSlotId('');
    setAltSlots([]);
    try {
      const { data } = await api.get('/slots', { params: { templeId: booking.temple?._id } });
      const available = (data.slots || []).filter(
        (s) =>
          s.status === 'Active' &&
          s.availableSeats >= booking.devoteeCount &&
          String(s._id) !== String(booking.slot?._id)
      );
      setAltSlots(available);
      if (available[0]) setNewSlotId(available[0]._id);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleConfirmReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !newSlotId) return;
    setProcessing(true);
    try {
      await api.patch(`/bookings/${rescheduleTarget._id}/reschedule`, { newSlotId });
      toast.success('Booking rescheduled and seats swapped atomically!');
      setRescheduleTarget(null);
      loadBookings();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setProcessing(true);
    try {
      await api.patch(`/bookings/${cancelTarget._id}/cancel`);
      toast.success('Booking cancelled & seats restored to temple pool.');
      setCancelTarget(null);
      loadBookings();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const filtered = filter === 'All' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
            Devotee Passbook & Virtual Queue
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-stone-900">
            My Darshan Bookings ({bookings.length})
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            View your Digital QR E-Passes, track live virtual queue boarding, print 80G receipts, or reschedule.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Confirmed', 'Checked-In', 'Completed', 'Cancelled'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold transition ${
                filter === tab
                  ? 'bg-[#7C1D24] text-white'
                  : 'border border-stone-300 bg-white text-stone-700 hover:bg-amber-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-stone-200" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center">
          <Ticket className="mx-auto h-10 w-10 text-amber-700" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold text-stone-900">No darshan passes found</h2>
          <p className="mt-1 text-sm text-stone-600">
            Explore India’s sacred temples and reserve a peaceful slot online.
          </p>
          <Link
            to="/temples"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[#7C1D24] px-6 text-sm font-bold text-white"
          >
            Browse Temples
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => (
            <article
              key={booking._id}
              className="grid gap-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs md:grid-cols-12 items-center"
            >
              <div className="md:col-span-3">
                <TempleImage
                  src={booking.temple?.imageUrl}
                  alt={booking.temple?.name || 'Temple'}
                  className="h-36 w-full rounded-xl object-cover"
                />
              </div>

              <div className="md:col-span-6 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                      STATUS_BADGES[booking.status] || STATUS_BADGES.Confirmed
                    }`}
                  >
                    {booking.status}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-950">
                    Token: {booking.queueToken} · {booking.queueStatus}
                  </span>
                  <span className="font-mono text-xs font-semibold text-stone-500">
                    {booking.bookingCode}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-stone-900">
                  {booking.temple?.name}
                </h2>
                <p className="text-sm font-semibold text-[#C2410C]">
                  {booking.slot?.title} ({booking.ticketType} Tier)
                </p>

                <div className="flex flex-wrap gap-4 text-xs font-medium text-stone-700">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                    {booking.bookingDate}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                    {booking.slot?.startTime} – {booking.slot?.endTime}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                    {booking.devoteeCount} devotee(s)
                  </span>
                </div>

                <p className="text-xs text-stone-600">
                  Total Paid: <strong className="text-stone-900">{formatINRStrict(booking.totalAmount)}</strong>
                  {booking.donationAmount > 0 && (
                    <span className="ml-2 text-emerald-800">
                      (Includes {formatINRStrict(booking.donationAmount)} Seva Donation)
                    </span>
                  )}
                </p>
              </div>

              <div className="md:col-span-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setPassBooking(booking)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#7C1D24] px-4 text-xs font-bold text-white hover:bg-[#5E141A]"
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  QR E-Pass & Receipt
                </button>

                {booking.status === 'Confirmed' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => openReschedule(booking)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 text-xs font-bold text-amber-950 hover:bg-amber-100"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Reschedule
                    </button>
                    <button
                      type="button"
                      onClick={() => setCancelTarget(booking)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-3 text-xs font-bold text-rose-900 hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Digital QR E-Pass Dialog */}
      <ModalDialog
        open={Boolean(passBooking)}
        onClose={() => setPassBooking(null)}
        title="Digital Darshan E-Pass & Receipt"
        subtitle={passBooking ? `Pass Code: ${passBooking.bookingCode}` : ''}
        maxWidth="46rem"
      >
        <QRPassCard booking={passBooking} />
      </ModalDialog>

      {/* Reschedule Dialog */}
      <ModalDialog
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Darshan Slot"
        subtitle={rescheduleTarget ? `${rescheduleTarget.temple?.name} (${rescheduleTarget.bookingCode})` : ''}
      >
        <form onSubmit={handleConfirmReschedule} className="space-y-4">
          {altSlots.length === 0 ? (
            <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
              No alternate open slots are currently available at this temple for {rescheduleTarget?.devoteeCount}{' '}
              devotee(s).
            </p>
          ) : (
            <div>
              <label htmlFor="reschedule-slot" className="block text-xs font-bold text-stone-700">
                Choose New Darshan Window
              </label>
              <select
                id="reschedule-slot"
                value={newSlotId}
                onChange={(e) => setNewSlotId(e.target.value)}
                required
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-stone-300 bg-white px-3 text-sm"
              >
                {altSlots.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.date} · {s.startTime} – {s.endTime} · {s.title} ({s.availableSeats} seats left)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setRescheduleTarget(null)}
              className="min-h-[44px] rounded-xl border border-stone-300 px-4 text-sm font-semibold"
            >
              Close
            </button>
            {altSlots.length > 0 && (
              <button
                type="submit"
                disabled={processing}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#7C1D24] px-5 text-sm font-bold text-white"
              >
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
                {processing ? 'Updating...' : 'Confirm Reschedule'}
              </button>
            )}
          </div>
        </form>
      </ModalDialog>

      {/* Destructive Cancellation Dialog (autofocus on safe action per Modern Web Guidance) */}
      <ModalDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Darshan Booking?"
        subtitle="Your reserved seats will be immediately released back to other pilgrims."
        maxWidth="30rem"
      >
        <div className="space-y-4">
          <p className="text-sm text-stone-700">
            Are you sure you want to cancel pass <strong>{cancelTarget?.bookingCode}</strong> at{' '}
            <strong>{cancelTarget?.temple?.name}</strong>? Refund status will be marked immediately.
          </p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              autoFocus
              onClick={() => setCancelTarget(null)}
              className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-5 text-sm font-bold text-stone-900 hover:bg-stone-100"
            >
              Keep Booking
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={handleConfirmCancel}
              className="min-h-[44px] rounded-xl bg-rose-700 px-5 text-sm font-bold text-white hover:bg-rose-800 disabled:opacity-60"
            >
              {processing ? 'Cancelling...' : 'Yes, Cancel Pass'}
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
