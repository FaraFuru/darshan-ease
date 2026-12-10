import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, MapPin, Search, SlidersHorizontal, Star, Users } from 'lucide-react';
import api from '../services/api';
import TempleImage from '../components/TempleImage';
import CrowdBadge from '../components/CrowdBadge';
import { formatINR } from '../utils/formatters';

export default function TemplesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [temples, setTemples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [crowdLevel, setCrowdLevel] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [sort, setSort] = useState('rating');

  const fetchTemples = async (paramsObj = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get('/temples', { params: paramsObj });
      setTemples(data.temples || []);
    } catch {
      setTemples([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemples({
      search: search || undefined,
      crowdLevel: crowdLevel !== 'All' ? crowdLevel : undefined,
      state: stateFilter !== 'All' ? stateFilter : undefined,
      sort,
    });
  }, [crowdLevel, stateFilter, sort]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      setSearchParams({ search: search.trim() });
    } else {
      setSearchParams({});
    }
    fetchTemples({
      search: search.trim() || undefined,
      crowdLevel: crowdLevel !== 'All' ? crowdLevel : undefined,
      state: stateFilter !== 'All' ? stateFilter : undefined,
      sort,
    });
  };

  const states = ['All', 'Andhra Pradesh', 'Uttar Pradesh', 'Maharashtra', 'Tamil Nadu', 'Gujarat', 'Odisha'];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
          Real-Time Availability & Crowd Telemetry
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-stone-900 sm:text-4xl">
          Sacred Temples Directory
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-stone-600">
          Compare live queue wait times, inspect open darshan slots, and reserve verified digital passes.
        </p>
      </div>

      {/* Semantic <search> landmark */}
      <search className="mb-8 rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-12 items-end">
          <div className="md:col-span-5">
            <label htmlFor="temple-dir-search" className="block text-xs font-bold uppercase text-stone-700">
              Search Temple, City, or Deity
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                aria-hidden="true"
              />
              <input
                id="temple-dir-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g., Kashi, Shiva, Tirumala, Shirdi..."
                autoCorrect="off"
                spellCheck={false}
                className="w-full min-h-[46px] rounded-xl border border-stone-300 pl-9 pr-3 text-sm text-stone-900"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="state-filter" className="block text-xs font-bold uppercase text-stone-700">
              State
            </label>
            <select
              id="state-filter"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="mt-1.5 w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900"
            >
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="crowd-filter" className="block text-xs font-bold uppercase text-stone-700">
              Crowd Level
            </label>
            <select
              id="crowd-filter"
              value={crowdLevel}
              onChange={(e) => setCrowdLevel(e.target.value)}
              className="mt-1.5 w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900"
            >
              <option value="All">All Levels</option>
              <option value="Low">Low (Peaceful)</option>
              <option value="Moderate">Moderate</option>
              <option value="High">High</option>
              <option value="Peak">Peak</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="sort-filter" className="block text-xs font-bold uppercase text-stone-700">
              Sort By
            </label>
            <select
              id="sort-filter"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="mt-1.5 w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900"
            >
              <option value="rating">Top Rated</option>
              <option value="wait_asc">Shortest Queue Wait</option>
              <option value="name_asc">Name (A–Z)</option>
            </select>
          </div>

          <div className="md:col-span-1">
            <button
              type="submit"
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-1 rounded-xl bg-[#7C1D24] px-4 text-sm font-bold text-white hover:bg-[#5E141A]"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span className="md:sr-only">Apply</span>
            </button>
          </div>
        </form>
      </search>

      {/* Results */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-96 animate-pulse rounded-2xl border border-stone-200 bg-stone-100" />
          ))}
        </div>
      ) : temples.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
          <p className="font-display text-xl font-bold text-stone-900">No temples matched your filters</p>
          <p className="mt-1 text-sm text-stone-600">Try clearing the state or crowd filter to view all shrines.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCrowdLevel('All');
              setStateFilter('All');
              setSearchParams({});
              fetchTemples({});
            }}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#7C1D24] px-5 text-sm font-bold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {temples.map((temple) => (
            <article
              key={temple._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:shadow-lg"
            >
              <div className="relative h-52">
                <TempleImage src={temple.imageUrl} alt={temple.name} className="h-full w-full object-cover" />
                <div className="absolute left-3 top-3">
                  <CrowdBadge level={temple.crowdLevel} waitMinutes={temple.baseWaitMinutes} />
                </div>
                <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-stone-950/80 px-2.5 py-1 text-xs font-bold text-amber-300">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  {temple.ratingAvg?.toFixed(1) || '4.8'} ({temple.reviewCount || 0})
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[#C2410C]">{temple.deity}</p>
                  <h2 className="mt-1 font-display text-xl font-bold text-stone-900">{temple.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-600">
                    <MapPin className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                    {temple.city}, {temple.state}
                  </p>
                  <p className="mt-2.5 text-sm text-stone-600 line-clamp-2">{temple.description}</p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(temple.facilities || []).slice(0, 3).map((fac) => (
                      <span
                        key={fac}
                        className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                  <div className="space-y-0.5 text-xs">
                    <p className="flex items-center gap-1 font-bold text-emerald-800">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {temple.totalAvailableSeats} seats across {temple.activeSlotsCount} slots
                    </p>
                    <p className="flex items-center gap-1 text-stone-600">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      From {formatINR(temple.startingPrice)}
                    </p>
                  </div>
                  <Link
                    to={`/temples/${temple._id}`}
                    className="inline-flex min-h-[42px] items-center rounded-xl bg-[#7C1D24] px-4 py-2 text-xs font-bold text-white hover:bg-[#5E141A]"
                  >
                    View Slots
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
