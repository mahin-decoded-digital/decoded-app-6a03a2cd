import { useState, useMemo, FormEvent, useEffect } from 'react'
import {Plus, Trash, Train, Edit} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { useAuthStore } from '@/stores/authStore';
import { useDogStore } from '@/stores/dogStore';
import { toast } from 'sonner';
import type { DogProfile } from '@/types';

const defaultPhoto = 'https://images.pexels.com/photos/12703183/pexels-photo-12703183.jpeg?auto=compress&cs=tinysrgb&h=350';

export default function DogProfilesPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchDogs = useDogStore((s) => s.fetchDogs);
  useEffect(() => {
    fetchDogs();
  }, [fetchDogs]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore(s => s.currentUser);
  const dogs = useDogStore(s => s.dogs);
  const addDog = useDogStore(s => s.addDog);
  const updateDog = useDogStore(s => s.updateDog);
  const removeDog = useDogStore(s => s.removeDog);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<DogProfile | null>(null);
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const myDogs = useMemo(() => {
    if (!currentUser) return [];
    return dogs.filter(d => d.ownerId === currentUser.id);
  }, [dogs, currentUser]);

  function openCreate() {
    setEditing(null);
    setName(''); setBreed(''); setAge(''); setWeight(''); setNotes('');
    setOpen(true);
  }

  function openEdit(dog: DogProfile) {
    setEditing(dog);
    setName(dog.name); setBreed(dog.breed); setAge(String(dog.age));
    setWeight(dog.weight); setNotes(dog.behavioralNotes);
    setOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) { toast.error('Name is required'); return; }
    if (!breed.trim()) { toast.error('Breed is required'); return; }
    if (!age || isNaN(Number(age))) { toast.error('Valid age is required'); return; }
    setLoading(true);
    setTimeout(() => {
      if (editing) {
        updateDog(editing.id, {
          name: name.trim(),
          breed: breed.trim(),
          age: Number(age),
          weight: weight.trim(),
          behavioralNotes: notes.trim(),
        });
        toast.success(`${name} updated`);
      } else {
        addDog({
          ownerId: currentUser!.id,
          name: name.trim(),
          breed: breed.trim(),
          age: Number(age),
          weight: weight.trim(),
          behavioralNotes: notes.trim(),
          photoUrl: defaultPhoto,
        });
        toast.success(`${name} added to your pack!`);
      }
      setLoading(false);
      setOpen(false);
    }, 300);
  }

  function handleDelete(dog: DogProfile) {
    removeDog(dog.id);
    toast.success(`${dog.name} removed`);
  }

  if (!currentUser) return null;

  return (
    <div className="min-h-screen" style={{ background: 'var(--paw-canvas)' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--paw-font-display)' }}>
              My Dogs
            </h1>
            <p className="text-sm text-muted-foreground">
              {myDogs.length} pup{myDogs.length !== 1 ? 's' : ''} in your pack
            </p>
          </div>
          <Button onClick={openCreate} size="sm" className="gap-1.5 rounded-xl">
            <Plus className="w-4 h-4" />
            Add Dog
          </Button>
        </div>

        {myDogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--paw-orange-light)' }}>
              <Train className="w-10 h-10" style={{ color: 'var(--paw-orange)' }} />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2" style={{ fontFamily: 'var(--paw-font-display)' }}>
              Add your first dog
            </h2>
            <p className="text-muted-foreground text-sm mb-6 max-w-xs">
              Walkers will see your dog's profile to make sure they're the right fit. Add breed, age, and behavioral notes.
            </p>
            <Button onClick={openCreate} className="rounded-xl gap-2">
              <Plus className="w-4 h-4" />
              Add a Dog
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {myDogs.map(dog => (
              <div
                key={dog.id}
                className="bg-background rounded-2xl border border-border overflow-hidden"
                style={{ boxShadow: 'var(--paw-card-shadow)' }}
              >
                <div className="h-40 bg-muted overflow-hidden">
                  <img
                    src={dog.photoUrl || defaultPhoto}
                    alt={dog.name}
                    className="w-full h-full object-cover"
                    crossOrigin="anonymous"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-bold text-foreground">{dog.name}</h3>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(dog)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                        <Edit className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button onClick={() => handleDelete(dog)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                        <Trash className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{dog.breed} · {dog.age} yr{dog.age !== 1 ? 's' : ''}{dog.weight ? ` · ${dog.weight}` : ''}</p>
                  {dog.behavioralNotes && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{dog.behavioralNotes}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${editing.name}` : 'Add a Dog'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Dog's name</Label>
                <Input placeholder="Buddy" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Breed</Label>
                <Input placeholder="Golden Retriever" value={breed} onChange={e => setBreed(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Age (years)</Label>
                <Input type="number" min="0" max="25" placeholder="3" value={age} onChange={e => setAge(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Weight (optional)</Label>
                <Input placeholder="e.g. 25 lbs" value={weight} onChange={e => setWeight(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Behavioral notes</Label>
              <Textarea
                placeholder="Loves other dogs, scared of loud noises, needs a short leash..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
              />
            </div>
            <DialogFooter className="gap-2 pt-2">
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving…' : editing ? 'Save Changes' : 'Add Dog'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}