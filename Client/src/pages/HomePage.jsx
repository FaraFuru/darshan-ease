import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Clock,
  HeartHandshake,
  MapPin,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import api from '../services/api';
import TempleImage from '../components/TempleImage';
import CrowdBadge from '../components/CrowdBadge';
import { formatINR } from '../utils/formatters';

export default function HomePage() {
  const [temples, setTemples] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [events, setEvents] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.get('/temples'), api.get('/slots/recommend'), api.get('/events')])
      .then(([tRes, rRes, eRes]) => {
        setTemples(tRes.data.temples || []);
        setRecommended(rRes.data.recommendations || []);
        setEvents(eRes.data.events || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    navigate(`/temples${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <div className="space-y-16 pb-10">
      {/* Sacred Heritage Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#5B131A] via-[#7C1D24] to-[#B45309] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, #FDE68A 0, transparent 40%), radial-gradient(circle at 80% 70%, #FDBA74 0, transparent 45%)',
          }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-amber-100 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              Smart Crowd Prediction · Instant QR E-Pass · 80G Seva Donations
            </span>

            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Peaceful Temple Darshan,{' '}
              <span className="text-amber-300">Without the Queue Chaos</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-amber-50/90 sm:text-lg">
              Reserve verified darshan slots across India’s iconic shrines, check real-time crowd wait
              forecasts, receive your Virtual Queue Token, and contribute to sacred Annadanam Seva in
              seconds.
            </p>

            {/* Semantic <search> Landmark */}
            <search>
              <form
                onSubmit={handleQuickSearch}
                className="flex flex-col gap-2.5 rounded-2xl bg-white p-2 shadow-xl sm:flex-row"
              >
                <label htmlFor="hero-temple-search" className="sr-only">
                  Search temples, deities, or pilgrimage cities
                </label>
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-temple-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search Tirumala, Kashi Vishwanath, Shirdi, Lord Shiva..."
                    autoCorrect="off"
                    spellCheck={false}
                    className="w-full min-h-[48px] rounded-xl border-0 bg-transparent pl-11 pr-4 text-base text-stone-900 placeholder:text-stone-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#7C1D24] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5E141A]"
                >
                  Find Darshan Slots
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </search>

            <div className="grid grid-cols-3 gap-4 pt-2 sm:max-w-lg">
              <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-xs">
                <p className="font-display text-2xl font-bold text-amber-200">{temples.length || 6}+</p>
                <p className="text-xs text-amber-100/90">Verified Shrines</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-xs">
                <p className="font-display text-2xl font-bold text-amber-200">100%</p>
                <p className="text-xs text-amber-100/90">Atomic Seat Lock</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-xs">
                <p className="font-display text-2xl font-bold text-amber-200">Live</p>
                <p className="text-xs text-amber-100/90">Queue Telemetry</p>
              </div>
            </div>
          </div>

          {/* Right Highlight Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-amber-200/30 bg-white/10 p-5 backdrop-blur-md shadow-2xl">
              <div className="overflow-hidden rounded-2xl">
                <TempleImage
                  src={temples[0]?.imageUrl}
                  alt={temples[0]?.name || 'Tirumala Sacred Temple'}
                  className="h-60 w-full object-cover"
                />
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                    Live Featured Shrine
                  </span>
                  <CrowdBadge
                    level={temples[0]?.crowdLevel || 'High'}
                    waitMinutes={temples[0]?.baseWaitMinutes || 45}
                  />
                </div>
                <h2 className="font-display text-xl font-bold text-white">
                  {temples[0]?.name || 'Sri Venkateswara Swamy Temple (Tirumala)'}
                </h2>
                <p className="text-sm text-amber-100/90 line-clamp-2">
                  {temples[0]?.activeAlert ||
                    'Pre-book Peaceful Afternoon slots with instant QR Pass and Virtual Queue Token.'}
                </p>
                {temples[0] && (
                  <Link
                    to={`/temples/${temples[0]._id}`}
                    className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-stone-950 transition hover:bg-amber-300"
                  >
                    Inspect Live Slots & Crowd Forecast
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Domain Innovation #1: Peaceful Darshan Smart Recommender */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
              Smart Crowd Predictor Engine
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-stone-900">
              Top Peaceful Darshan Windows Right Now
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Ranked dynamically by lowest queue congestion, high seat availability, and senior-citizen accessibility.
            </p>
          </div>
          <Link
            to="/temples"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#7C1D24] hover:underline"
          >
            Browse All Shrines <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {(loading ? Array.from({ length: 3 }) : recommended.slice(0, 3)).map((item, i) =>
            loading ? (
              <div key={i} className="h-56 animate-pulse rounded-2xl border border-stone-200 bg-stone-100" />
            ) : (
              <article
                key={item.slotId}
                className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-white p-5 shadow-xs transition hover:border-amber-400 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                      Peace Score {item.peacefulScore}/100
                    </span>
                    <span className="text-xs font-semibold text-stone-600">
                      Est. Wait ~{item.predictedWaitMins} min
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-stone-900">
                    {item.templeName}
                  </h3>
                  <p className="text-sm font-semibold text-[#C2410C]">{item.title}</p>
                  <p className="mt-2 text-xs text-stone-600">{item.recommendationReason}</p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-stone-700">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      {item.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      {item.startTime}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                      {item.availableSeats} seats left
                    </span>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-3">
                  <div>
                    <span className="block text-[11px] text-stone-500">From</span>
                    <span className="text-base font-extrabold text-stone-900">
                      {formatINR(item.normalPrice)}
                    </span>
                  </div>
                  <Link
                    to={`/temples/${item.templeId}`}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#7C1D24] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#5E141A]"
                  >
                    Reserve Slot
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )
          )}
        </div>
      </section>

      {/* Featured Temples Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
              Sacred Destinations
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-stone-900">
              Verified Pilgrimage Centers
            </h2>
          </div>
          <Link
            to="/temples"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-800 hover:bg-amber-50"
          >
            View All Temples
          </Link>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {temples.slice(0, 6).map((temple) => (
            <article
              key={temple._id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="relative h-52 overflow-hidden">
                <TempleImage
                  src={temple.imageUrl}
                  alt={temple.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute left-3 top-3">
                  <CrowdBadge level={temple.crowdLevel} waitMinutes={temple.baseWaitMinutes} />
                </div>
                <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-stone-950/80 px-2.5 py-1 text-xs font-bold text-amber-300">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  {temple.ratingAvg?.toFixed(1) || '4.8'}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#C2410C]">
                    {temple.deity}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-stone-900">
                    {temple.name}
                  </h3>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-stone-600">
                    <MapPin className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                    {temple.city}, {temple.state}
                  </p>
                  <p className="mt-2.5 text-sm text-stone-600 line-clamp-2">{temple.description}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                  <div className="text-xs text-stone-600">
                    <span className="block font-bold text-emerald-800">
                      {temple.totalAvailableSeats} seats open
                    </span>
                    <span>
                      {temple.openTime} – {temple.closeTime}
                    </span>
                  </div>
                  <Link
                    to={`/temples/${temple._id}`}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-100 px-4 py-2 text-sm font-bold text-[#7C1D24] transition hover:bg-[#7C1D24] hover:text-white"
                  >
                    Book Darshan
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Upcoming Festivals & Core Pillar Cards */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50/50 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-stone-900">
              Upcoming Sacred Festivals & Crowd Advisories
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Festival load multipliers automatically adjust wait-time estimates in our Smart Crowd Engine.
            </p>
            <div className="mt-5 space-y-3">
              {events.slice(0, 4).map((ev) => (
                <div
                  key={ev._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-white p-4"
                >
                  <div>
                    <p className="text-xs font-bold uppercase text-[#C2410C]">
                      {ev.temple?.name} · {ev.eventDate}
                    </p>
                    <h3 className="font-bold text-stone-900">{ev.title}</h3>
                    <p className="mt-0.5 text-xs text-stone-600">{ev.description}</p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                    {ev.expectedCrowdMultiplier}x Crowd Load
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <span className="rounded-xl bg-amber-100 p-2.5 text-[#7C1D24]">
                  <QrCode className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-stone-900">Digital QR E-Pass & Virtual Queue</h3>
                  <p className="mt-1 text-sm text-stone-600">
                    Every booking generates a unique QR pass and sequential token (Q-101 / VQ-101)
                    verified instantly by temple gate organizers.
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <span className="rounded-xl bg-emerald-100 p-2.5 text-emerald-900">
                  <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-stone-900">Integrated 80G Seva Donations</h3>
                  <p className="mt-1 text-sm text-stone-600">
                    Support Annadanam (free meals), Goshala Seva, or Temple Preservation directly
                    during slot checkout with a printable receipt.
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <span className="rounded-xl bg-orange-100 p-2.5 text-orange-900">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-stone-900">Multi-Role Temple Governance</h3>
                  <p className="mt-1 text-sm text-stone-600">
                    Dedicated portals for Devotees, Temple Organizers, and System Administrators
                    with live analytics, CSV exports, and immutable audit trails.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
