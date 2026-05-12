import { useNavigate } from 'react-router-dom';
import {Train} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const currentUser = useAuthStore(s => s.currentUser);

  function handleHome() {
    if (!currentUser) {
      navigate('/login');
    } else if (currentUser.role === 'walker') {
      navigate('/walker/dashboard');
    } else {
      navigate('/discover');
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4" style={{ background: 'var(--paw-canvas)' }}>
      <div
        className="w-24 h-24 rounded-full flex items-center justify-center mb-6"
        style={{ background: 'var(--paw-orange-light)' }}
      >
        <Train className="w-12 h-12" style={{ color: 'var(--paw-orange)' }} />
      </div>
      <h1 className="text-6xl font-black text-foreground mb-2" style={{ fontFamily: 'var(--paw-font-display)' }}>
        404
      </h1>
      <h2 className="text-xl font-bold text-foreground mb-3" style={{ fontFamily: 'var(--paw-font-display)' }}>
        This trail leads nowhere
      </h2>
      <p className="text-muted-foreground text-sm mb-8 max-w-xs">
        The page you're sniffing around for doesn't exist. Let's get you back on the right leash.
      </p>
      <Button onClick={handleHome} className="rounded-xl px-8">
        Take me home
      </Button>
    </div>
  );
}
