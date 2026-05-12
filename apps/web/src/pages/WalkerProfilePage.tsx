import { useState, FormEvent, useMemo, useEffect } from 'react'
import { MapPin, Star, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Avatar } from '@/components/ui/avatar';
import { useAuthStore } from '@/stores/authStore';
import { useWalkerStore } from '@/stores/walkerStore';
import { toast } from 'sonner';

export default function WalkerProfilePage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchWalkerProfiles = useWalkerStore((s) => s.fetchWalkerProfiles);
  useEffect(() => {
    fetchWalkerProfiles();
  }, [fetchWalkerProfiles]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore(s => s.currentUser);
  const updateUser = useAuthStore(s => s.updateUser);
  const profiles = useWalkerStore(s => s.profiles);
  const reviews = useWalkerStore(s => s.reviews);
  const upsertProfile = useWalkerStore(s => s.upsertProfile);

  const myProfile = useMemo(() => {
    if (!currentUser) return null;
    return profiles.find(p => p.walkerId === currentUser.id);
  }, [profiles, currentUser]);

  const myReviews = useMemo(() => {
    if (!currentUser) return [];
    return reviews.filter(r => r.walkerId === currentUser.id);
  }, [reviews, currentUser]);

  const [tab, setTab] = useState('profile');
  const [bio, setBio] = useState(myProfile?.bio ?? '');
  const [hourlyRate, setHourlyRate] = useState(String(myProfile?.hourlyRate ?? 20));
  const [yearsExp, setYearsExp] = useState(String(myProfile?.yearsExperience ?? 1));
  const [neighborhood, setNeighborhood] = useState(myProfile?.neighborhood ?? currentUser?.location ?? '');
  const [photoUrl, setPhotoUrl] = useState(myProfile?.photoUrl ?? '');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(myProfile?.tags ?? []);
  const [availInput, setAvailInput] = useState('');
  const [availability, setAvailability] = useState<string[]>(myProfile?.availability ?? []);
  const [loading, setLoading] = useState(false);
  const [nameInput, setNameInput] = useState(currentUser?.name ?? '');

  if (!currentUser) return null;

  function addTag() {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) setTags(prev => [...prev, t]);
    setTagInput('');
  }

  function removeTag(t: string) {
    setTags(prev => prev.filter(x => x !== t));
  }

  function addAvail() {
    const a = availInput.trim();
    if (a && !availability.includes(a)) setAvailability(prev => [...prev, a]);
    setAvailInput('');
  }

  function removeAvail(a: string) {
    setAvailability(prev => prev.filter(x => x !== a));
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!bio.trim()) { toast.error('Bio is required'); return; }
    if (isNaN(Number(hourlyRate)) || Number(hourlyRate) <= 0) { toast.error('Valid rate required'); return; }
    setLoading(true);
    setTimeout(() => {
      updateUser({ name: nameInput.trim() });
      upsertProfile({
        walkerId: currentUser.id,
        bio: bio.trim(),
        photoUrl: photoUrl.trim(),
        hourlyRate: Number(hourlyRate),
        yearsExperience: Number(yearsExp) || 1,
        distanceMiles: myProfile?.distanceMiles ?? 0,
        neighborhood: neighborhood.trim(),
        rating: myProfile?.rating ?? 0,
        reviewCount: myProfile?.reviewCount ?? 0,
        tags,
        isVerifiedLocal: myProfile?.isVerifiedLocal ?? false,
        availability,
      });
      setLoading(false);
      toast.success('Profile saved!');
    }, 400);
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6 p-4 bg-background rounded-2xl border border-border" style={{ boxShadow: 'var(--paw-card-shadow)' }}>
          <Avatar src={myProfile?.photoUrl} fallback={currentUser.name} size="xl" />
          <div>
            <h1 className="text-xl font-bold text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
              {currentUser.name}
            </h1>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="w-3.5 h-3.5" />
              {myProfile?.neighborhood || currentUser.location || 'No location set'}
            </div>
            {myProfile && myProfile.reviewCount > 0 && (
              <div className="flex items-center gap-1 text-sm">
                <Star className="w-3.5 h-3.5" style={{ color: 'var(--paw-orange)' }} />
                <span className="font-semibold text-foreground">{myProfile.rating}</span>
                <span className="text-muted-foreground">({myProfile.reviewCount} reviews)</span>
              </div>
            )}
          </div>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({myReviews.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="bg-background rounded-2xl border border-border p-5 space-y-4">
                <h2 className="font-semibold text-foreground">Basic Info</h2>
                <div className="space-y-1.5">
                  <Label>Display name</Label>
                  <Input value={nameInput} onChange={e => setNameInput(e.target.value)} placeholder="Your name" />
                </div>
                <div className="space-y-1.5">
                  <Label>Neighborhood</Label>
                  <Input value={neighborhood} onChange={e => setNeighborhood(e.target.value)} placeholder="e.g. Riverside" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Hourly rate ($)</Label>
                    <Input type="number" min="5" max="200" value={hourlyRate} onChange={e => setHourlyRate(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Years experience</Label>
                    <Input type="number" min="0" max="40" value={yearsExp} onChange={e => setYearsExp(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="bg-background rounded-2xl border border-border p-5 space-y-3">
                <h2 className="font-semibold text-foreground">Your Bio</h2>
                <Textarea
                  placeholder="Tell dog owners about yourself — experience, personality, favorite routes, dog breeds you love..."
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="bg-background rounded-2xl border border-border p-5 space-y-3">
                <h2 className="font-semibold text-foreground">Photo URL</h2>
                <Input
                  placeholder="https://... (link to your profile photo)"
                  value={photoUrl}
                  onChange={e => setPhotoUrl(e.target.value)}
                />
                {photoUrl && (
                  <div className="w-20 h-20 rounded-xl overflow-hidden">
                    <img src={photoUrl} alt="preview" className="w-full h-full object-cover" crossOrigin="anonymous" />
                  </div>
                )}
              </div>

              <div className="bg-background rounded-2xl border border-border p-5 space-y-3">
                <h2 className="font-semibold text-foreground">Skills & Specialties</h2>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. Large breeds"
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                  />
                  <Button type="button" variant="outline" onClick={addTag} className="shrink-0">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted text-sm">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)}>
                        <X className="w-3 h-3 text-muted-foreground hover:text-foreground" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-background rounded-2xl border border-border p-5 space-y-3">
                <h2 className="font-semibold text-foreground">Availability</h2>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. Mon–Fri 7–10am"
                    value={availInput}
                    onChange={e => setAvailInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addAvail(); } }}
                  />
                  <Button type="button" variant="outline" onClick={addAvail} className="shrink-0">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-col gap-1.5">
                  {availability.map(a => (
                    <div key={a} className="flex items-center justify-between px-3 py-2 rounded-xl bg-muted text-sm">
                      <span>{a}</span>
                      <button type="button" onClick={() => removeAvail(a)}>
                        <X className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full h-11 rounded-xl font-bold" disabled={loading}>
                {loading ? 'Saving…' : 'Save Profile'}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="reviews">
            {myReviews.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground text-sm">
                <Star className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No reviews yet. Complete your first walks to earn reviews!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myReviews.map(review => (
                  <div key={review.id} className="bg-background rounded-2xl border border-border p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-sm text-foreground">{review.ownerName}</p>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="w-3.5 h-3.5"
                            style={{ color: i < review.rating ? 'var(--paw-orange)' : 'var(--muted-foreground)' }}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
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