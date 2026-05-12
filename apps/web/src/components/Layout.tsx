import {BarChart3, Ban, Home, Mail, PlusCircle} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { cn } from '@/lib/utils';

const links = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/projects', label: 'Projects', icon: Ban },
  { to: '/projects/new', label: 'New Project', icon: PlusCircle },
  { to: '/insights', label: 'Insights', icon: BarChart3 },
  { to: '/contact', label: 'Contact', icon: Mail },
];

export const Layout = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <NavLink to="/" className="text-xl font-semibold tracking-tight text-foreground">
              BrightPlan Studio
            </NavLink>
            <p className="text-sm text-muted-foreground">Clean project planning for modern teams</p>
          </div>
          <nav className="hidden items-center gap-2 md:flex">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
};
