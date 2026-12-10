import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, KeyRound, Shield, Sparkles, UserCheck, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  {
    label: 'Devotee Demo (Shiva Kumar)',
    role: 'user',
    email: 'shiva@darshanease.in',
    password: 'Password123!',
    icon: UserCheck,
    desc: 'Browse temples, Smart Crowd Predictor, QR Pass & bookings',
    accent: 'border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100',
  },
  {
    label: 'Organizer Demo (Tirumala Trust)',
    role: 'organizer',
    email: 'tirumala@darshanease.in',
    password: 'Password123!',
    icon: Building2,
    desc: 'Manage temples, slots, QR gate check-in & live alerts',
    accent: 'border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100',
  },
  {
    label: 'Admin Demo (Dr. Arvind Iyer)',
    role: 'admin',
    email: 'admin@darshanease.in',
    password: 'Password123!',
    icon: Shield,
    desc: 'Platform analytics, user governance, festivals & audit logs',
    accent: 'border-rose-300 bg-rose-50 text-rose-950 hover:bg-rose-100',
  },
];

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState('user');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectAfterAuth = (loggedUser) => {
    const from = location.state?.from;
    if (from) return navigate(from, { replace: true });
    if (loggedUser.role === 'admin') return navigate('/admin', { replace: true });
    if (loggedUser.role === 'organizer') return navigate('/organizer', { replace: true });
    return navigate('/my-bookings', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedUser =
        mode === 'login'
          ? await login(email, password)
          : await register({ name, email, password, phone, address, role });
      toast.success(`Welcome, ${loggedUser.name}!`);
      redirectAfterAuth(loggedUser);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demo) => {
    setSubmitting(true);
    try {
      const loggedUser = await login(demo.email, demo.password);
      toast.success(`Signed in as ${loggedUser.name} (${loggedUser.role})`);
      redirectAfterAuth(loggedUser);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Auth Form Card */}
        <section className="lg:col-span-7 rounded-3xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-2 text-[#7C1D24]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-widest">DarshanEase Portal</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-stone-900">
            {mode === 'login' ? 'Sign In to Your Account' : 'Create Devotee or Organizer Account'}
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {mode === 'login'
              ? 'Access your Digital QR E-Passes, live queue status, and temple management tools.'
              : 'Register once to book darshan slots across India’s sacred temples.'}
          </p>

          {/* Mode Tabs */}
          <div className="mt-6 grid grid-cols-2 rounded-xl bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`min-h-[42px] rounded-lg text-sm font-bold transition ${
                mode === 'login' ? 'bg-white text-[#7C1D24] shadow-xs' : 'text-stone-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`min-h-[42px] rounded-lg text-sm font-bold transition ${
                mode === 'register' ? 'bg-white text-[#7C1D24] shadow-xs' : 'text-stone-600'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-bold text-stone-700">
                    Full Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Shiva Kumar"
                    className="mt-1 w-full min-h-[48px] rounded-xl border border-stone-300 px-3.5 text-base"
                  />
                </div>

                <fieldset>
                  <legend className="text-xs font-bold text-stone-700">Account Type</legend>
                  <div className="mt-1.5 grid grid-cols-2 gap-3">
                    <label
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm font-semibold ${
                        role === 'user' ? 'border-[#7C1D24] bg-amber-50' : 'border-stone-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value="user"
                        checked={role === 'user'}
                        onChange={() => setRole('user')}
                        className="accent-[#7C1D24]"
                      />
                      Devotee (Pilgrim)
                    </label>
                    <label
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm font-semibold ${
                        role === 'organizer' ? 'border-[#7C1D24] bg-amber-50' : 'border-stone-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value="organizer"
                        checked={role === 'organizer'}
                        onChange={() => setRole('organizer')}
                        className="accent-[#7C1D24]"
                      />
                      Temple Organizer
                    </label>
                  </div>
                </fieldset>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-bold text-stone-700">
                Email Address <span aria-hidden="true">*</span>
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full min-h-[48px] rounded-xl border border-stone-300 px-3.5 text-base"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-bold text-stone-700">
                Password <span aria-hidden="true">*</span>
              </label>
              <div className="relative mt-1">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full min-h-[48px] rounded-xl border border-stone-300 pl-3.5 pr-12 text-base"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="auth-phone" className="block text-xs font-bold text-stone-700">
                    Phone Number
                  </label>
                  <input
                    id="auth-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-1 w-full min-h-[48px] rounded-xl border border-stone-300 px-3.5 text-base"
                  />
                </div>
                <div>
                  <label htmlFor="auth-address" className="block text-xs font-bold text-stone-700">
                    City / Address
                  </label>
                  <input
                    id="auth-address"
                    name="address"
                    type="text"
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Hyderabad, Telangana"
                    className="mt-1 w-full min-h-[48px] rounded-xl border border-stone-300 px-3.5 text-base"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C1D24] to-[#C2410C] px-6 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </section>

        {/* 1-Click Demo Login Panel */}
        <aside className="lg:col-span-5 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
              Instant Role Explorer
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-stone-900">
              1-Click Demo Login
            </h2>
            <p className="mt-1 text-xs text-stone-600">
              Test all three RBAC roles immediately without typing credentials. Password for all seeded
              accounts is <code className="rounded bg-stone-100 px-1 py-0.5 font-mono">Password123!</code>.
            </p>
          </div>

          <div className="space-y-3">
            {DEMO_ACCOUNTS.map((demo) => {
              const Icon = demo.icon;
              return (
                <button
                  key={demo.email}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin(demo)}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition ${demo.accent}`}
                >
                  <span className="mt-0.5 rounded-xl bg-white/80 p-2 shadow-xs">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{demo.label}</p>
                    <p className="font-mono text-xs opacity-80">{demo.email}</p>
                    <p className="mt-1 text-xs opacity-90">{demo.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
