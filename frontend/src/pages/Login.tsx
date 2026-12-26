import { useState, FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from ?? '/';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) navigate(from, { replace: true });
    else setError(result.error ?? 'Login failed.');
  };

  const demos = [
    { label: 'Student', email: 'arjun.sharma@university.edu' },
    { label: 'Admin',   email: 'priya.nair@university.edu'  },
  ];

  return (
    <main className="min-h-screen-safe bg-ivory flex flex-col lg:flex-row overflow-x-hidden">

      {/* Left panel */}
      <div className="hidden lg:flex flex-col w-[45%] xl:w-2/5 bg-charcoal relative overflow-hidden p-12 xl:p-16">
        {/* Accent line */}
        <div className="absolute top-0 left-0 bottom-0 w-[3px] bg-vermilion" />

        <Link to="/" className="flex items-center gap-2.5 mb-16">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="7" fill="#FF5533"/>
            <rect x="7" y="5" width="14" height="2" rx="1" fill="#F7F5EF"/>
            <rect x="7" y="10.5" width="14" height="1.5" rx="0.75" fill="#F7F5EF" opacity="0.7"/>
            <rect x="7" y="14" width="9" height="1.5" rx="0.75" fill="#F7F5EF" opacity="0.5"/>
          </svg>
          <span className="font-heading font-bold text-ivory text-[1.05rem]">CampusEvents</span>
        </Link>

        <div className="flex-1 flex flex-col justify-center max-w-xs">
          <h2 className="font-heading font-bold text-3xl xl:text-4xl text-ivory leading-tight mb-4">
            Welcome back.
          </h2>
          <p className="text-ivory/50 font-body text-sm leading-relaxed mb-10">
            Sign in to view your registrations, QR tickets and saved events.
          </p>

          {/* Demo credentials */}
          <div className="bg-ivory/5 border border-ivory/10 rounded-xl p-5 space-y-4">
            <p className="text-2xs font-mono text-ivory/30 uppercase tracking-widest">Demo logins</p>
            {demos.map((d) => (
              <div key={d.label}>
                <p className="text-xs font-mono text-lime/80 mb-0.5">{d.label}</p>
                <button
                  type="button"
                  onClick={() => setEmail(d.email)}
                  className="text-xs font-mono text-ivory/60 hover:text-ivory transition-colors text-left"
                >
                  {d.email}
                </button>
                <p className="text-2xs font-mono text-ivory/25 mt-0.5">any password</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-14 sm:py-20">
        {/* Mobile logo */}
        <Link to="/" className="lg:hidden flex items-center gap-2.5 mb-10">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="7" fill="#202124"/>
            <rect x="7" y="5" width="14" height="2" rx="1" fill="#FF5533"/>
          </svg>
          <span className="font-heading font-bold text-charcoal text-[1.05rem]">
            Campus<span className="text-vermilion">Events</span>
          </span>
        </Link>

        <div className="w-full max-w-sm">
          <h1 className="font-heading font-bold text-2xl text-charcoal mb-1">Sign in</h1>
          <p className="font-body text-sm text-muted-grey mb-7">
            New here?{' '}
            <Link to="/signup" className="text-charcoal font-medium hover:text-vermilion transition-colors">
              Create an account
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              required
              autoComplete="email"
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-[34px] text-muted-grey hover:text-charcoal transition-colors p-0.5"
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            {error && (
              <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2.5 font-body">{error}</p>
            )}

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              Sign in
            </Button>
          </form>

          {/* Mobile demo hint */}
          <div className="lg:hidden mt-8 bg-surface border border-border rounded-xl p-4 space-y-3">
            <p className="text-2xs font-mono text-muted-grey uppercase tracking-wider">Demo logins</p>
            {demos.map((d) => (
              <button
                key={d.label}
                type="button"
                onClick={() => setEmail(d.email)}
                className="block text-xs font-mono text-charcoal/60 hover:text-charcoal transition-colors text-left"
              >
                <span className="text-vermilion">{d.label}:</span> {d.email}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
