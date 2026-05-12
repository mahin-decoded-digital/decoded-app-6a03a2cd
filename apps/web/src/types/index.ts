export type UserRole = 'owner' | 'walker';

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  avatar: string;
  location: string;
  createdAt: Date;
}

export interface DogProfile {
  id: string;
  ownerId: string;
  name: string;
  breed: string;
  age: number;
  weight: string;
  behavioralNotes: string;
  photoUrl: string;
  createdAt: Date;
}

export interface WalkerProfile {
  id: string;
  walkerId: string;
  bio: string;
  photoUrl: string;
  hourlyRate: number;
  yearsExperience: number;
  distanceMiles: number;
  neighborhood: string;
  rating: number;
  reviewCount: number;
  tags: string[];
  isVerifiedLocal: boolean;
  availability: string[];
  createdAt: Date;
}

export interface Review {
  id: string;
  walkerId: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export type SwipeDecision = 'like' | 'pass';

export interface SwipeRecord {
  id: string;
  ownerId: string;
  walkerId: string;
  ownerDecision: SwipeDecision;
  walkerDecision: SwipeDecision | null;
  isMatch: boolean;
  createdAt: Date;
}

export type MessageRole = 'owner' | 'walker';

export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  senderRole: MessageRole;
  text: string;
  createdAt: Date;
}

export interface Conversation {
  id: string;
  matchId: string;
  ownerId: string;
  walkerId: string;
  ownerName: string;
  walkerName: string;
  ownerAvatar: string;
  walkerAvatar: string;
  messages: Message[];
  messageCount: number;
  bookingUnlocked: boolean;
  createdAt: Date;
}

export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
export type PaymentStatus = 'held_in_escrow' | 'released' | 'refunded';

export interface CareChecklistItem {
  id: string;
  bookingId: string;
  task: 'fed' | 'watered' | 'walked';
  label: string;
  completed: boolean;
  completedAt: Date | null;
}

export interface Booking {
  id: string;
  ownerId: string;
  walkerId: string;
  ownerName: string;
  walkerName: string;
  dogName: string;
  date: string;
  startTime: string;
  durationHours: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  checklist: CareChecklistItem[];
  notes: string;
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'match' | 'message' | 'booking' | 'checklist' | 'payment';
  title: string;
  body: string;
  read: boolean;
  createdAt: Date;
}

export interface AvailabilitySlot {
  id: string;
  walkerId: string;
  date: string;
  timeSlot: string;
  isBooked: boolean;
  createdAt: Date;
}
