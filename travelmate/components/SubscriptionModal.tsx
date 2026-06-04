"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Zap } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

const PLANS = [
  {
    id: "free",
    name: "Free",
    monthlyPrice: 0,
    yearlyPrice: 0,
    color: "var(--text-muted)",
    badge: null,
    features: [
      { label: "10 swipes/day", included: true },
      { label: "3 active matches", included: true },
      { label: "1 AI itinerary/month", included: true },
      { label: "Limited messaging", included: true },
      { label: "Unlimited swipes", included: false },
      { label: "Serendipity Mode", included: false },
      { label: "Flight Companion", included: false },
      { label: "Travel Wallet", included: false },
      { label: "Boost profile", included: false },
      { label: "Who is there?", included: false },
      { label: "Locals First", included: false },
    ],
  },
  {
    id: "explorer",
    name: "Explorer",
    monthlyPrice: 9.99,
    yearlyPrice: 7.99,
    color: "var(--accent-gold)",
    badge: "Popular",
    features: [
      { label: "Unlimited swipes", included: true },
      { label: "20 active matches", included: true },
      { label: "5 AI itineraries/month", included: true },
      { label: "Unlimited messaging", included: true },
      { label: "Serendipity Mode 🎲", included: true },
      { label: "Flight Companion ✈️", included: true },
      { label: "Travel Wallet 💳", included: true },
      { label: "1 Boost/month ⚡", included: true },
      { label: "Who is there?", included: false },
      { label: "Locals First", included: false },
      { label: "Priority badge", included: false },
    ],
  },
  {
    id: "nomad",
    name: "Nomad",
    monthlyPrice: 19.99,
    yearlyPrice: 15.99,
    color: "var(--accent-teal)",
    badge: "Premium",
    features: [
      { label: "Everything in Explorer", included: true },
      { label: "Unlimited matches", included: true },
      { label: "Unlimited AI itineraries", included: true },
      { label: "Who is there? 🌍", included: true },
      { label: "Locals First 🗺️", included: true },
      { label: "3 Boosts/month ⚡", included: true },
      { label: "Priority badge ⭐", included: true },
      { label: "Early access features", included: true },
      { label: "Dedicated support", included: true },
      { label: "Community events access", included: true },
      { label: "Travel Journal export", included: true },
    ],
  },
];

