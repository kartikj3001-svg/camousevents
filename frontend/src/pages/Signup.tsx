import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signup } = useAuth();
  const navigate = useNavigate();

  const pwStrength =
    password.length === 0 ? 0 :
    password.length < 6   ? 1 :
    password.length < 10  ? 2 : 3;

  const strengthLabel = ['', 'Weak', 'Fair', 'Strong'];
  const strengthColor = ['', 'bg-red-400', 'bg-yellow-400', 'bg-lime/80'];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    const result = await signup(name, email, password);
    setLoading(false);
    if (result.success) navigate('/dashboard');
    else setError(result.error ?? 'Signup failed.');
  };

  return (
    <main className="min-h-screen-safe bg-ivory flex flex-col lg:flex-row overflow-x-hidden">

      {/* Left panel */}
      <div className="hidden lg:flex flex-col w-[45%] xl:w-2/5 bg-vermilion relative overflow-hidden p-12 xl:p-16">
        {/* Geometric accent */}
        <div className="absolute -right-16 -top-16 w-72 h-72 bg-white/8 rounded-full" />
        <div className="absolute -left-10 bottom-16 w-64 h-64 bg-black/6 rounded-full" />

        <Link to="/" className="relative flex items-center gap-2.5 mb-16">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="7" fill="rgba(255,255,255,0.2)"/>
            <rect x="7" y="5" width="14" height="2" rx="1" fill="#F7F5EF"/>
            <rect x="7" y="10.5" width="14" height="1.5" rx="0.75" fill="#F7F5EF" opacity="0.7"/>
          </svg>
          <span className="font-heading font-bold text-ivory text-[1.05rem]">CampusEvents</span>
        </Link>

        <div className="relative flex-1 flex flex-col justify-center max-w-xs">
          <h2 className="font-heading font-bold text-3xl xl:text-4xl text-ivory leading-tight mb-5">
            Your campus life starts here.
          </h2>
          <ul className="space-y-3.5">
            {[
              'Register for events in one tap',
              'QR ticket on your phone',
              'Save favourites and get reminders',
              'Free for all students',
            ].map((p) => (
              <li key={p} className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-ivory/60 mt-1.5 flex-shrink-0" />
                <span className="text-ivory/80 font-body text-sm">{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-14 sm:py-20">
        {/* Mobile logo */}
        <Link to="/" className="lg:hidden flex items-center gap-2.5 mb-10">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="7" fill="#FF5533"/>
            <rect x="7" y="5" width="14" height="2" rx="1" fill="#F7F5EF"/>
          </svg>
          <span className="font-heading font-bold text-charcoal text-[1.05rem]">
            Campus<span className="text-vermilion">Events</span>
          </span>
        </Link>

        <div className="w-full max-w-sm">
          <h1 className="font-heading font-bold text-2xl text-charcoal mb-1">Create account</h1>
          <p className="font-body text-sm text-muted-grey mb-7">
            Already registered?{' '}
            <Link to="/login" className="text-charcoal font-medium hover:text-vermilion transition-colors">
              Sign in
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Arjun Sharma"
              required
              autoComplete="name"
            />
            <Input
              label="University email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              required
              autoComplete="email"
            />

            <div className="space-y-1.5">
              <div className="relative">
                <Input
                  label="Password"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                  autoComplete="new-password"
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

              {password.length > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex gap-1 flex-1">
                    {[1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className={clsx(
                          'h-[3px] flex-1 rounded-full transition-colors duration-300',
                          pwStrength >= n ? strengthColor[pwStrength] : 'bg-border'
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-2xs font-mono text-muted-grey w-10">{strengthLabel[pwStrength]}</span>
                </div>
              )}
            </div>

            {error && (
              <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2.5 font-body">{error}</p>
            )}

            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              Create account
            </Button>
          </form>

          <p className="text-xs font-body text-muted-grey/60 mt-6 text-center leading-relaxed">
            By creating an account you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </main>
  );
}

function clsx(...args: (string | boolean | undefined)[]) {
  return args.filter(Boolean).join(' ');
}
