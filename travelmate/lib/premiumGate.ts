"use client";
import { useAppStore } from "@/store/useAppStore";

const FEATURE_MAP: Record<string, ("explorer" | "nomad")[]> = {
  serendipity: ["explorer", "nomad"],
  flight_companion: ["explorer", "nomad"],
  wallet: ["explorer", "nomad"],
  boost: ["explorer", "nomad"],
  unlimited_swipes: ["explorer", "nomad"],
  who_is_there: ["nomad"],
  locals_first: ["nomad"],
  unlimited_itineraries: ["nomad"],
};

export function usePremiumGate(feature: string) {
  const { user, setShowSubscriptionModal } = useAppStore();
  const required = FEATURE_MAP[feature];
  if (!required) return { canAccess: true, showModal: () => {} };
  const canAccess = user ? required.includes(user.subscription as "explorer" | "nomad") : false;
  return {
    canAccess,
    showModal: () => setShowSubscriptionModal(true),
  };
}
