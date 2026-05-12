import { useState, FormEvent, useEffect } from 'react'
import {User, Cog, MapPin} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Avatar } from '@/components/ui/avatar';
import { useAuthStore } from '@/stores/authStore';
import { useDogStore } from '@/stores/dogStore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function OwnerProfilePage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchDogs = useDogStore((s) => s.fetchDogs);
  useEffect(() => {
    fetchDogs();
  }, [fetchDogs]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore(s => s.currentUser);
  const updateUser = useAuthStore(s => s.updateUser);
  const dogs = useDogStore(s => s.dogs);
  const navigate = useNavigate();
  const [tab, setTab] = useState('account');

  const [name, setName] = useState(currentUser?.name ?? '');
  const [location, setLocation] = useState(currentUser?.location ?? '');
  const [loading, setLoading] = useState(false);

  if (!currentUser) return null;

  const myDogs = dogs.filter(d => d.ownerId === currentUser.id);

  function handleSaveAccount(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) { toast.error('Name is required'); return; }
    setLoading(true);
    setTimeout(() => {
      updateUser({ name: name.trim(), location: location.trim() });
      setLoading(false);
      toast.success('Profile saved');
    }, 300);
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Profile header */}
        <div className="flex items-center gap-4 mb-6 p-4 bg-background rounded-2xl border border-border" style={{ boxShadow: 'var(--paw-card-shadow)' }}>
          <Avatar fallback={currentUser.name} size="xl" />
          <div>
            <h1 className="text-xl font-bold text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
              {currentUser.name}
            </h1>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="w-3.5 h-3.5" />
              {currentUser.location || 'Location not set'}
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
              <Cog className="w-3.5 h-3.5" />
              {myDogs.length} dog{myDogs.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="account">
              <User className="w-4 h-4 mr-1.5" />
              Account
            </TabsTrigger>
            <TabsTrigger value="dogs">
              🐾 Dogs
            </TabsTrigger>
          </TabsList>

          <TabsContent value="account">
            <div className="bg-background rounded-2xl border border-border p-5" style={{ boxShadow: 'var(--paw-card-shadow)' }}>
              <h2 className="font-semibold text-foreground mb-4">Account Details</h2>
              <form onSubmit={handleSaveAccount} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Full name</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
                </div>
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input value={currentUser.email} disabled className="opacity-60" />
                </div>
                <div className="space-y-1.5">
                  <Label>Location</Label>
                  <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="Neighborhood or city" />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={loading} className="rounded-xl">
                    {loading ? 'Saving…' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </div>
          </TabsContent>

          <TabsContent value="dogs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-foreground">Your Dogs</h2>
              <Button size="sm" variant="outline" onClick={() => navigate('/dogs')} className="rounded-xl">
                Manage Dogs
              </Button>
            </div>
            {myDogs.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground text-sm">
                <p className="mb-3">No dogs added yet.</p>
                <Button size="sm" onClick={() => navigate('/dogs')} className="rounded-xl">
                  Add a Cog
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {myDogs.map(dog => (
                  <div key={dog.id} className="flex items-center gap-3 p-3 bg-background rounded-xl border border-border">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted shrink-0">
                      <img
                        src={dog.photoUrl}
                        alt={dog.name}
                        className="w-full h-full object-cover"
                        crossOrigin="anonymous"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground">{dog.name}</p>
                      <p className="text-xs text-muted-foreground">{dog.breed} · {dog.age} yr{dog.age !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}