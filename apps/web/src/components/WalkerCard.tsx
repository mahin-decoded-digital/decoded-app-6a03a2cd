import { useState } from 'react';
import { MapPin, Star, Shield, Clock, ChevronUp, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { WalkerProfile } from '@/types';

interface WalkerCardProps {
  profile: WalkerProfile;
  walkerName: string;
  style?: React.CSSProperties;
  className?: string;
  overlayMode?: 'like' | 'pass' | null;
  onLike: () => void;
  onPass: () => void;
  isTop: boolean;
}

export function WalkerCard({ profile, walkerName, style, className, overlayMode, onLike, onPass, isTop }: WalkerCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={cn('swipe-card relative rounded-3xl overflow-hidden select-none', className)}
      style={{
        boxShadow: 'var(--paw-card-shadow-hover)',
        background: 'var(--background)',
        ...style,
      }}
    >
      {/* Photo */}
      <div className="relative h-[62%] bg-muted overflow-hidden">
        {profile.photoUrl && (
          <img
            src={profile.photoUrl}
            alt={walkerName}
            className="w-full h-full object-cover"
            crossOrigin="anonymous"
            draggable={false}
          />
        )}

        {/* Like overlay */}
        {overlayMode === 'like' && (
          <div className="like-overlay absolute inset-0 flex items-center justify-center">
            <span className="text-5xl font-black text-background rotate-[-15deg] border-4 border-background rounded-xl px-4 py-1 opacity-90">
              WOOF!
            </span>
          </div>
        )}
        {/* Pass overlay */}
        {overlayMode === 'pass' && (
          <div className="pass-overlay absolute inset-0 flex items-center justify-center">
            <span className="text-5xl font-black text-background rotate-[15deg] border-4 border-background rounded-xl px-4 py-1 opacity-90">
              PASS
            </span>
          </div>
        )}

        {/* Verified badge */}
        {profile.isVerifiedLocal && (
          <div className="absolute top-3 left-3">
            <span
              className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full text-primary-foreground"
              style={{ background: 'var(--paw-orange)' }}
            >
              <Shield className="w-3 h-3" />
              Verified Local
            </span>
          </div>
        )}

        {/* Rating */}
        <div className="absolute top-3 right-3">
          <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-background/90">
            <Star className="w-3 h-3" style={{ color: 'var(--paw-orange)' }} />
            {profile.rating} ({profile.reviewCount})
          </span>
        </div>

        {/* Gradient fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      </div>

      {/* Info panel */}
      <div className="px-5 pb-4 pt-2">
        <div className="flex items-start justify-between mb-1">
          <div>
            <h2 className="text-xl font-bold text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
              {walkerName}
            </h2>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {profile.neighborhood} · {profile.distanceMiles} mi
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {profile.yearsExperience} yrs exp
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-lg font-bold text-foreground">${profile.hourlyRate}</span>
            <span className="text-xs text-muted-foreground">/hr</span>
          </div>
        </div>

        <button
          className="w-full flex items-center gap-1 text-xs text-muted-foreground mb-2"
          onClick={() => setExpanded(e => !e)}
        >
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {expanded ? 'Less' : 'More about me'}
        </button>

        {expanded && (
          <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{profile.bio}</p>
        )}

        <div className="flex flex-wrap gap-1.5 mb-4">
          {profile.tags.map(tag => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        {isTop && (
          <div className="flex gap-3">
            <button
              onClick={onPass}
              className="flex-1 h-11 rounded-2xl border-2 font-bold text-sm transition-all active:scale-95"
              style={{ borderColor: 'var(--paw-red)', color: 'var(--paw-red)' }}
            >
              Pass
            </button>
            <button
              onClick={onLike}
              className="flex-1 h-11 rounded-2xl font-bold text-sm text-primary-foreground transition-all active:scale-95"
              style={{ background: 'var(--paw-orange)' }}
            >
              Woof! 🐾
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
