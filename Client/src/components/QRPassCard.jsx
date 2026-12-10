import { Printer, CheckCircle2, Ticket, HeartHandshake, ShieldCheck, Users } from 'lucide-react';
import { formatINRStrict, generateQRMatrix } from '../utils/formatters';

const QUEUE_STEPS = ['Scheduled', 'Boarding', 'Checked-In', 'Completed'];

export default function QRPassCard({ booking }) {
  if (!booking) return null;

  const matrix = generateQRMatrix(`${booking.bookingCode}|${booking.queueToken}`);
  const currentIdx = QUEUE_STEPS.indexOf(booking.queueStatus);
  const isCancelled = booking.status === 'Cancelled';

  return (
    <div className="printable-pass space-y-5">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#7C1D24] via-[#9A2B18] to-[#C2410C] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-200">
              DarshanEase Official Digital E-Pass
            </p>
            <h2 className="mt-1 text-2xl font-bold">{booking.temple?.name || 'Sacred Temple'}</h2>
            <p className="text-sm text-amber-100">
              {booking.temple?.city}, {booking.temple?.state}
            </p>
          </div>
          <div className="rounded-xl bg-white/15 px-4 py-2 text-right backdrop-blur-xs">
            <p className="text-[11px] uppercase tracking-wider text-amber-200">Virtual Queue Token</p>
            <p className="font-mono text-2xl font-extrabold tracking-tight text-white">
              {booking.queueToken}
            </p>
          </div>
        </div>
      </div>

      {/* Live Virtual Queue Stepper */}
      {!isCancelled ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
            Live Virtual Queue Status
          </p>
          <ol className="mt-3 grid grid-cols-4 gap-2">
            {QUEUE_STEPS.map((step, idx) => {
              const reached = idx <= currentIdx;
              return (
                <li key={step} className="flex flex-col items-center text-center">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      reached
                        ? 'bg-emerald-700 text-white'
                        : 'border border-stone-300 bg-white text-stone-500'
                    }`}
                  >
                    {reached ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : idx + 1}
                  </span>
                  <span
                    className={`mt-1.5 text-xs font-semibold ${
                      reached ? 'text-stone-900' : 'text-stone-500'
                    }`}
                  >
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm font-semibold text-rose-900">
          This Darshan Pass has been cancelled. Payment status: {booking.paymentStatus}.
        </div>
      )}

      {/* QR Code & Slot Details */}
      <div className="grid gap-5 sm:grid-cols-[180px_1fr] items-center rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex flex-col items-center">
          <div className="rounded-xl border-2 border-stone-900 bg-white p-2.5">
            <svg
              viewBox="0 0 21 21"
              className="h-36 w-36"
              role="img"
              aria-label={`QR verification code for pass ${booking.bookingCode}`}
            >
              <rect width="21" height="21" fill="#ffffff" />
              {matrix.map((row, r) =>
                row.map((cell, c) =>
                  cell ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#1C1917" /> : null
                )
              )}
            </svg>
          </div>
          <p className="mt-2 font-mono text-xs font-bold tracking-wider text-stone-800">
            {booking.bookingCode}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase text-stone-500">Darshan Slot</dt>
            <dd className="font-bold text-stone-900">{booking.slot?.title || 'Standard Darshan'}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-stone-500">Ticket Tier</dt>
            <dd className="font-bold text-amber-800">{booking.ticketType} Darshan</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-stone-500">Date & Window</dt>
            <dd className="font-semibold text-stone-900">
              {booking.bookingDate} · {booking.slot?.startTime} – {booking.slot?.endTime}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-stone-500">Devotees ({booking.devoteeCount})</dt>
            <dd className="font-semibold text-stone-900 flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
              <span className="truncate">{(booking.devoteeNames || []).join(', ') || 'Primary Devotee'}</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-stone-500">Payment Mode</dt>
            <dd className="font-semibold text-stone-900">
              {booking.paymentMethod} ({booking.paymentStatus})
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-stone-500">Special Assistance</dt>
            <dd className="font-semibold text-stone-900">
              {booking.specialAssistance ? 'Wheelchair / Senior Priority' : 'Standard Entry'}
            </dd>
          </div>
        </dl>
      </div>

      {/* Authoritative Fare & 80G Seva Donation Receipt */}
      <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-sm">
        <div className="flex items-center justify-between border-b border-stone-200 pb-2">
          <span className="flex items-center gap-1.5 font-bold text-stone-900">
            <Ticket className="h-4 w-4 text-amber-700" aria-hidden="true" />
            Darshan Fare & Seva Donation Receipt
          </span>
          <span className="flex items-center gap-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Verified Receipt
          </span>
        </div>

        <div className="mt-3 space-y-1.5">
          <div className="flex justify-between text-stone-700">
            <span>
              Tickets ({booking.devoteeCount} × {formatINRStrict(booking.unitPrice)})
            </span>
            <span className="font-semibold">{formatINRStrict(booking.ticketSubtotal)}</span>
          </div>
          {booking.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-800">
              <span>Loyalty Points Discount</span>
              <span className="font-semibold">−{formatINRStrict(booking.discountAmount)}</span>
            </div>
          )}
          {booking.donationAmount > 0 && (
            <div className="flex justify-between text-amber-900">
              <span className="flex items-center gap-1">
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                Seva Donation ({booking.donationCause}) — 80G Exempt
              </span>
              <span className="font-semibold">{formatINRStrict(booking.donationAmount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-stone-300 pt-2 text-base font-extrabold text-stone-900">
            <span>Total Paid</span>
            <span>{formatINRStrict(booking.totalAmount)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <p className="text-xs text-stone-600">
          Present this QR E-Pass and a valid photo ID at the temple verification gate 20 minutes before your slot.
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#7C1D24] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5E141A]"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print E-Pass & Receipt
        </button>
      </div>
    </div>
  );
}
