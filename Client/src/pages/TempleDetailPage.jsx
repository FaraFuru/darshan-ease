import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Users,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import TempleImage from '../components/TempleImage';
import CrowdBadge from '../components/CrowdBadge';
import ModalDialog from '../components/ModalDialog';
import QRPassCard from '../components/QRPassCard';
import { formatINR, formatINRStrict } from '../utils/formatters';

const DONATION_CAUSES = [
  'None',
  'Annadanam (Free Meals)',
  'Temple Preservation',
  'Vedic Pathashala',
  'Goshala Seva',
];

export default function TempleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshProfile } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Booking Dialog State
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [ticketType, setTicketType] = useState('Normal');
  const [devoteeCount, setDevoteeCount] = useState(1);
  const [devoteeNames, setDevoteeNames] = useState('');
  const [donationAmount, setDonationAmount] = useState(0);
  const [donationCause, setDonationCause] = useState('Annadanam (Free Meals)');
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false);
  const [specialAssistance, setSpecialAssistance] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Review Form State
  const [rating, setRating] = useState(5);
  const [crowdExperience, setCrowdExperience] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadTemple = useCallback(async () => {
    try {
      const res = await api.get(`/temples/${id}`);
      setData(res.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTemple();
  }, [loadTemple]);

  const openBookingModal = (slot) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to book your darshan slot');
      navigate('/auth', { state: { from: `/temples/${id}` } });
      return;
    }
    setSelectedSlot(slot);
    setTicketType('Normal');
    setDevoteeCount(1);
    setDevoteeNames(user?.name || '');
    setDonationAmount(0);
    setDonationCause('Annadanam (Free Meals)');
    setUseLoyaltyPoints(false);
    setSpecialAssistance(false);
  };

  const unitPrice = selectedSlot
    ? ticketType === 'VIP'
      ? selectedSlot.vipPrice
      : selectedSlot.normalPrice
    : 0;
  const ticketSubtotal = unitPrice * devoteeCount;
  const loyaltyDiscount =
    useLoyaltyPoints && (user?.loyaltyPoints || 0) >= 100 && ticketSubtotal > 0
      ? Math.min(50, Math.round(ticketSubtotal * 0.25))
      : 0;
  const grandTotal = Math.max(0, ticketSubtotal - loyaltyDiscount + Number(donationAmount || 0));

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedSlot) return;
    setSubmittingBooking(true);
    try {
      const res = await api.post('/bookings', {
        slotId: selectedSlot._id,
        ticketType,
        devoteeCount: Number(devoteeCount),
        devoteeNames: devoteeNames
          .split(',')
          .map((n) => n.trim())
          .filter(Boolean),
        donationAmount: Number(donationAmount) || 0,
        donationCause: Number(donationAmount) > 0 ? donationCause : 'None',
        useLoyaltyPoints,
        specialAssistance,
        paymentMethod,
      });
      toast.success(`Darshan Confirmed! Queue Token: ${res.data.booking.queueToken}`);
      setSelectedSlot(null);
      setConfirmedBooking(res.data.booking);
      await Promise.all([loadTemple(), refreshProfile()]);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to submit feedback');
      navigate('/auth');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        templeId: id,
        rating: Number(rating),
        crowdExperience: Number(crowdExperience),
        comment,
      });
      toast.success('Thank you! Your darshan feedback has been published.');
      setComment('');
      loadTemple();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-80 animate-pulse rounded-3xl bg-stone-200" />
      </div>
    );
  }

  if (!data?.temple) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Temple not found</h1>
        <Link to="/temples" className="mt-4 inline-block font-semibold text-[#7C1D24] underline">
          Back to Temples Directory
        </Link>
      </div>
    );
  }

  const { temple, slots, events, reviews, smartInsights } = data;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/temples"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700 hover:text-[#7C1D24]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to All Temples
      </Link>

      {/* Temple Hero Header */}
      <section className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="grid lg:grid-cols-12">
          <div className="relative h-72 lg:col-span-5 lg:h-auto">
            <TempleImage src={temple.imageUrl} alt={temple.name} className="h-full w-full object-cover" />
            <div className="absolute left-4 top-4">
              <CrowdBadge
                level={smartInsights?.crowdLevel || temple.crowdLevel}
                waitMinutes={smartInsights?.estimatedWaitMinutes || temple.baseWaitMinutes}
              />
            </div>
          </div>

          <div className="space-y-4 p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
                {temple.deity}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                {temple.ratingAvg?.toFixed(1)} ({temple.reviewCount} reviews)
              </span>
            </div>

            <h1 className="font-display text-3xl font-extrabold text-stone-900">{temple.name}</h1>

            <p className="flex items-start gap-2 text-sm text-stone-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>{temple.location}</span>
            </p>

            <p className="text-sm leading-relaxed text-stone-700">{temple.description}</p>

            <div className="grid gap-3 rounded-2xl bg-amber-50/70 p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="font-bold uppercase text-stone-500">Darshan Timings</span>
                <p className="mt-0.5 font-semibold text-stone-900">
                  {temple.openTime} – {temple.closeTime}
                </p>
              </div>
              <div>
                <span className="font-bold uppercase text-stone-500">Dress Code & Guidance</span>
                <p className="mt-0.5 font-semibold text-stone-900">{temple.dressCode}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(temple.facilities || []).map((fac) => (
                <span
                  key={fac}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-semibold text-stone-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  {fac}
                </span>
              ))}
            </div>

            {temple.activeAlert && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C2410C]" aria-hidden="true" />
                <p>{temple.activeAlert}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Domain Innovation #1: Smart Crowd Predictor & Hourly Forecast */}
      {smartInsights && (
        <section className="rounded-3xl border border-amber-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#C2410C]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Smart Crowd Predictor & Peaceful Window Forecast
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-stone-900">
                Real-Time Queue Telemetry
              </h2>
              <p className="mt-1 text-sm text-stone-600">{smartInsights.advisory}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-center">
                <p className="text-[11px] font-bold uppercase text-stone-500">Crowd Index</p>
                <p className="text-2xl font-extrabold text-[#7C1D24]">
                  {smartInsights.crowdDensityIndex}%
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-center">
                <p className="text-[11px] font-bold uppercase text-stone-500">Est. Queue Wait</p>
                <p className="text-2xl font-extrabold text-amber-800">
                  ~{smartInsights.estimatedWaitMinutes}m
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-center">
                <p className="text-[11px] font-bold uppercase text-emerald-800">Quietest Window</p>
                <p className="text-base font-extrabold text-emerald-950">
                  {smartInsights.bestTimeToVisit}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={smartInsights.hourlyForecast}>
                <defs>
                  <linearGradient id="crowdGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C2410C" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#C2410C" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                <XAxis dataKey="timeBand" tick={{ fontSize: 12, fill: '#44403C' }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 12, fill: '#44403C' }} />
                <Tooltip
                  formatter={(value, name) =>
                    name === 'crowdIndex' ? [`${value}%`, 'Crowd Density'] : [`${value} min`, 'Est. Wait']
                  }
                />
                <Area
                  type="monotone"
                  dataKey="crowdIndex"
                  stroke="#9A2B18"
                  strokeWidth={2.5}
                  fill="url(#crowdGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Available Darshan Slots */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-stone-900">
              Available Darshan & Pooja Slots ({slots.length})
            </h2>
            <p className="text-sm text-stone-600">
              Seats lock atomically upon booking. Choose Normal or VIP Express Darshan with optional Seva donation.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {slots.map((slot) => {
            const scored = smartInsights?.recommendedSlots?.find(
              (r) => String(r.slotId) === String(slot._id)
            );
            const isAvailable = slot.status === 'Active' && slot.availableSeats > 0;
            const seatPct = Math.round((slot.availableSeats / (slot.totalSeats || 1)) * 100);

            return (
              <article
                key={slot._id}
                className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition hover:border-amber-400"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                      {slot.poojaType}
                    </span>
                    {scored && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                        Peace Score {scored.peacefulScore}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold text-stone-900">{slot.title}</h3>
                  <p className="mt-1 text-xs text-stone-600">{slot.description}</p>

                  <div className="mt-3 space-y-1.5 text-xs font-medium text-stone-700">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      {slot.date}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      {slot.startTime} – {slot.endTime}
                      {scored ? ` (Est. ~${scored.predictedWaitMins}m wait)` : ''}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      <span className="font-bold text-emerald-800">{slot.availableSeats}</span> /{' '}
                      {slot.totalSeats} seats open
                    </p>
                  </div>

                  {/* Seat Capacity Bar */}
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className={`h-full rounded-full ${
                        seatPct > 40 ? 'bg-emerald-600' : seatPct > 15 ? 'bg-amber-500' : 'bg-rose-600'
                      }`}
                      style={{ width: `${Math.min(100, seatPct)}%` }}
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-stone-50 p-2.5 text-xs">
                    <div>
                      <span className="text-stone-500">Normal Darshan</span>
                      <p className="text-sm font-extrabold text-stone-900">
                        {formatINR(slot.normalPrice)}
                      </p>
                    </div>
                    <div>
                      <span className="text-stone-500">VIP Express</span>
                      <p className="text-sm font-extrabold text-[#7C1D24]">
                        {formatINR(slot.vipPrice)}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => openBookingModal(slot)}
                  className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#7C1D24] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#5E141A] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
                >
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  {isAvailable ? 'Book This Darshan Slot' : 'Slot Full / Unavailable'}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Festivals & Devotee Reviews */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-bold text-stone-900">Temple Events & Festivals</h2>
          {events.length === 0 ? (
            <p className="rounded-2xl border border-stone-200 bg-white p-5 text-sm text-stone-600">
              No upcoming special festivals listed right now.
            </p>
          ) : (
            events.map((ev) => (
              <div key={ev._id} className="rounded-2xl border border-amber-200 bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase text-[#C2410C]">{ev.eventDate}</span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                    {ev.status}
                  </span>
                </div>
                <h3 className="mt-1 font-bold text-stone-900">{ev.title}</h3>
                <p className="mt-1 text-sm text-stone-600">{ev.description}</p>
                <p className="mt-2 text-xs text-stone-500">
                  Timings: {ev.startTime} – {ev.endTime} · Crowd Surge Factor: {ev.expectedCrowdMultiplier}x
                </p>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-display text-2xl font-bold text-stone-900">
            Devotee Reviews & Queue Feedback ({reviews.length})
          </h2>

          <form
            onSubmit={handleReviewSubmit}
            className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4"
          >
            <h3 className="text-sm font-bold text-stone-900">Share Your Darshan Experience</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="review-rating" className="block text-xs font-bold text-stone-700">
                  Overall Spiritual Rating (1–5)
                </label>
                <select
                  id="review-rating"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="crowd-rating" className="block text-xs font-bold text-stone-700">
                  Queue Management Rating (1–5)
                </label>
                <select
                  id="crowd-rating"
                  value={crowdExperience}
                  onChange={(e) => setCrowdExperience(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5 Smooth Queue
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="review-comment" className="block text-xs font-bold text-stone-700">
                Feedback Comment <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="review-comment"
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How was the queue waiting time, cleanliness, and QR pass check-in?"
                className="mt-1 w-full rounded-xl border border-stone-300 p-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-stone-900 px-5 text-sm font-bold text-white hover:bg-stone-800 disabled:opacity-60"
            >
              {submittingReview ? 'Publishing...' : 'Submit Feedback'}
            </button>
          </form>

          <div className="space-y-3">
            {reviews.map((rev) => (
              <article key={rev._id} className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-stone-900">{rev.user?.name || 'Devotee'}</p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                    {rev.rating}/5 · Queue {rev.crowdExperience}/5
                  </span>
                </div>
                <p className="mt-2 text-sm text-stone-700">{rev.comment}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Native <dialog> Booking Checkout Modal */}
      <ModalDialog
        open={Boolean(selectedSlot)}
        onClose={() => setSelectedSlot(null)}
        title="Confirm Darshan Slot Booking"
        subtitle={
          selectedSlot
            ? `${temple.name} · ${selectedSlot.title} (${selectedSlot.date}, ${selectedSlot.startTime})`
            : ''
        }
      >
        {selectedSlot && (
          <form onSubmit={handleConfirmBooking} className="space-y-5">
            {/* Radio group for 2 exclusive options (Modern Web Guidance Selection Control Matrix) */}
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wider text-stone-700">
                Select Ticket Tier
              </legend>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {['Normal', 'VIP'].map((tier) => {
                  const price = tier === 'VIP' ? selectedSlot.vipPrice : selectedSlot.normalPrice;
                  return (
                    <label
                      key={tier}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${
                        ticketType === tier
                          ? 'border-[#7C1D24] bg-amber-50'
                          : 'border-stone-300 bg-white hover:bg-stone-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="ticketType"
                        value={tier}
                        checked={ticketType === tier}
                        onChange={() => setTicketType(tier)}
                        className="h-4 w-4 accent-[#7C1D24]"
                      />
                      <div>
                        <span className="block text-sm font-bold text-stone-900">
                          {tier} Darshan
                        </span>
                        <span className="text-xs font-semibold text-[#C2410C]">
                          {formatINR(price)} / devotee
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="devotee-count" className="block text-xs font-bold text-stone-700">
                  Number of Devotees (1–10)
                </label>
                <input
                  id="devotee-count"
                  type="number"
                  min={1}
                  max={Math.min(10, selectedSlot.availableSeats)}
                  required
                  value={devoteeCount}
                  onChange={(e) => setDevoteeCount(Math.max(1, Number(e.target.value)))}
                  className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="payment-method" className="block text-xs font-bold text-stone-700">
                  Payment Gateway Mode
                </label>
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3 text-sm"
                >
                  <option value="UPI">UPI Instant Pay</option>
                  <option value="Card">Debit / Credit Card</option>
                  <option value="NetBanking">Net Banking</option>
                  <option value="Temple Wallet">DarshanEase Wallet</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="devotee-names" className="block text-xs font-bold text-stone-700">
                Devotee Full Names (comma-separated for E-Pass)
              </label>
              <input
                id="devotee-names"
                type="text"
                required
                value={devoteeNames}
                onChange={(e) => setDevoteeNames(e.target.value)}
                placeholder="e.g., Shiva Kumar, Lakshmi Devi"
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>

            {/* Optional Seva Donation Integration */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
                <HeartHandshake className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
                Optional Temple Seva Donation (80G Receipt Included)
              </div>
              <div className="flex flex-wrap gap-2">
                {[0, 101, 251, 501, 1001].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setDonationAmount(amt)}
                    className={`min-h-[38px] rounded-lg border px-3 text-xs font-bold transition ${
                      Number(donationAmount) === amt
                        ? 'border-[#7C1D24] bg-[#7C1D24] text-white'
                        : 'border-amber-300 bg-white text-stone-800 hover:bg-amber-100'
                    }`}
                  >
                    {amt === 0 ? 'No Donation' : `₹${amt}`}
                  </button>
                ))}
              </div>
              {Number(donationAmount) > 0 && (
                <div>
                  <label htmlFor="donation-cause" className="block text-xs font-bold text-stone-700">
                    Seva Cause
                  </label>
                  <select
                    id="donation-cause"
                    value={donationCause}
                    onChange={(e) => setDonationCause(e.target.value)}
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-amber-300 bg-white px-3 text-sm"
                  >
                    {DONATION_CAUSES.filter((c) => c !== 'None').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Accessibility & Loyalty Toggles */}
            <div className="space-y-2.5 text-sm">
              <label className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={specialAssistance}
                  onChange={(e) => setSpecialAssistance(e.target.checked)}
                  className="h-4 w-4 accent-[#7C1D24]"
                />
                <span>Request Senior Citizen / Wheelchair Priority Gate Assistance</span>
              </label>

              {(user?.loyaltyPoints || 0) >= 100 && ticketSubtotal > 0 && (
                <label className="flex items-center gap-2.5 text-emerald-900 font-medium">
                  <input
                    type="checkbox"
                    checked={useLoyaltyPoints}
                    onChange={(e) => setUseLoyaltyPoints(e.target.checked)}
                    className="h-4 w-4 accent-emerald-700"
                  />
                  <span>
                    Redeem 100 Loyalty Points (Balance: {user.loyaltyPoints} pts) for −
                    {formatINRStrict(Math.min(50, Math.round(ticketSubtotal * 0.25)))} off
                  </span>
                </label>
              )}
            </div>

            {/* Live Pricing Summary */}
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm space-y-1.5">
              <div className="flex justify-between">
                <span>
                  Darshan Tickets ({devoteeCount} × {formatINRStrict(unitPrice)})
                </span>
                <span className="font-semibold">{formatINRStrict(ticketSubtotal)}</span>
              </div>
              {loyaltyDiscount > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <span>Loyalty Discount</span>
                  <span>−{formatINRStrict(loyaltyDiscount)}</span>
                </div>
              )}
              {Number(donationAmount) > 0 && (
                <div className="flex justify-between text-amber-900">
                  <span>Seva Donation ({donationCause})</span>
                  <span>{formatINRStrict(donationAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-stone-300 pt-2 text-base font-extrabold text-stone-900">
                <span>Authoritative Total</span>
                <span>{formatINRStrict(grandTotal)}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedSlot(null)}
                className="min-h-[46px] rounded-xl border border-stone-300 px-5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingBooking}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#7C1D24] px-6 text-sm font-bold text-white hover:bg-[#5E141A] disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {submittingBooking ? 'Locking Seats...' : `Pay ${formatINRStrict(grandTotal)} & Issue QR Pass`}
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* Instant QR E-Pass Confirmation Modal */}
      <ModalDialog
        open={Boolean(confirmedBooking)}
        onClose={() => setConfirmedBooking(null)}
        title="Booking Confirmed — Digital QR E-Pass"
        subtitle="Saved to My Bookings. Print or present this QR pass at the temple gate."
        maxWidth="46rem"
      >
        <QRPassCard booking={confirmedBooking} />
      </ModalDialog>
    </div>
  );
}
