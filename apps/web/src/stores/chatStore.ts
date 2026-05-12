import { create } from 'zustand';
import { toast } from 'sonner';
import { apiUrl } from '@/lib/api';
import type { Conversation, Message } from '@/types';

interface ChatState {
  conversations: Conversation[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchConversations: () => Promise<void>;
  createConversation: (
    matchId: string,
    ownerId: string,
    walkerId: string,
    ownerName: string,
    walkerName: string,
    ownerAvatar: string,
    walkerAvatar: string
  ) => Promise<Conversation | undefined>;
  sendMessage: (conversationId: string, senderId: string, senderRole: 'owner' | 'walker', text: string) => Promise<void>;
  getConversationByMatchId: (matchId: string) => Conversation | undefined;
  getConversationsForUser: (userId: string) => Conversation[];
  isBookingUnlocked: (conversationId: string) => boolean;
}

export const useChatStore = create<ChatState>()(
  (set, get) => ({
    conversations: [],
    loading: false,
    error: null,
    loaded: false,

    fetchConversations: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/conversations'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const conversations = await res.json();
        set({ conversations, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load conversations';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    createConversation: async (matchId, ownerId, walkerId, ownerName, walkerName, ownerAvatar, walkerAvatar) => {
      const existing = get().conversations.find(c => c.matchId === matchId);
      if (existing) return existing;

      try {
        const res = await fetch(apiUrl('/api/conversations'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            matchId,
            ownerId,
            walkerId,
            ownerName,
            walkerName,
            ownerAvatar,
            walkerAvatar,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newConv: Conversation = await res.json();
        set(s => ({ conversations: [...s.conversations, newConv] }));
        return newConv;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create conversation';
        set({ error: message });
        toast.error(message);
        return undefined;
      }
    },

    sendMessage: async (conversationId, senderId, senderRole, text) => {
      const previous = get().conversations;
      try {
        const res = await fetch(apiUrl(`/api/conversations/${conversationId}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ senderId, senderRole, text }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updatedConv: Conversation = await res.json();
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === conversationId ? updatedConv : c
          ),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to send message';
        set({ conversations: previous, error: message });
        toast.error(message);
      }
    },

    getConversationByMatchId: (matchId) => {
      return get().conversations.find(c => c.matchId === matchId);
    },

    getConversationsForUser: (userId) => {
      return get().conversations.filter(
        c => c.ownerId === userId || c.walkerId === userId
      );
    },

    isBookingUnlocked: (conversationId) => {
      const conv = get().conversations.find(c => c.id === conversationId);
      return conv?.bookingUnlocked ?? false;
    },
  })
);