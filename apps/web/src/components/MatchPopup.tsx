import { useNavigate } from 'react-router-dom';
import {Train} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';

interface MatchPopupProps {
  walkerName: string;
  walkerPhoto: string;
  ownerName: string;
  matchId: string;
  conversationId: string;
  onClose: () => void;
}

export function MatchPopup({ walkerName, walkerPhoto, ownerName, conversationId, onClose }: MatchPopupProps) {
  const navigate = useNavigate();

  function handleMessage() {
    onClose();
    navigate(`/messages/${conversationId}`);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 backdrop-blur-sm">
      <div
        className="match-pop bg-background rounded-3xl p-8 max-w-sm w-full mx-4 text-center shadow-2xl"
      >
        <div className="flex justify-center mb-2">
          <Train className="w-10 h-10" style={{ color: 'var(--paw-orange)' }} />
        </div>
        <h2 className="text-2xl font-black mb-1" style={{ fontFamily: 'var(--paw-font-display)', color: 'var(--paw-orange)' }}>
          It's a Match!
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          You and <strong>{walkerName}</strong> are interested in each other!
          Say hello to get your booking unlocked. 🐾
        </p>

        <div className="flex items-center justify-center gap-6 mb-8">
          <div className="text-center">
            <Avatar
              fallback={ownerName}
              size="xl"
              className="mx-auto mb-1 border-4"
              style={{ borderColor: 'var(--paw-orange)' } as React.CSSProperties}
            />
            <p className="text-xs font-medium text-muted-foreground">{ownerName}</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Train className="w-6 h-6" style={{ color: 'var(--paw-orange)' }} />
            <Train className="w-4 h-4" style={{ color: 'var(--paw-orange)', opacity: 0.5 }} />
          </div>
          <div className="text-center">
            <Avatar
              src={walkerPhoto}
              fallback={walkerName}
              size="xl"
              className="mx-auto mb-1 border-4"
              style={{ borderColor: 'var(--paw-orange)' } as React.CSSProperties}
            />
            <p className="text-xs font-medium text-muted-foreground">{walkerName}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Button onClick={handleMessage} className="w-full rounded-2xl h-11 font-bold">
            Send a Message
          </Button>
          <Button variant="ghost" onClick={onClose} className="w-full rounded-2xl">
            Keep Swiping
          </Button>
        </div>
      </div>
    </div>
  );
}
