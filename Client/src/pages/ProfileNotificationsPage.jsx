import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Bell, CheckCheck, Save, Sparkles, UserCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ProfileNotificationsPage() {
  const { user, updateUserProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(true);

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/notifications');
      setNotifications(data.notifications || []);
    } catch {
      setNotifications([]);
    } finally {
      setLoadingNotes(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile({ name, phone, address, ...(password ? { password } : {}) });
      setPassword('');
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/admin/notifications/read-all');
      toast.success('All alerts marked as read');
      fetchNotifications();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Profile Form */}
        <section className="lg:col-span-5 rounded-3xl border border-amber-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <UserCircle2 className="h-8 w-8 text-[#7C1D24]" aria-hidden="true" />
              <div>
                <h1 className="font-display text-2xl font-bold text-stone-900">My Profile</h1>
                <p className="text-xs font-semibold uppercase text-amber-800">
                  Role: {user?.role} · Status: {user?.status}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-amber-100 px-3 py-1.5 text-center">
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-amber-900">
                <Sparkles className="h-3 w-3" aria-hidden="true" /> Loyalty
              </span>
              <span className="text-base font-extrabold text-[#7C1D24]">
                {user?.loyaltyPoints || 0} pts
              </span>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label htmlFor="prof-email" className="block text-xs font-bold text-stone-700">
                Email (Verified)
              </label>
              <input
                id="prof-email"
                type="email"
                disabled
                value={user?.email || ''}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-200 bg-stone-100 px-3 text-sm text-stone-600"
              />
            </div>

            <div>
              <label htmlFor="prof-name" className="block text-xs font-bold text-stone-700">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-phone" className="block text-xs font-bold text-stone-700">
                Phone Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-address" className="block text-xs font-bold text-stone-700">
                Address
              </label>
              <input
                id="prof-address"
                type="text"
                autoComplete="street-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-pass" className="block text-xs font-bold text-stone-700">
                New Password (optional)
              </label>
              <input
                id="prof-pass"
                type="password"
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to keep current password"
                className="mt-1 w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#7C1D24] px-5 text-sm font-bold text-white hover:bg-[#5E141A]"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        </section>

        {/* Live Notifications & Crowd Alerts Feed */}
        <section className="lg:col-span-7 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bell className="h-6 w-6 text-[#C2410C]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-2xl font-bold text-stone-900">
                  Live Queue & Crowd Notifications
                </h2>
                <p className="text-xs text-stone-600">
                  Real-time boarding alerts, temple advisories, and booking confirmations.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-stone-300 px-3.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              Mark All Read
            </button>
          </div>

          {loadingNotes ? (
            <div className="h-40 animate-pulse rounded-2xl bg-stone-100" />
          ) : notifications.length === 0 ? (
            <p className="rounded-2xl bg-stone-50 p-6 text-center text-sm text-stone-600">
              No notifications yet.
            </p>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <article
                  key={n._id}
                  className={`rounded-2xl border p-4 transition ${
                    n.isRead
                      ? 'border-stone-200 bg-white'
                      : 'border-amber-300 bg-amber-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-stone-900 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                      {n.type}
                    </span>
                    <span className="text-xs text-stone-500">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="mt-2 font-bold text-stone-900">{n.title}</h3>
                  <p className="mt-0.5 text-sm text-stone-700">{n.message}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
