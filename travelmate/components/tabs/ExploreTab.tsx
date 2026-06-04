"use client";
import { useState, useMemo, useCallback } from "react";
import { 
  MapPin, 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  Star, 
  Coffee, 
  Search, 
  Plus, 
  Send, 
  Sunrise, 
  Sun, 
  Flame,
  MessageSquare,
  Lightbulb,
  AlertOctagon,
  Navigation,
  Compass,
  Info,
  Shield,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { DESTINATIONS } from "@/data/mockData";
import NotificationBell from "@/components/NotificationBell";
import type { UserProfile } from "@/types";

const ALERTS = [
  { dest: "Bangkok", message: "Vague de chaleur extrême cette semaine (+38°C). Hydratez-vous et évitez les heures chaudes (12h-15h).", level: "warning", source: "Met Office Thailand", date: "Aujourd'hui" },
  { dest: "Tokyo", message: "Pic d'affluence pour la saison des cerisiers. Pensez à réserver vos activités en avance.", level: "info", source: "Tokyo Tourism Board", date: "Aujourd'hui" },
  { dest: "Marrakech", message: "Période de Ramadan : certains commerces peuvent adapter leurs horaires d'ouverture.", level: "info", source: "TravelMate Community", date: "Hier" },
];

const MEMBERS_ONLINE = [
  { name: "Sofia M.", avatar: "SM", city: "Marrakech", nationality: "🇪🇸", sameCity: true },
  { name: "Lucas P.", avatar: "LP", city: "Paris", nationality: "🇫🇷", sameCity: false },
  { name: "Yuki T.", avatar: "YT", city: "Tokyo", nationality: "🇯🇵", sameCity: false },
  { name: "Amara D.", avatar: "AD", city: "Londres", nationality: "🇸🇳", sameCity: false },
  { name: "Elena K.", avatar: "EK", city: "Dubrovnik", nationality: "🇭🇷", sameCity: false },
];

const TIP_CATEGORIES = [
  { key: "all", label: "Tous", icon: Compass },
  { key: "bons_plans", label: "Bons Plans", icon: Lightbulb },
  { key: "arnaque", label: "Mises en garde", icon: AlertOctagon },
  { key: "transport", label: "Transports", icon: Navigation },
  { key: "nourriture", label: "Gastronomie", icon: Coffee },
  { key: "securite", label: "Sécurité", icon: Shield },
];

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};
const containerVariants = {
  visible: { transition: { staggerChildren: 0.05 } },
};

