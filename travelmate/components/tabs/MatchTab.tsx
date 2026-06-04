"use client";
import { useState, useCallback, useEffect, useMemo } from "react";
import { 
  X, 
  Heart, 
  Star, 
  MapPin, 
  MessageCircle, 
  Plane, 
  Filter, 
  Zap, 
  Search, 
  Users, 
  Send, 
  ChevronLeft, 
  Loader,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { usePremiumGate } from "@/lib/premiumGate";
import { MOCK_PROFILES } from "@/data/mockData";
import NotificationBell from "@/components/NotificationBell";
import type { UserProfile, Message } from "@/types";

const AUTO_REPLIES = [
  "Ça a l'air incroyable ! Tu as prévu de partir quand ?",
  "Carrément ! Ça fait un moment que je veux explorer ce coin. C'est quoi ton style de voyage ?",
  "Trop bien ! Je suis justement en train de faire des recherches sur cette destination.",
  "Ah génial, on a pas mal de points communs. Tu y es déjà allé ?",
  "J'adore l'idée ! Plutôt budget-friendly ou petit plaisir de temps en temps ?",
  "C'est exactement ce que je pensais ! Discutons de nos itinéraires.",
];

const INITIAL_MESSAGES: Record<number, Message[]> = {
  2: [
    { id: "m1", from: "them", text: "Salut ! J'ai vu qu'on s'intéressait tous les deux au Maroc. Tu prévois de faire Marrakech ?", time: "14:32", read: true },
    { id: "m2", from: "me", text: "Salut Sofia ! Oui, mi-juillet pour environ une semaine. Et toi ?", time: "14:35", read: true },
    { id: "m3", from: "them", text: "Pareil pour moi ! On devrait planifier ça ensemble !", time: "14:36", read: false },
  ],
  3: [
    { id: "m4", from: "them", text: "Salut ! Passionné de nature à ce que je vois. L'Islande en août, c'est magique !", time: "10:15", read: true },
  ],
};

export default function MatchTab({ 
  user, 
  onStartTrip, 
  onNavigate 
}: { 
  user: UserProfile; 
  onStartTrip: (t: any) => void; 
  onNavigate?: (tab: string) => void 
}) {
  const { matches, addMatch, messages, sendMessage, initMessages, addToast, addNotification, boostActive } = useAppStore();
  const { canAccess: canBoost, showModal: showBoostModal } = usePremiumGate("boost");
  const { canAccess: canFlightMatch, showModal: showFlightModal } = usePremiumGate("flight_companion");

  const [view, setView] = useState<"swipe" | "matches" | "chat" | "flight">("swipe");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [activeChat, setActiveChat] = useState<UserProfile | null>(null);
  const [newMsg, setNewMsg] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [flightNumber, setFlightNumber] = useState("");
  const [flightLoading, setFlightLoading] = useState(false);
  const [flightCompanions, setFlightCompanions] = useState<UserProfile[]>([]);
  const [swipeDirection, setSwipeDirection] = useState<"left" | "right" | null>(null);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-18, 18]);
  const likeOpacity = useTransform(x, [20, 100], [0, 1]);
  const nopeOpacity = useTransform(x, [-100, -20], [1, 0]);

  const profiles = useMemo(() => MOCK_PROFILES, []);
  const current = profiles[currentIdx];

  // Init messages
  useEffect(() => {
    Object.entries(INITIAL_MESSAGES).forEach(([uid, msgs]) => {
      if (!messages[+uid]) initMessages(+uid, msgs);
    });
  }, []);

  const handleSwipe = useCallback((liked: boolean) => {
    if (!current) return;
    setSwipeDirection(liked ? "right" : "left");
    if (liked) {
      addMatch(current);
      addNotification({ type: "match", title: "Nouveau Match ! 🎉", body: `Vous avez un match avec ${current.name}`, avatar: current.avatar });
      addToast({ type: "success", message: `Match avec ${current.name} ! 🎉` });
    }
    setTimeout(() => {
      setCurrentIdx((i) => i + 1);
      setSwipeDirection(null);
      x.set(0);
    }, 300);
  }, [current, addMatch, addNotification, addToast, x]);

  const handleSuperLike = useCallback(() => {
    if (!current) return;
    addMatch(current);
    addNotification({ type: "match", title: "Super Like envoyé ! ⭐", body: `${current.name} a reçu une notification spéciale !`, avatar: current.avatar });
    addToast({ type: "success", message: `Super Like envoyé à ${current.name} ! ⭐` });
    setCurrentIdx((i) => i + 1);
  }, [current, addMatch, addNotification, addToast]);

  const handleSend = useCallback(() => {
    if (!newMsg.trim() || !activeChat) return;
    sendMessage(activeChat.id, newMsg);
    setNewMsg("");
    setIsTyping(true);
    setTimeout(() => {
      const reply: Message = { 
        id: Date.now().toString(), 
        from: "them", 
        text: AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)], 
        time: new Date().toLocaleTimeString("fr", { hour: "2-digit", minute: "2-digit" }), 
        read: false 
      };
      useAppStore.setState((s) => ({ 
        messages: { 
          ...s.messages, 
          [activeChat.id]: [...(s.messages[activeChat.id] || []), reply] 
        } 
      }));
      setIsTyping(false);
    }, 1500 + Math.random() * 1000);
  }, [newMsg, activeChat, sendMessage]);

  const searchFlight = useCallback(async () => {
    if (!flightNumber.trim()) return;
    if (!canFlightMatch) { 
      showFlightModal(); 
      return; 
    }
    setFlightLoading(true);
    await new Promise((r) => setTimeout(r, 2000));
    setFlightCompanions([MOCK_PROFILES[1], MOCK_PROFILES[2]]);
    setFlightLoading(false);
  }, [flightNumber, canFlightMatch, showFlightModal]);

  const openChat = (profile: UserProfile) => {
    setActiveChat(profile);
    setView("chat");
  };

  const chatMessages = activeChat ? (messages[activeChat.id] || []) : [];

  // Chat View
  if (view === "chat" && activeChat) {
    return (
      <div className="flex flex-col h-full min-h-0 pb-16 bg-white">
        <div className="p-4 flex items-center gap-3 bg-[#FAF8F6]" style={{ borderBottom: "1px solid var(--border)" }}>
          <button 
            onClick={() => setView("matches")} 
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-[#E8E2DD] text-[#6E645E]"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold bg-[#FAF8F6] border border-[#E8E2DD]" style={{ color: "var(--accent-coral)" }}>
            {activeChat.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <p style={{ fontWeight: 700, fontSize: 14, color: "var(--text-primary)" }}>{activeChat.name}</p>
            <p style={{ fontSize: 11, color: "var(--accent-teal)", fontWeight: 500 }}>En ligne · Dest: {activeChat.nextTrip?.dest}</p>
          </div>
          <button 
            onClick={() => { 
              onStartTrip({ buddy: activeChat, destination: activeChat.nextTrip?.dest, dates: activeChat.nextTrip?.dates }); 
              onNavigate?.("trip"); 
            }} 
            className="btn-primary" 
            style={{ padding: "6px 12px", fontSize: 12, borderRadius: 10, display: "flex", alignItems: "center", gap: 4 }}
          >
            <Plane size={12} /> Planifier
          </button>
        </div>
        
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-[#FAF8F5]">
          {chatMessages.map((m) => (
            <div key={m.id} style={{ display: "flex", justifyContent: m.from === "me" ? "flex-end" : "flex-start" }}>
              <div style={{ maxWidth: "80%" }}>
                <div 
                  className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                    m.from === "me" 
                      ? "bg-gradient-to-br from-[#EA580C] to-[#D97706] text-white rounded-tr-none" 
                      : "bg-[#F5F0EB] text-[#1E1B18] rounded-tl-none border border-[#E7E5E4]"
                  }`}
                >
                  {m.text}
                </div>
                <p style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 6, padding: "0 4px", textAlign: m.from === "me" ? "right" : "left", fontWeight: 600 }}>
                  {m.time} {m.from === "me" && "· Lu"}
                </p>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div className="message-bubble received" style={{ padding: "10px 16px" }}>
                <div style={{ display: "flex", gap: 3, alignItems: "center" }}>
                  {[0, 1, 2].map((i) => (
                    <motion.div 
                      key={i} 
                      style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--text-muted)" }} 
                      animate={{ y: [0, -4, 0] }} 
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }} 
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Input */}
        <div className="p-4 bg-white" style={{ borderTop: "1px solid var(--border)" }}>
          <div className="flex gap-2">
            <input 
              className="input-field" 
              placeholder="Écrivez un message..." 
              value={newMsg} 
              onChange={(e) => setNewMsg(e.target.value)} 
              onKeyDown={(e) => e.key === "Enter" && handleSend()} 
              style={{ flex: 1 }} 
              id="chat-input" 
            />
            <button 
              onClick={handleSend} 
              className="btn-primary" 
              style={{ padding: "12px 16px", borderRadius: 14 }}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Matches View
  if (view === "matches") {
    return (
      <div className="px-5 pt-6 pb-20">
        <div className="flex items-center gap-3 mb-6">
          <button 
            onClick={() => setView("swipe")} 
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-[#E8E2DD] text-[#6E645E]"
          >
            <ChevronLeft size={20} />
          </button>
          <h1 className="font-display text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Mes Matches</h1>
        </div>
        
        {matches.length === 0 ? (
          <div className="card p-8 text-center mt-8 bg-white">
            <Users size={40} className="mx-auto text-stone-300 mb-3" />
            <h3 className="font-display text-lg font-bold mb-2" style={{ color: "var(--text-primary)" }}>Aucune correspondance</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: 13, marginBottom: 20 }}>
              Continuez à faire défiler pour trouver votre binôme idéal.
            </p>
            <button onClick={() => setView("swipe")} className="btn-primary">Retour au Matching</button>
          </div>
        ) : (
          <div className="space-y-3">
            {matches.map((m) => (
              <motion.div 
                key={m.id} 
                className="card p-4 flex items-center gap-3 bg-white" 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }} 
                style={{ cursor: "pointer" }} 
                onClick={() => openChat(m)}
              >
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-white bg-gradient-to-br from-[#DD5E46] to-[#C94C35] flex-shrink-0 shadow-sm">
                  {m.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 14 }}>{m.name}</p>
                    {m.verified && <span className="badge-verified" style={{ padding: "1px 6px", fontSize: 9 }}>✓</span>}
                  </div>
                  <p style={{ fontSize: 12, color: "var(--text-secondary)" }} className="truncate">
                    Dest: {m.nextTrip?.dest} · {m.nextTrip?.dates}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span style={{ fontSize: 11, color: "var(--accent-teal)", fontWeight: 700 }}>
                    {m.compatibility}%
                  </span>
                  <MessageCircle size={16} className="text-stone-400" />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Flight Companion View
  if (view === "flight") {
    return (
      <div className="px-5 pt-6 pb-20">
        <div className="flex items-center gap-3 mb-6">
          <button 
            onClick={() => setView("swipe")} 
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-[#E8E2DD] text-[#6E645E]"
          >
            <ChevronLeft size={20} />
          </button>
          <h1 className="font-display text-xl font-bold" style={{ color: "var(--text-primary)" }}>Compagnon de Vol</h1>
        </div>
        
        <div className="card p-6 mb-5 bg-white shadow-md border-none">
          <div className="w-12 h-12 rounded-2xl bg-[#EA580C]/10 flex items-center justify-center mb-4">
            <Plane size={24} className="text-[#EA580C]" />
          </div>
          <h3 className="font-display text-lg font-bold text-[#1E1B18] mb-2">Retrouvez vos co-passagers</h3>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20, lineHeight: 1.5 }}>
            Indiquez votre numéro de vol pour retrouver d'autres voyageurs sur le même trajet et commencez l'aventure dès l'aéroport.
          </p>
          <div className="space-y-3">
            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
              <input 
                className="input-field" 
                placeholder="Numéro de vol (ex: AF1234)" 
                value={flightNumber} 
                onChange={(e) => setFlightNumber(e.target.value.toUpperCase())} 
                style={{ paddingLeft: 44 }}
                id="flight-number-input" 
              />
            </div>
            <button 
              onClick={searchFlight} 
              className="btn-primary w-full py-4 shadow-lg shadow-orange-500/20" 
              disabled={flightLoading}
            >
              {flightLoading ? (
                <div className="flex items-center gap-2">
                  <Loader size={18} className="animate-spin" />
                  <span>Recherche en cours...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span>Rechercher des compagnons</span>
                  <ArrowRight size={18} />
                </div>
              )}
            </button>
          </div>
        </div>
        
        {flightLoading && (
          <div className="card p-8 text-center bg-white">
            <Plane size={36} className="mx-auto text-[#C28830] mb-3" style={{ animation: "pulse 1s infinite" }} />
            <p style={{ color: "var(--text-secondary)", fontSize: 13 }}>Recherche de voyageurs sur le vol {flightNumber}...</p>
          </div>
        )}
        
        {flightCompanions.length > 0 && !flightLoading && (
          <div className="space-y-4">
            <div className="card p-3 bg-teal-50 border-[#107E74]/20">
              <p style={{ fontSize: 13, color: "var(--accent-teal)", fontWeight: 700, textAlign: "center" }}>
                Vol {flightNumber} identifié — {flightCompanions.length} co-voyageurs trouvés !
              </p>
            </div>
            {flightCompanions.map((fc) => (
              <motion.div 
                key={fc.id} 
                className="card p-4 bg-white" 
                initial={{ opacity: 0, y: 12 }} 
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-white bg-gradient-to-br from-[#107E74] to-[#0d6961] shadow-sm flex-shrink-0">
                    {fc.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 14 }}>
                      {fc.name}, {fc.age} ans
                    </p>
                    <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                      Dest: {fc.nextTrip?.dest} · {fc.countries} pays
                    </p>
                  </div>
                  <button 
                    onClick={() => { 
                      addMatch(fc); 
                      addToast({ type: "success", message: `Match avec ${fc.name} ! 🎉` }); 
                    }} 
                    className="btn-primary" 
                    style={{ padding: "6px 12px", fontSize: 12, borderRadius: 10 }}
                  >
                    Match
                  </button>
                </div>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {fc.style.slice(0, 3).map((s) => <span key={s} className="tag" style={{ fontSize: 10, padding: "2px 8px" }}>{s}</span>)}
                </div>
              </motion.div>
            ))}
          </div>
        )}
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // Main Swipe View
  return (
    <div className="px-5 pt-6 pb-20">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Matching</h1>
        <div className="flex items-center gap-2">
          <NotificationBell onNavigate={onNavigate} />
          {matches.length > 0 && (
            <button onClick={() => setView("matches")} className="tag" style={{ display: "inline-flex", alignItems: "center", gap: 4, cursor: "pointer", border: "1px solid var(--accent-coral)" }}>
              <MessageCircle size={13} /> {matches.length}
            </button>
          )}
          <button 
            onClick={() => setShowFilters((f) => !f)} 
            className="btn-ghost" 
            style={{ 
              padding: "6px 12px", 
              borderRadius: 10, 
              display: "flex", 
              alignItems: "center", 
              gap: 4, 
              fontSize: 12,
              border: "1px solid var(--border)",
              background: "white"
            }}
          >
            <Filter size={13} /> Filtres
          </button>
        </div>
      </div>

      {/* Quick actions row */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1 pr-1" style={{ scrollbarWidth: "none" }}>
        <button 
          onClick={() => setView("flight")} 
          style={{ 
            background: "rgba(221,94,70,0.06)", 
            border: "1px solid rgba(221,94,70,0.15)", 
            borderRadius: 20, 
            padding: "6px 14px", 
            fontSize: 12, 
            fontWeight: 700, 
            color: "var(--accent-coral)", 
            cursor: "pointer", 
            whiteSpace: "nowrap", 
            display: "inline-flex", 
            alignItems: "center", 
            gap: 4 
          }}
        >
          <Plane size={12} /> Compagnon de Vol
        </button>
        <button 
          onClick={() => canBoost ? addToast({ type: "info", message: "Profil boosté pour 30 min ! ⚡" }) : showBoostModal()} 
          style={{ 
            background: boostActive ? "rgba(194,136,48,0.1)" : "white", 
            border: `1px solid ${boostActive ? "var(--accent-gold)" : "var(--border)"}`, 
            borderRadius: 20, 
            padding: "6px 14px", 
            fontSize: 12, 
            fontWeight: 700, 
            color: boostActive ? "var(--accent-gold)" : "var(--text-secondary)", 
            cursor: "pointer", 
            whiteSpace: "nowrap", 
            display: "inline-flex", 
            alignItems: "center", 
            gap: 4 
          }}
        >
          <Zap size={12} /> {boostActive ? "Boost activé" : "Booster mon profil"}
        </button>
        <button 
          onClick={() => setView("matches")} 
          style={{ 
            background: "white", 
            border: "1px solid var(--border)", 
            borderRadius: 20, 
            padding: "6px 14px", 
            fontSize: 12, 
            color: "var(--text-secondary)", 
            cursor: "pointer", 
            whiteSpace: "nowrap", 
            display: "inline-flex", 
            alignItems: "center", 
            gap: 4,
            fontWeight: 500
          }}
        >
          <Users size={12} /> {matches.length} Matches
        </button>
      </div>

      {/* Swipe counter for free */}
      {user.subscription === "free" && (
        <div className="card p-3 mb-5 flex items-center justify-between bg-orange-50 border-[#DD5E46]/10">
          <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>
            Swipes du jour : <strong style={{ color: "var(--accent-coral)" }}>{Math.max(0, 10 - currentIdx)} / 10</strong>
          </span>
          <button 
            onClick={() => useAppStore.getState().setShowSubscriptionModal(true)} 
            style={{ fontSize: 11, color: "var(--accent-gold)", background: "none", border: "none", cursor: "pointer", fontWeight: 700 }}
          >
            S'abonner ✨
          </button>
        </div>
      )}

      {currentIdx < profiles.length ? (
        <>
          {/* Card stack */}
          <div style={{ position: "relative", height: 490, marginBottom: 20, maxWidth: 420, marginInline: "auto" }}>
            {/* Next card (background) */}
            {profiles[currentIdx + 1] && (
              <div 
                className="swipe-card" 
                style={{ 
                  height: "100%", 
                  background: "var(--bg-card)", 
                  transform: "scale(0.96) translateY(10px)", 
                  zIndex: 1,
                  opacity: 0.8
                }}
              >
                <img src={profiles[currentIdx + 1].img} alt="" style={{ width: "100%", height: "60%", objectFit: "cover" }} />
              </div>
            )}

            {/* Current card */}
            <motion.div
              className="swipe-card"
              style={{ height: "100%", x, rotate, zIndex: 2, background: "var(--bg-card)" }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x > 100) handleSwipe(true);
                else if (info.offset.x < -100) handleSwipe(false);
                else x.set(0);
              }}
              animate={swipeDirection ? { x: swipeDirection === "right" ? 400 : -400, rotate: swipeDirection === "right" ? 18 : -18, opacity: 0 } : {}}
              transition={{ duration: 0.3 }}
            >
              {/* Like/Nope overlays */}
              <motion.div style={{ position: "absolute", top: 20, left: 20, zIndex: 10, opacity: likeOpacity, border: "3px solid #22C55E", borderRadius: 12, padding: "8px 20px", background: "rgba(255,255,255,0.9)", transform: "rotate(-12deg)" }}>
                <span style={{ fontSize: 18, fontWeight: 900, color: "#22C55E", letterSpacing: 2 }}>GÉNIAL</span>
              </motion.div>
              <motion.div style={{ position: "absolute", top: 20, right: 20, zIndex: 10, opacity: nopeOpacity, border: "3px solid var(--accent-coral)", borderRadius: 12, padding: "8px 20px", background: "rgba(255,255,255,0.9)", transform: "rotate(12deg)" }}>
                <span style={{ fontSize: 18, fontWeight: 900, color: "var(--accent-coral)", letterSpacing: 2 }}>PASSER</span>
              </motion.div>

              <img src={current.img} alt={current.name} style={{ width: "100%", height: "55%", objectFit: "cover" }} />
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "55%", background: "linear-gradient(to bottom, transparent 60%, rgba(45,38,33,0.85))" }} />

              {/* Badges */}
              {boostActive && <div style={{ position: "absolute", top: 14, left: 14, background: "var(--accent-gold)", color: "white", fontSize: 9, fontWeight: 800, padding: "4px 10px", borderRadius: 10 }}>BOOST</div>}
              <div style={{ position: "absolute", top: 14, right: 14, background: "rgba(16,126,116,0.9)", color: "white", fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 20, backdropFilter: "blur(4px)" }}>
                {current.compatibility}% match
              </div>
              {current.verified && <div style={{ position: "absolute", top: 50, right: 14 }} className="badge-verified">✓ Vérifié</div>}

              {/* Profile info */}
              <div style={{ padding: "14px 16px 0", background: "var(--bg-card)", textAlign: "left" }}>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="font-display text-xl font-bold" style={{ color: "var(--text-primary)" }}>
                    {current.name}, {current.age} {current.nationality}
                  </h2>
                  <div className="flex items-center gap-1" style={{ color: "var(--text-muted)", fontSize: 11, fontWeight: 500 }}>
                    <MapPin size={11} />{current.countries} pays
                  </div>
                </div>
                
                <div className="flex gap-1.5 mb-2.5 flex-wrap">
                  {current.style.map((s) => <span key={s} className="tag" style={{ fontSize: 10, padding: "2px 8px" }}>{s}</span>)}
                </div>
                
                <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: 12, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {current.bio}
                </p>
                
                <div className="card p-2.5 bg-stone-50 border-stone-200/60 flex items-center gap-2.5">
                  <Plane size={13} className="text-[#C28830] flex-shrink-0" />
                  <div className="min-w-0">
                    <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-primary)" }} className="truncate">{current.nextTrip?.dest}</p>
                    <p style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 500 }}>{current.nextTrip?.dates}</p>
                  </div>
                  {current.nextTrip?.budget && <span className="tag" style={{ marginLeft: "auto", fontSize: 10, padding: "2px 8px" }}>{current.nextTrip.budget}</span>}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-center gap-6">
            <motion.button 
              whileTap={{ scale: 0.92 }} 
              onClick={() => handleSwipe(false)} 
              className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white border border-[#E8E2DD] text-[#DD5E46] shadow-sm hover:bg-[#DD5E46]/5 transition"
              aria-label="Ignorer"
            >
              <X size={20} />
            </motion.button>
            <motion.button 
              whileTap={{ scale: 0.92 }} 
              onClick={handleSuperLike} 
              className="w-12 h-12 rounded-2xl flex items-center justify-center bg-amber-50 border border-amber-200 text-[#C28830] shadow-sm hover:bg-amber-100/50 transition"
              aria-label="Super Like"
            >
              <Star size={16} className="fill-[#C28830]" />
            </motion.button>
            <motion.button 
              whileTap={{ scale: 0.92 }} 
              onClick={() => handleSwipe(true)} 
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-md hover:shadow-lg transition"
              style={{ background: "linear-gradient(135deg, var(--accent-coral), #C94C35)" }}
              aria-label="Aimer"
            >
              <Heart size={24} className="fill-white" />
            </motion.button>
          </div>
        </>
      ) : (
        <div className="card p-8 text-center mt-8 bg-white">
          <Sparkles size={36} className="mx-auto text-[#C28830] mb-3" />
          <h3 className="font-display text-lg font-bold mb-2" style={{ color: "var(--text-primary)" }}>Plus de profils</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: 13, marginBottom: 20 }}>
            De nouveaux profils arrivent tous les jours. Revenez très bientôt !
          </p>
          {matches.length > 0 && (
            <button onClick={() => setView("matches")} className="btn-primary">
              Voir mes {matches.length} match{matches.length > 1 ? "es" : ""}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
