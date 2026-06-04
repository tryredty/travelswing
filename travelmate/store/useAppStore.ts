import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  UserProfile,
  Trip,
  Message,
  Notification,
  Tip,
  ToastMessage,
} from "@/types";
import {
  DEFAULT_NOTIFICATIONS,
  COMMUNITY_TIPS,
} from "@/data/mockData";

interface AppState {
  user: UserProfile | null;
  matches: UserProfile[];
  currentTrip: Trip | null;
  messages: Record<number, Message[]>;
  notifications: Notification[];
  communityTips: Tip[];
  toasts: ToastMessage[];
  activeTab: string;
  showSubscriptionModal: boolean;
  boostActive: boolean;
  boostEndTime: number | null;

  // Actions
  setUser: (user: UserProfile) => void;
  updateUser: (partial: Partial<UserProfile>) => void;
  addMatch: (profile: UserProfile) => void;
  removeMatch: (id: number) => void;
  setCurrentTrip: (trip: Trip | null) => void;
  updateTrip: (partial: Partial<Trip>) => void;
  sendMessage: (userId: number, text: string) => void;
  addNotification: (notif: Omit<Notification, "id" | "time" | "read">) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addTip: (tip: Omit<Tip, "id" | "liked" | "likes" | "time">) => void;
  toggleTipLike: (id: string) => void;
  addToast: (toast: Omit<ToastMessage, "id">) => void;
  removeToast: (id: string) => void;
  setActiveTab: (tab: string) => void;
  setShowSubscriptionModal: (show: boolean) => void;
  activateBoost: () => void;
  initMessages: (userId: number, msgs: Message[]) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      matches: [],
      currentTrip: null,
      messages: {},
      notifications: DEFAULT_NOTIFICATIONS,
      communityTips: COMMUNITY_TIPS,
      toasts: [],
      activeTab: "home",
      showSubscriptionModal: false,
      boostActive: false,
      boostEndTime: null,

      setUser: (user) => set({ user }),

      updateUser: (partial) =>
        set((s) => ({ user: s.user ? { ...s.user, ...partial } : s.user })),

      addMatch: (profile) =>
        set((s) => {
          if (s.matches.find((m) => m.id === profile.id)) return s;
          return { matches: [...s.matches, profile] };
        }),

      removeMatch: (id) =>
        set((s) => ({ matches: s.matches.filter((m) => m.id !== id) })),

      setCurrentTrip: (trip) => set({ currentTrip: trip }),

      updateTrip: (partial) =>
        set((s) => ({
          currentTrip: s.currentTrip ? { ...s.currentTrip, ...partial } : s.currentTrip,
        })),

      sendMessage: (userId, text) => {
        const msg: Message = {
          id: Date.now().toString(),
          from: "me",
          text,
          time: new Date().toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" }),
          read: true,
        };
        set((s) => ({
          messages: {
            ...s.messages,
            [userId]: [...(s.messages[userId] || []), msg],
          },
        }));
      },

      addNotification: (notif) => {
        const full: Notification = {
          ...notif,
          id: Date.now().toString(),
          time: "Just now",
          read: false,
        };
        set((s) => ({ notifications: [full, ...s.notifications] }));
      },

      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      addTip: (tip) => {
        const full: Tip = {
          ...tip,
          id: Date.now().toString(),
          liked: false,
          likes: 0,
          time: "Just now",
        };
        set((s) => ({ communityTips: [full, ...s.communityTips] }));
      },

      toggleTipLike: (id) =>
        set((s) => ({
          communityTips: s.communityTips.map((t) =>
            t.id === id
              ? { ...t, liked: !t.liked, likes: t.liked ? t.likes - 1 : t.likes + 1 }
              : t
          ),
        })),

      addToast: (toast) => {
        const id = Date.now().toString();
        set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 3000);
      },

      removeToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      setActiveTab: (tab) => set({ activeTab: tab }),

      setShowSubscriptionModal: (show) => set({ showSubscriptionModal: show }),

      activateBoost: () => {
        const endTime = Date.now() + 30 * 60 * 1000; // 30 minutes
        set({ boostActive: true, boostEndTime: endTime });
        setTimeout(() => {
          set({ boostActive: false, boostEndTime: null });
        }, 30 * 60 * 1000);
      },

      initMessages: (userId, msgs) =>
        set((s) => ({
          messages: { ...s.messages, [userId]: msgs },
        })),
    }),
    {
      name: "travelmate-store",
      partialize: (state) => ({
        user: state.user,
        matches: state.matches,
        currentTrip: state.currentTrip,
        messages: state.messages,
        notifications: state.notifications,
        communityTips: state.communityTips,
        boostActive: state.boostActive,
        boostEndTime: state.boostEndTime,
      }),
    }
  )
);