export default function ExploreTab({ user, onNavigate }: { user: UserProfile; onNavigate?: (tab: string) => void }) {
  const { communityTips, toggleTipLike, addTip, addToast, addNotification } = useAppStore();
  const [search, setSearch] = useState("");
  const [tipFilter, setTipFilter] = useState("all");
  const [selectedDest, setSelectedDest] = useState<(typeof DESTINATIONS)[0] | null>(null);
  const [showAddTip, setShowAddTip] = useState(false);
  const [newTip, setNewTip] = useState({ text: "", destination: "Tokyo", category: "bons_plans" });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bon matin" : hour < 18 ? "Bonjour" : "Bonsoir";

  const filteredDestinations = useMemo(() =>
    DESTINATIONS.filter((d) =>
      search === "" ||
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.country.toLowerCase().includes(search.toLowerCase())
    ), [search]);

  const filteredTips = useMemo(() =>
    communityTips.filter((t) => tipFilter === "all" || t.category === tipFilter),
    [communityTips, tipFilter]);

  const handleAddTip = useCallback(() => {
    if (!newTip.text.trim()) return;
    addTip({
      user: user.name,
      avatar: user.avatar,
      destination: newTip.destination,
      text: newTip.text,
      category: newTip.category as any,
    });
    addToast({ type: "success", message: "Votre conseil a été publié ! 🎉" });
    setNewTip({ text: "", destination: "Tokyo", category: "bons_plans" });
    setShowAddTip(false);
  }, [newTip, user, addTip, addToast]);

  const wantToGo = useCallback((dest: string) => {
    addToast({ type: "info", message: `${dest} ajouté à vos favoris !` });
    addNotification({ type: "trip", title: "Favoris mis à jour", body: `${dest} a été ajouté à votre liste de souhaits` });
  }, [addToast, addNotification]);

  return (
    <div className="px-5 pt-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p style={{ color: "var(--text-secondary)", fontSize: 13, fontWeight: 500 }}>
            {greeting}, {user.name.split(" ")[0]} {user.nationality}
          </p>
          <h1 className="font-display text-2xl font-bold" style={{ color: "var(--text-primary)", marginTop: 2 }}>
            Explorer
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <NotificationBell onNavigate={onNavigate} />
          <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm" style={{ background: "linear-gradient(135deg, var(--accent-coral), #C94C35)", color: "white" }}>
            {user.avatar}
          </div>
        </div>
      </div>

      {/* Weather widget */}
      <motion.div 
        className="card p-5 mb-6 relative overflow-hidden" 
        style={{ 
          background: "linear-gradient(135deg, #1E1B18 0%, #3D3834 100%)", 
          border: "none",
          color: "white"
        }} 
        initial={{ opacity: 0, y: 10 }} 
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="absolute top-0 right-0 p-8 opacity-20">
          <Sun size={80} className="text-white" />
        </div>
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin size={12} className="text-[#EA580C]" />
              <p style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>Destination de départ</p>
            </div>
            <p style={{ fontWeight: 800, color: "white", fontSize: 18 }}>Marrakech 🇲🇦</p>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>Partiellement nuageux · Départ J-8</p>
          </div>
          <div className="text-right">
            <p className="font-display text-4xl font-bold" style={{ color: "white" }}>28°</p>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>Ressenti 30°</p>
          </div>
        </div>
      </motion.div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
        <input
          className="input-field"
          style={{ paddingLeft: 42 }}
          placeholder="Rechercher une destination..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          id="explore-search"
        />
      </div>

      {/* Destinations */}
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={16} className="text-[#DD5E46]" />
        <h2 style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 15 }}>Destinations Populaires</h2>
      </div>

      <motion.div className="space-y-4 mb-8" variants={containerVariants} initial="hidden" animate="visible">
        {filteredDestinations.map((dest) => (
          <motion.div 
            key={dest.name} 
            className="card overflow-hidden group" 
            style={{ cursor: "pointer", borderRadius: 24 }} 
            variants={cardVariants} 
            onClick={() => setSelectedDest(dest)}
          >
            <div className="relative h-44 overflow-hidden">
              <img 
                src={dest.img} 
                alt={dest.name} 
                className="group-hover:scale-105 transition-transform duration-700"
                style={{ width: "100%", height: "100%", objectFit: "cover" }} 
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(30,27,24,0.7) 0%, transparent 60%)" }} />
              {dest.trending && (
                <div style={{ position: "absolute", top: 12, right: 12, background: "rgba(255,255,255,0.9)", backdropFilter: "blur(4px)", color: "var(--accent-coral)", fontSize: 10, fontWeight: 800, padding: "5px 10px", borderRadius: 12, display: "flex", alignItems: "center", gap: 4, boxShadow: "var(--shadow-sm)" }}>
                  <Flame size={12} className="fill-[#EA580C] text-[#EA580C]" /> TENDANCE
                </div>
              )}
              <div style={{ position: "absolute", bottom: 14, left: 16 }}>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-sm">{dest.emoji}</span>
                  <p style={{ color: "rgba(255,255,255,0.9)", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{dest.country}</p>
                </div>
                <h3 className="font-display text-xl font-bold" style={{ color: "white" }}>{dest.name}</h3>
              </div>
            </div>
            <div className="p-4 flex items-center justify-between bg-white">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <div className="w-7 h-7 rounded-lg bg-[#F5F0EB] flex items-center justify-center">
                    <Users size={13} className="text-[#57534E]" />
                  </div>
                  <span style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 700 }}>{dest.members}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-7 h-7 rounded-lg bg-[#F5F0EB] flex items-center justify-center">
                    <Star size={13} className="text-[#57534E]" />
                  </div>
                  <span style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 700 }}>{dest.tips}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-[#EA580C] font-bold text-xs">
                Explorer <ArrowRight size={14} />
              </div>
            </div>
          </motion.div>
        ))}
        {filteredDestinations.length === 0 && (
          <div className="card p-8 text-center bg-white">
            <Search size={32} className="mx-auto text-stone-300 mb-3" />
            <h3 className="font-display text-base font-bold mb-1" style={{ color: "var(--text-primary)" }}>Aucun résultat</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: 12 }}>Essayez de chercher une autre ville ou un autre pays.</p>
          </div>
        )}
      </motion.div>

      {/* Who's there */}
      <div className="flex items-center gap-2 mb-4">
        <MapPin size={16} className="text-[#107E74]" />
        <h2 style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 15 }}>Sur place en ce moment</h2>
      </div>
      
      <div className="flex gap-4 overflow-x-auto pb-6 mb-8 pr-1" style={{ scrollbarWidth: "none" }}>
        {MEMBERS_ONLINE.map((m) => (
          <motion.div 
            key={m.name} 
            className="flex flex-col items-center gap-2 flex-shrink-0" 
            whileHover={{ y: -2 }} 
            onClick={() => addToast({ type: "info", message: `Message amical envoyé à ${m.name} !` })}
          >
            <div className="relative">
              <div 
                className="w-16 h-16 rounded-[24px] flex items-center justify-center text-lg font-bold shadow-md transition-all border-2" 
                style={{ 
                  background: m.sameCity ? "rgba(13, 148, 136, 0.05)" : "white", 
                  color: m.sameCity ? "var(--accent-teal)" : "var(--text-primary)", 
                  borderColor: m.sameCity ? "var(--accent-teal)" : "var(--border-light)" 
                }}
              >
                {m.avatar}
                <div 
                  style={{ 
                    position: "absolute", 
                    top: -2, 
                    right: -2, 
                    fontSize: 16,
                    filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))"
                  }} 
                >
                  {m.nationality}
                </div>
              </div>
              <div 
                className="animate-pulse"
                style={{ 
                  position: "absolute", 
                  bottom: 2, 
                  right: 2, 
                  width: 14, 
                  height: 14, 
                  borderRadius: "50%", 
                  background: "#22C55E", 
                  border: "3px solid white" 
                }} 
              />
            </div>
            <div className="text-center">
              <p style={{ fontSize: 12, fontWeight: 800, color: "var(--text-primary)" }}>{m.name.split(" ")[0]}</p>
              <p style={{ fontSize: 10, color: m.sameCity ? "var(--accent-teal)" : "var(--text-muted)", fontWeight: 600 }}>
                {m.sameCity ? "📍 Proche" : m.city}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Community tips */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MessageSquare size={16} className="text-[#C28830]" />
          <h2 style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 15 }}>Astuces Communauté</h2>
        </div>
        <button 
          onClick={() => setShowAddTip(true)} 
          className="btn-primary" 
          style={{ padding: "6px 14px", fontSize: 12, borderRadius: 10, display: "flex", alignItems: "center", gap: 4 }}
        >
          <Plus size={13} /> Partager
        </button>
      </div>

      {/* Tip filters */}
      <div className="flex gap-2.5 mb-6 overflow-x-auto pb-2 pr-1" style={{ scrollbarWidth: "none" }}>
        {TIP_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isSelected = tipFilter === cat.key;
          return (
            <button 
              key={cat.key} 
              onClick={() => setTipFilter(cat.key)} 
              className="transition-all duration-300"
              style={{ 
                padding: "8px 18px", 
                borderRadius: 100, 
                fontSize: 12, 
                fontWeight: 700, 
                whiteSpace: "nowrap", 
                cursor: "pointer", 
                background: isSelected ? "var(--accent-coral)" : "var(--bg-secondary)", 
                color: isSelected ? "white" : "var(--text-secondary)", 
                border: isSelected ? "none" : "1px solid var(--border)",
                boxShadow: isSelected ? "0 4px 12px rgba(234, 88, 12, 0.25)" : "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 6
              }}
            >
              <Icon size={14} className={isSelected ? "text-white" : "text-[#57534E]"} />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Add tip form */}
      <AnimatePresence>
        {showAddTip && (
          <motion.div 
            className="card p-4 mb-5 bg-white" 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -10 }}
          >
            <h4 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: 12, fontSize: 13 }}>Partager une astuce de voyage</h4>
            <textarea 
              className="input-field" 
              placeholder="Décrivez votre astuce ou mise en garde... (soyez précis)" 
              value={newTip.text} 
              onChange={(e) => setNewTip((n) => ({ ...n, text: e.target.value }))} 
              rows={3} 
              style={{ resize: "none", marginBottom: 10 }} 
            />
            <div className="flex gap-2 mb-4">
              <select className="input-field" value={newTip.destination} onChange={(e) => setNewTip((n) => ({ ...n, destination: e.target.value }))} style={{ flex: 1, padding: "10px" }}>
                {DESTINATIONS.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
              </select>
              <select className="input-field" value={newTip.category} onChange={(e) => setNewTip((n) => ({ ...n, category: e.target.value }))} style={{ flex: 1, padding: "10px" }}>
                <option value="bons_plans">💡 Bon Plan</option>
                <option value="arnaque">⚠️ Warning</option>
                <option value="transport">🚌 Transport</option>
                <option value="nourriture">🍜 Cuisine</option>
                <option value="securite">🛡️ Sécurité</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowAddTip(false)} className="btn-ghost" style={{ flex: 1, fontSize: 12, padding: "10px" }}>Annuler</button>
              <button 
                onClick={handleAddTip} 
                className="btn-primary" 
                style={{ flex: 1, fontSize: 12, padding: "10px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
              >
                <Send size={12} /> Publier
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div className="space-y-3 mb-8" variants={containerVariants} initial="hidden" animate="visible">
        {filteredTips.slice(0, 8).map((tip) => (
          <motion.div key={tip.id} className="card p-4 bg-white" variants={cardVariants}>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--accent-coral)" }}>
                {tip.avatar}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>{tip.user}</span>
                  <span className="tag" style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6 }}>{tip.destination}</span>
                  <span style={{ fontSize: 10, color: "var(--text-muted)", marginLeft: "auto" }}>{tip.time}</span>
                </div>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{tip.text}</p>
                <div className="flex items-center gap-1 mt-2.5">
                  <button 
                    onClick={() => toggleTipLike(tip.id)} 
                    style={{ 
                      background: "none", 
                      border: "none", 
                      cursor: "pointer", 
                      color: tip.liked ? "var(--accent-coral)" : "var(--text-muted)", 
                      fontSize: 12, 
                      display: "flex", 
                      alignItems: "center", 
                      gap: 4, 
                      transition: "all 0.2s" 
                    }}
                  >
                    <motion.span animate={tip.liked ? { scale: [1, 1.4, 1] } : {}} transition={{ duration: 0.2 }}>
                      {tip.liked ? "❤️" : "🤍"}
                    </motion.span>
                    <span style={{ fontWeight: 600 }}>{tip.likes}</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {filteredTips.length === 0 && (
          <div className="card p-8 text-center bg-white">
            <MessageSquare size={32} className="mx-auto text-stone-300 mb-3" />
            <h3 className="font-display text-base font-bold mb-1" style={{ color: "var(--text-primary)" }}>Aucune astuce</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: 12 }}>Soyez le premier à partager votre expérience !</p>
            <button onClick={() => setShowAddTip(true)} className="btn-primary mt-4" style={{ fontSize: 12, padding: "8px 16px" }}>Partager un conseil</button>
          </div>
        )}
      </motion.div>

      {/* Alerts */}
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle size={16} className="text-[#DD5E46]" />
        <h2 style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 15 }}>Alertes Voyageurs</h2>
      </div>
      
      <div className="space-y-3">
        {ALERTS.map((alert, i) => (
          <motion.div 
            key={i} 
            className="card p-4 bg-white" 
            style={{ 
              borderColor: alert.level === "warning" ? "rgba(221,94,70,0.25)" : "var(--border-light)" 
            }} 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: i * 0.05 }}
          >
            <div className="flex items-start gap-3">
              <AlertTriangle size={15} style={{ color: alert.level === "warning" ? "var(--accent-coral)" : "var(--accent-gold)", flexShrink: 0, marginTop: 1.5 }} />
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <p style={{ fontSize: 12, fontWeight: 700, color: alert.level === "warning" ? "var(--accent-coral)" : "var(--accent-gold)" }}>
                    Alerte · {alert.dest}
                  </p>
                  <span style={{ fontSize: 10, color: "var(--text-muted)" }}>{alert.date}</span>
                </div>
                <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>{alert.message}</p>
                <p style={{ fontSize: 9, color: "var(--text-muted)", marginTop: 4, fontWeight: 500 }}>Source: {alert.source}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Destination Modal */}
      <AnimatePresence>
        {selectedDest && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedDest(null)} style={{ position: "fixed", inset: 0, background: "rgba(45,38,33,0.4)", backdropFilter: "blur(4px)", zIndex: 500 }} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 28 }} style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "min(100%, 430px)", maxWidth: 430, background: "var(--bg-card)", borderRadius: "24px 24px 0 0", zIndex: 600, maxHeight: "min(85vh, 760px)", overflowY: "auto", boxShadow: "0 -8px 40px rgba(0,0,0,0.1)" }}>
              <div className="relative h-44 overflow-hidden" style={{ borderRadius: "24px 24px 0 0" }}>
                <img src={selectedDest.img} alt={selectedDest.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(45,38,33,1) 0%, transparent 60%)" }} />
                <button onClick={() => setSelectedDest(null)} style={{ position: "absolute", top: 16, right: 16, width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,0.4)", border: "none", cursor: "pointer", color: "white", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
                <div style={{ position: "absolute", bottom: 16, left: 20 }}>
                  <h2 className="font-display text-2xl font-bold" style={{ color: "white" }}>{selectedDest.emoji} {selectedDest.name}</h2>
                  <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 13 }}>{selectedDest.country} · {selectedDest.members} voyageurs</p>
                </div>
              </div>
              
              <div className="p-5 text-left">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
                  <div className="text-center p-2 rounded-xl bg-stone-50"><p className="font-display text-lg font-bold" style={{ color: "var(--accent-teal)" }}>{selectedDest.temp}</p><p style={{ fontSize: 10, color: "var(--text-muted)" }}>Actuel</p></div>
                  <div className="text-center p-2 rounded-xl bg-stone-50"><p className="font-display text-lg font-bold" style={{ color: "var(--accent-gold)" }}>{selectedDest.tips}</p><p style={{ fontSize: 10, color: "var(--text-muted)" }}>Astuces</p></div>
                  <div className="text-center p-2 rounded-xl bg-stone-50"><p className="font-display text-lg font-bold" style={{ color: "var(--accent-coral)" }}>{selectedDest.members}</p><p style={{ fontSize: 10, color: "var(--text-muted)" }}>Membres</p></div>
                  <div className="text-center p-2 rounded-xl bg-stone-50"><p style={{ fontSize: 11, color: "var(--text-primary)", fontWeight: 700, marginTop: 4 }}>{selectedDest.bestTime}</p><p style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>Idéal</p></div>
                </div>
                
                <p style={{ color: "var(--text-secondary)", fontSize: 13, lineHeight: 1.6, marginBottom: 18 }}>{selectedDest.description}</p>
                
                <h4 style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 14, marginBottom: 10 }}>Activités Recommandées</h4>
                <div className="space-y-2 mb-6">
                  {selectedDest.topActivities.map((a, i) => (
                    <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl border border-stone-100 bg-stone-50">
                      <span style={{ fontSize: 11, color: "var(--accent-coral)", fontWeight: 800, minWidth: 16 }}>{i + 1}.</span>
                      <span style={{ fontSize: 13, color: "var(--text-primary)", fontWeight: 500 }}>{a}</span>
                    </div>
                  ))}
                </div>
                
                <div className="flex gap-2">
                  <button onClick={() => { wantToGo(selectedDest.name); setSelectedDest(null); }} className="btn-primary" style={{ flex: 1, fontSize: 13 }}>Ajouter aux favoris</button>
                  <button onClick={() => setSelectedDest(null)} className="btn-ghost" style={{ flex: 1, fontSize: 13 }}>Fermer</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