export default function SubscriptionModal() {
  const { showSubscriptionModal, setShowSubscriptionModal, user, updateUser, addToast } = useAppStore();
  const [yearly, setYearly] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);

  if (!showSubscriptionModal) return null;

  const handleUpgrade = async (planId: string) => {
    if (planId === user?.subscription) return;
    setLoading(planId);
    await new Promise((r) => setTimeout(r, 1200));
    updateUser({ subscription: planId as "free" | "explorer" | "nomad" });
    addToast({ type: "success", message: `Upgraded to ${planId.charAt(0).toUpperCase() + planId.slice(1)}! 🎉` });
    setLoading(null);
    setShowSubscriptionModal(false);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.85)",
          zIndex: 8000,
          display: "flex",
          flexDirection: "column",
          backdropFilter: "blur(10px)",
        }}
      >
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }}
          style={{
            background: "var(--bg-secondary)",
            borderRadius: "24px 24px 0 0",
            flex: 1,
            overflowY: "auto",
            marginTop: 60,
            maxWidth: 520,
            width: "100%",
            marginInline: "auto",
          }}
        >
          {/* Header */}
          <div style={{ padding: "20px 20px 0", position: "sticky", top: 0, background: "var(--bg-secondary)", zIndex: 10, borderBottom: "1px solid var(--border)", paddingBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <h2 className="font-display text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
                  Upgrade Your Journey
                </h2>
                <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 2 }}>
                  Unlock the full TravelMate experience
                </p>
              </div>
              <button
                onClick={() => setShowSubscriptionModal(false)}
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--text-secondary)" }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Billing toggle */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <span style={{ fontSize: 13, color: yearly ? "var(--text-muted)" : "var(--text-primary)", fontWeight: yearly ? 400 : 600 }}>Monthly</span>
              <button
                onClick={() => setYearly((y) => !y)}
                style={{
                  width: 48,
                  height: 26,
                  borderRadius: 13,
                  background: yearly ? "var(--accent-gold)" : "var(--bg-card)",
                  border: "1px solid var(--border)",
                  cursor: "pointer",
                  position: "relative",
                  transition: "background 0.2s",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 3,
                    left: yearly ? 25 : 3,
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: "white",
                    transition: "left 0.2s",
                  }}
                />
              </button>
              <span style={{ fontSize: 13, color: yearly ? "var(--text-primary)" : "var(--text-muted)", fontWeight: yearly ? 600 : 400 }}>
                Yearly{" "}
                <span style={{ background: "rgba(78,205,196,0.15)", color: "var(--accent-teal)", padding: "1px 6px", borderRadius: 8, fontSize: 11, fontWeight: 700 }}>-20%</span>
              </span>
            </div>
          </div>

          {/* Plans */}
          <div style={{ padding: "20px 16px 40px", display: "flex", flexDirection: "column", gap: 16 }}>
            {PLANS.map((plan) => {
              const isCurrent = user?.subscription === plan.id;
              const price = yearly ? plan.yearlyPrice : plan.monthlyPrice;
              const isLoading = loading === plan.id;

              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card"
                  style={{
                    padding: 20,
                    border: plan.id === "explorer" ? `2px solid var(--accent-gold)` : "1px solid var(--border)",
                    position: "relative",
                    overflow: "visible",
                  }}
                >
                  {plan.badge && (
                    <div
                      style={{
                        position: "absolute",
                        top: -12,
                        left: "50%",
                        transform: "translateX(-50%)",
                        background: plan.id === "explorer" ? "var(--accent-gold)" : "var(--accent-teal)",
                        color: "#0a0a0f",
                        fontSize: 11,
                        fontWeight: 700,
                        padding: "3px 14px",
                        borderRadius: 20,
                        whiteSpace: "nowrap",
                      }}
                    >
                      ⭐ {plan.badge}
                    </div>
                  )}

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                    <div>
                      <h3 style={{ fontSize: 18, fontWeight: 700, color: plan.color }}>{plan.name}</h3>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginTop: 4 }}>
                        <span className="font-display" style={{ fontSize: 28, fontWeight: 700, color: "var(--text-primary)" }}>
                          {price === 0 ? "Free" : `€${price}`}
                        </span>
                        {price > 0 && (
                          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>/{yearly ? "mo (billed yearly)" : "month"}</span>
                        )}
                      </div>
                    </div>
                    {isCurrent && (
                      <span style={{ background: "rgba(78,205,196,0.1)", color: "var(--accent-teal)", fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 20, border: "1px solid rgba(78,205,196,0.2)" }}>
                        Current
                      </span>
                    )}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
                    {plan.features.map((f, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: "50%",
                            background: f.included ? `${plan.color}20` : "var(--bg-secondary)",
                            border: `1px solid ${f.included ? plan.color + "40" : "var(--border)"}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          {f.included ? (
                            <Check size={11} style={{ color: plan.color }} />
                          ) : (
                            <X size={11} style={{ color: "var(--text-muted)" }} />
                          )}
                        </div>
                        <span style={{ fontSize: 13, color: f.included ? "var(--text-primary)" : "var(--text-muted)", opacity: f.included ? 1 : 0.6 }}>
                          {f.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {!isCurrent && plan.id !== "free" && (
                    <button
                      onClick={() => handleUpgrade(plan.id)}
                      disabled={!!loading}
                      style={{
                        width: "100%",
                        padding: "12px",
                        borderRadius: 12,
                        border: "none",
                        cursor: loading ? "wait" : "pointer",
                        fontWeight: 700,
                        fontSize: 14,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        background: plan.id === "explorer"
                          ? "linear-gradient(135deg, var(--accent-gold), #b8935a)"
                          : "linear-gradient(135deg, var(--accent-teal), #3ab5ad)",
                        color: "#0a0a0f",
                        opacity: loading && !isLoading ? 0.5 : 1,
                        transition: "all 0.2s",
                      }}
                    >
                      {isLoading ? (
                        <>
                          <div style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid rgba(10,10,15,0.3)", borderTopColor: "#0a0a0f", animation: "spin 0.8s linear infinite" }} />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Zap size={16} />
                          Get {plan.name}
                        </>
                      )}
                    </button>
                  )}
                  {isCurrent && (
                    <div style={{ textAlign: "center", fontSize: 12, color: "var(--text-muted)", padding: "8px 0" }}>
                      ✓ Your current plan
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
