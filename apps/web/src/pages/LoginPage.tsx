import { useState, FormEvent } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import {Train, Eye, EyeOff} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const login = useAuthStore(s => s.login);
  const currentUser = useAuthStore(s => s.currentUser);
  const navigate = useNavigate();

  if (currentUser) {
    return <Navigate to={currentUser.role === 'walker' ? '/walker/dashboard' : '/discover'} replace />;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) { toast.error('Email is required'); return; }
    if (!password) { toast.error('Password is required'); return; }
    setLoading(true);
    setTimeout(() => {
      const result = login(email.trim(), password);
      setLoading(false);
      if (!result.ok) {
        toast.error(result.error ?? 'Login failed');
      } else {
        const user = useAuthStore.getState().currentUser;
        navigate(user?.role === 'walker' ? '/walker/dashboard' : '/discover', { replace: true });
      }
    }, 400);
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--paw-canvas)' }}>
      {/* Left panel — brand */}
      <div
        className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative overflow-hidden"
        style={{ background: 'var(--paw-orange)' }}
      >
        <div className="flex items-center gap-3">
          <Train className="w-8 h-8 text-primary-foreground" />
          <span className="text-2xl font-black text-primary-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
            Pawsible Match
          </span>
        </div>
        <div>
          <p className="text-5xl font-black text-primary-foreground leading-tight mb-4" style={{ fontFamily: 'var(--paw-font-display)' }}>
            Your pup deserves the perfect match. 🐾
          </p>
          <p className="text-primary-foreground/80 text-lg">
            Swipe, match, and connect with trusted dog walkers in your neighborhood.
          </p>
        </div>
        <div className="flex items-center gap-2 text-primary-foreground/70 text-sm">
          <ShieldIcon className="w-4 h-4" />
          Secure · Verified · Local
        </div>
        <div className="absolute -bottom-8 -right-8 opacity-10">
          <Train className="w-64 h-64 text-primary-foreground" />
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 justify-center mb-8 lg:hidden">
            <Train className="w-8 h-8" style={{ color: 'var(--paw-orange)' }} />
            <span className="text-2xl font-black" style={{ fontFamily: 'var(--paw-font-display)', color: 'var(--paw-orange)' }}>
              Pawsible Match
            </span>
          </div>

          <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--paw-font-display)' }}>
            Welcome back
          </h1>
          <p className="text-muted-foreground text-sm mb-6">Sign in to your account</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPassword(v => !v)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full rounded-xl h-11 font-bold" disabled={loading}>
              {loading ? 'Signing in\u2026' : 'Sign in'}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            New to Pawsible?{' '}
            <Link to="/signup" className="font-semibold hover:underline" style={{ color: 'var(--paw-orange)' }}>
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
