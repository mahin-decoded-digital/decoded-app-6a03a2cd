import { useState, FormEvent, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import {Train, Eye, EyeOff} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/stores/authStore';
import { useWalkerStore } from '@/stores/walkerStore';
import { toast } from 'sonner';
import type { UserRole } from '@/types';

export default function SignupPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchWalkerProfiles = useWalkerStore((s) => s.fetchWalkerProfiles);
  useEffect(() => {
    fetchWalkerProfiles();
  }, [fetchWalkerProfiles]);
  // === end auto fetch-on-mount ===

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('owner');
  const [location, setLocation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const register = useAuthStore(s => s.register);
  const upsertProfile = useWalkerStore(s => s.upsertProfile);
  const navigate = useNavigate();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) { toast.error('Name is required'); return; }
    if (!email.trim()) { toast.error('Email is required'); return; }
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (password !== confirmPassword) { toast.error('Passwords do not match'); return; }
    if (!location.trim()) { toast.error('Location is required'); return; }

    setLoading(true);
    setTimeout(() => {
      const result = register(email.trim(), password, name.trim(), role, location.trim());
      setLoading(false);
      if (!result.ok) {
        toast.error(result.error ?? 'Registration failed');
        return;
      }
      const newUser = useAuthStore.getState().currentUser;
      if (role === 'walker' && newUser) {
        upsertProfile({
          walkerId: newUser.id,
          bio: '',
          photoUrl: '',
          hourlyRate: 20,
          yearsExperience: 1,
          distanceMiles: 0,
          neighborhood: location.trim(),
          rating: 0,
          reviewCount: 0,
          tags: [],
          isVerifiedLocal: false,
          availability: [],
        });
        navigate('/walker/profile');
      } else {
        navigate('/discover');
      }
    }, 400);
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--paw-canvas)' }}>
      {/* Left panel */}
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
            Join the pack. 🐾
          </p>
          <p className="text-primary-foreground/80 text-lg">
            Whether you're a loving dog owner or a passionate walker — your perfect match is waiting.
          </p>
        </div>
        <p className="text-primary-foreground/70 text-sm">Already walking? Join as a Walker to set up your pro dashboard.</p>
        <div className="absolute -bottom-8 -right-8 opacity-10">
          <Train className="w-64 h-64 text-primary-foreground" />
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 justify-center mb-8 lg:hidden">
            <Train className="w-8 h-8" style={{ color: 'var(--paw-orange)' }} />
            <span className="text-2xl font-black" style={{ fontFamily: 'var(--paw-font-display)', color: 'var(--paw-orange)' }}>
              Pawsible Match
            </span>
          </div>

          <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--paw-font-display)' }}>
            Create your account
          </h1>
          <p className="text-muted-foreground text-sm mb-5">Join thousands of dog lovers today</p>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-2 mb-5 p-1 bg-muted rounded-xl">
            {(['owner', 'walker'] as UserRole[]).map(r => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`py-2.5 rounded-lg text-sm font-semibold transition-all capitalize ${
                  role === r
                    ? 'bg-background shadow-sm text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {r === 'owner' ? '🐶 Dog Owner' : '🦮 Walker'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" placeholder="Alex Johnson" value={name} onChange={e => setName(e.target.value)} autoComplete="name" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="location">Neighborhood / City</Label>
              <Input id="location" placeholder="e.g. Riverside, Austin TX" value={location} onChange={e => setLocation(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="pr-10"
                  autoComplete="new-password"
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPassword(v => !v)}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="confirm">Confirm password</Label>
              <Input
                id="confirm"
                type="password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <Button type="submit" className="w-full rounded-xl h-11 font-bold mt-1" disabled={loading}>
              {loading ? 'Creating account…' : 'Create account'}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-5">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold hover:underline" style={{ color: 'var(--paw-orange)' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}