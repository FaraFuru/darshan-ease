import { CheckCircle2, Clock, Flame, AlertTriangle } from 'lucide-react';

const LEVEL_STYLES = {
  Low: {
    bg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    icon: CheckCircle2,
    label: 'Low Crowd',
  },
  Moderate: {
    bg: 'bg-amber-100 text-amber-900 border-amber-300',
    icon: Clock,
    label: 'Moderate Crowd',
  },
  High: {
    bg: 'bg-orange-100 text-orange-950 border-orange-300',
    icon: AlertTriangle,
    label: 'High Crowd',
  },
  Peak: {
    bg: 'bg-rose-100 text-rose-950 border-rose-300',
    icon: Flame,
    label: 'Peak Surge',
  },
};

export default function CrowdBadge({ level = 'Moderate', waitMinutes }) {
  const cfg = LEVEL_STYLES[level] || LEVEL_STYLES.Moderate;
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${cfg.bg}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
      {waitMinutes ? <span className="opacity-85">· ~{waitMinutes}m wait</span> : null}
    </span>
  );
}
