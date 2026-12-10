import { Link } from 'react-router-dom';
import { PhoneCall, Mail, ShieldCheck, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-amber-200 bg-[#1C1917] text-stone-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#C2410C] to-[#F59E0B] text-white">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-bold text-white">DarshanEase</span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-400">
            Embark on a peaceful spiritual journey — online temple darshan slot booking, AI-assisted crowd
            prediction, virtual queue tokens, and transparent 80G Seva donations in one unified platform.
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-800/70 bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            WCAG 2.1 AA Accessible · Real-Time Atomic Seat Locking
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300">Platform</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/temples" className="hover:text-white">
                Explore Temples
              </Link>
            </li>
            <li>
              <Link to="/my-bookings" className="hover:text-white">
                My Darshan Passes
              </Link>
            </li>
            <li>
              <Link to="/auth" className="hover:text-white">
                Devotee & Organizer Portal
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300">Pilgrim Helpline</h2>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li className="flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <span>1800-108-DARSHAN (24/7)</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <span>seva@darshanease.in</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-800 px-4 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} DarshanEase Sacred Queue & Slot Management System. All rights reserved.
      </div>
    </footer>
  );
}
