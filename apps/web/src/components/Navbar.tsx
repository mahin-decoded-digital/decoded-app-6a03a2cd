import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import {Bell, LogOut, Train, User} from 'lucide-react';
import { cn } from '@/lib/utils';

export function Navbar() {
  const currentUser = useAuthStore(s => s.currentUser);
  const logout = useAuthStore(s => s.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const getUnreadCount = useNotificationStore(s => s.getUnreadCount);

  if (!currentUser) return null;

  const unreadCount = getUnreadCount(currentUser.id);
  const isOwner = currentUser.role === 'owner';

  const ownerLinks = [
    { to: '/discover', label: 'Discover' },
    { to: '/matches', label: 'Matches' },
    { to: '/messages', label: 'Messages' },
    { to: '/bookings', label: 'Bookings' },
  ];

  const walkerLinks = [
    { to: '/walker/dashboard', label: 'Dashboard' },
    { to: '/walker/bookings', label: 'My Walks' },
    { to: '/walker/schedule', label: 'Schedule' },
    { to: '/messages', label: 'Messages' },
  ];

  const links = isOwner ? ownerLinks : walkerLinks;

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="sticky top-0 z-40 bg-background border-b border-border">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <Link
          to={isOwner ? '/discover' : '/walker/dashboard'}
          className="flex items-center gap-2 font-bold text-lg shrink-0"
          style={{ fontFamily: 'var(--paw-font-display)', color: 'var(--paw-orange)' }}
        >
          <Train className="w-6 h-6" />
          <span className="hidden sm:inline">Pawsible Match</span>
        </Link>

        <div className="flex items-center gap-1 overflow-x-auto">
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
                location.pathname.startsWith(link.to)
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/notifications"
            className="relative p-2 rounded-full hover:bg-muted transition-colors"
          >
            <Bell className="w-5 h-5 text-muted-foreground" />
            {unreadCount > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-xs flex items-center justify-center font-bold text-primary-foreground"
                style={{ background: 'var(--paw-orange)' }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
          <Link
            to={isOwner ? '/profile' : '/walker/profile'}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            {currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-7 h-7 rounded-full object-cover"
                crossOrigin="anonymous"
              />
            ) : (
              <User className="w-5 h-5 text-muted-foreground" />
            )}
          </Link>
          <button
            onClick={handleLogout}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <LogOut className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>
    </nav>
  );
}
