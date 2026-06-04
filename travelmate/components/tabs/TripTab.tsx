"use client";
import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { 
  Plane, 
  Wallet, 
  Map, 
  Shield, 
  BookOpen, 
  Sparkles, 
  Loader, 
  Plus, 
  ChevronLeft, 
  Trash2, 
  CheckSquare, 
  Square, 
  Printer,
  Sunrise,
  Sun,
  Moon,
  Lightbulb,
  Star,
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
  TrendingUp,
  MapPin,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { usePremiumGate } from "@/lib/premiumGate";
import { MOCK_PROFILES, DESTINATIONS, DEFAULT_CHECKLIST, AIRPORT_DATA } from "@/data/mockData";
import LoadingSpinner from "@/components/LoadingSpinner";
import type { UserProfile, Expense, ChecklistItem, JournalEntry } from "@/types";

const SERENDIPITY_VIBES = [
  { key: "exotic", label: "Dépaysement Total", desc: "Une culture et un cadre radicalement différents", img: "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=400&q=80" },
  { key: "city", label: "City Break Urbain", desc: "L'énergie de la ville, l'architecture et les musées", img: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=400&q=80" },
  { key: "nature", label: "Nature & Aventure", desc: "Sentiers de randonnée, sommets et grands espaces", img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&q=80" },
  { key: "beach", label: "Plage & Relaxation", desc: "Coucher de soleil, sable fin et farniente", img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80" },
];

const EMERGENCY_NUMBERS: Record<string, { service: string; number: string }[]> = {
  Morocco: [{ service: "Police", number: "19" }, { service: "Ambulance", number: "15" }, { service: "Consulat FR", number: "+212 522 689 750" }],
  Japan: [{ service: "Police", number: "110" }, { service: "Ambulance", number: "119" }, { service: "Garde-Côtes", number: "118" }],
  Thailand: [{ service: "Police", number: "191" }, { service: "Ambulance", number: "1554" }, { service: "Police Touristique", number: "1155" }],
  Indonesia: [{ service: "Police", number: "110" }, { service: "Ambulance", number: "118" }, { service: "Pompiers", number: "113" }],
  Portugal: [{ service: "Urgences (EU)", number: "112" }, { service: "Police", number: "213 217 000" }, { service: "Centre Anti-Poison", number: "808 250 143" }],
};

export default function TripTab({ 
  user, 
  trip, 
  onNavigate 
}: { 
  user: UserProfile; 
  trip: unknown; 
  onNavigate?: (tab: string) => void 
}) {
  const { currentTrip, setCurrentTrip, updateTrip, addToast, matches } = useAppStore();
  const { canAccess: canSerendipity, showModal: showSerendipityModal } = usePremiumGate("serendipity");

  const activeTrip = (trip as { buddy?: UserProfile; destination?: string; dates?: string } | null) || currentTrip;

  // Section state
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [itinerary, setItinerary] = useState<any | null>(null);
  const [loadingItinerary, setLoadingItinerary] = useState(false);

  // Wallet state
  const [wallet, setWallet] = useState({ total: 800, spent: 0, currency: "€", expenses: [] as Expense[] });
  const [newExpense, setNewExpense] = useState({ label: "", amount: "", category: "autre", paidBy: user.name.split(" ")[0], split: true });

  // Checklist
  const [checklist, setChecklist] = useState<ChecklistItem[]>(DEFAULT_CHECKLIST);

  // Journal
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [journalText, setJournalText] = useState("");

  // SOS
  const [sosActive, setSosActive] = useState(false);
  const [sosHolding, setSosHolding] = useState(false);
  const [sosProgress, setSosProgress] = useState(0);
  const [sosCountdown, setSosCountdown] = useState(30);
  const [contacts, setContacts] = useState([
    { id: "c1", name: "Maman", relation: "Famille", phone: "+33 6 ••• •• 12", active: true },
    { id: "c2", name: "Thomas D.", relation: "Ami", phone: "+33 7 ••• •• 45", active: true },
  ]);
  const [newContact, setNewContact] = useState({ name: "", relation: "", phone: "" });
  const [showAddContact, setShowAddContact] = useState(false);
  const sosTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Airport
  const [selectedAirport, setSelectedAirport] = useState<"CDG" | "AMS" | "DXB">("CDG");

  // Serendipity
  const [serendipityStep, setSerendipityStep] = useState(0);
  const [sParams, setSParams] = useState({ budget: "", duration: "", vibe: "" });
  const [serendipityLoading, setSerendipityLoading] = useState(false);
  const [serendipityResult, setSerendipityResult] = useState<Record<string, unknown> | null>(null);

  // Create trip
  const [showCreateTrip, setShowCreateTrip] = useState(false);
  const [tripForm, setTripForm] = useState({ destination: "", dates: "", budget: "", buddyId: "" });

  // SOS long-press logic
  const startSOS = useCallback(() => {
    setSosHolding(true);
    setSosProgress(0);
    let progress = 0;
    sosTimer.current = setInterval(() => {
      progress += 4;
      setSosProgress(progress);
      if (progress >= 100) {
        clearInterval(sosTimer.current!);
        setSosHolding(false);
        setSosActive(true);
        setSosProgress(0);
        addToast({ type: "error", message: "Alerte SOS activée ! Contacts notifiés 🆘" });
        
        let cd = 30;
        const cdTimer = setInterval(() => {
          cd--;
          setSosCountdown(cd);
          if (cd <= 0) clearInterval(cdTimer);
        }, 1000);
      }
    }, 80);
  }, [addToast]);

  const stopSOS = useCallback(() => {
    if (sosTimer.current) clearInterval(sosTimer.current);
    setSosHolding(false);
    setSosProgress(0);
  }, []);

  const cancelSOS = useCallback(() => {
    setSosActive(false);
    setSosCountdown(30);
    addToast({ type: "info", message: "SOS désactivé. Vos contacts ont été rassurés." });
  }, [addToast]);

  const generateItinerary = useCallback(async () => {
    if (!activeTrip) return;
    setLoadingItinerary(true);
    try {
      const dest = (activeTrip as { destination: string }).destination;
      const dates = (activeTrip as { dates: string }).dates;
      const buddyName = (activeTrip as { buddy?: UserProfile }).buddy?.name || "solo";
      const res = await fetch("/api/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: dest, dates, profiles: `${user.name} and ${buddyName}` }),
      });
      const data = await res.json();
      setItinerary(data);
    } catch {
      const dest = (activeTrip as { destination: string }).destination;
      setItinerary({
        title: `3 Jours d'Immersion à ${dest}`,
        days: [
          { day: 1, theme: "Arrivée & Premières impressions", morning: { activity: "Installation & café local", place: "Centre historique", tip: "Demandez conseil à l'hôte pour dégoter l'adresse de quartier cachée." }, afternoon: { activity: "Balade d'orientation", place: "Quartier typique", tip: "Marchez sans but pour capter l'ambiance authentique de la ville." }, evening: { activity: "Dîner traditionnel", place: "Taverne recommandée", tip: "Fuyez les restos à rabatteurs ou proposant des menus traduits en 5 langues." } },
          { day: 2, theme: "Culture & Histoire", morning: { activity: "Monument emblématique", place: "Site historique", tip: "Réservez un billet coupe-file en ligne pour éviter la file d'attente." }, afternoon: { activity: "Découverte des marchés locaux", place: "Marché central", tip: "Idéal pour échanger avec les producteurs et goûter les produits frais." }, evening: { activity: "Vue panoramique & verre", place: "Terrasse en hauteur", tip: "Venez 30 minutes avant le coucher de soleil pour choper la meilleure table." } },
          { day: 3, theme: "Trésors cachés & Départ", morning: { activity: "Exploration hors des sentiers battus", place: "Quartier alternatif", tip: "Louez un vélo pour explorer les environs plus facilement." }, afternoon: { activity: "Dernier shopping d'artisanat", place: "Boutiques d'artistes", tip: "Favorisez les petits artisans indépendants plutôt que les échoppes à touristes." }, evening: { activity: "Dîner de clôture", place: "Votre adresse coup de coeur", tip: "Réservez pour marquer le coup et trinquer à ce superbe voyage !" } },
        ],
        budget_estimate: "150€ - 250€ par personne",
        best_tips: ["Apprenez à dire Bonjour et Merci dans la langue locale, ça change tout.", "Gardez toujours une carte physique ou un plan hors-ligne avec vous.", "Laissez-vous une après-midi libre sans aucun planning pour improviser."],
      });
    }
    setLoadingItinerary(false);
    setActiveSection("itinerary");
    addToast({ type: "success", message: "Itinéraire co-créé avec succès ! ✨" });
  }, [activeTrip, user, addToast]);

  const addExpense = useCallback(() => {
    if (!newExpense.label || !newExpense.amount) return;
    const exp: Expense = { 
      id: Date.now().toString(), 
      label: newExpense.label, 
      amount: Number(newExpense.amount), 
      paidBy: newExpense.paidBy, 
      split: newExpense.split, 
      date: new Date().toLocaleDateString("fr"), 
      category: newExpense.category as Expense["category"] 
    };
    
    setWallet((prev) => {
      const nextExpenses = [...prev.expenses, exp];
      const nextSpent = prev.spent + exp.amount;
      return { ...prev, expenses: nextExpenses, spent: nextSpent };
    });
    setNewExpense({ label: "", amount: "", category: "autre", paidBy: user.name.split(" ")[0], split: true });
    addToast({ type: "success", message: "Dépense ajoutée au portefeuille !" });
  }, [newExpense, user, addToast]);

  const deleteExpense = useCallback((id: string, amount: number) => {
    setWallet((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
      spent: prev.spent - amount,
    }));
    addToast({ type: "info", message: "Dépense supprimée." });
  }, [addToast]);

  const toggleChecklist = useCallback((id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  }, []);

  const addChecklistItem = useCallback((label: string, category: string) => {
    if (!label.trim()) return;
    const newItem: ChecklistItem = { id: Date.now().toString(), label, done: false, category };
    setChecklist((prev) => [...prev, newItem]);
    addToast({ type: "success", message: "Tâche ajoutée à la checklist." });
  }, [addToast]);

  const addJournalEntry = useCallback(() => {
    if (!journalText.trim()) return;
    const entry: JournalEntry = {
      id: Date.now().toString(),
      text: journalText,
      date: new Date().toLocaleDateString("fr"),
      author: user.name.split(" ")[0],
    };
    setJournal((prev) => [entry, ...prev]);
    setJournalText("");
    addToast({ type: "success", message: "Note ajoutée au journal de bord !" });
  }, [journalText, user, addToast]);

  const startSerendipity = useCallback(async () => {
    if (!sParams.vibe) return;
    setSerendipityLoading(true);
    await new Promise((r) => setTimeout(r, 2200));
    
    const randomResults: Record<string, any> = {
      exotic: { destination: "Marrakech", country: "Maroc", emoji: "🇲🇦", img: "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=400&q=80", description: "Une oasis de fraîcheur, de souks vibrants et de riads cachés aux portes du désert.", why: "Parfait pour un dépaysement rapide et chaleureux, idéal pour votre profil d'explorateur culturel.", highlights: ["Perdez-vous dans la médina", "Dormez dans un riad traditionnel", "Excursion d'une journée dans l'Atlas"], bestTime: "Mars - Mai / Septembre - Novembre", budgetEstimate: "180€ - 300€ hors vols" },
      city: { destination: "Lisbonne", country: "Portugal", emoji: "🇵🇹", img: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=400&q=80", description: "La ville aux sept collines allie charme historique, douceur de vivre et couchers de soleil splendides sur le Tage.", why: "Facile d'accès, chaleureux, idéal pour combiner histoire le jour et fado convivial le soir.", highlights: ["Balade dans le quartier d'Alfama", "Dégustation de Pasteis de Belem", "Coucher de soleil au mirador de Santa Catarina"], bestTime: "Mai - Septembre", budgetEstimate: "250€ - 400€ hors vols" },
      nature: { destination: "Islande", country: "Islande", emoji: "🇮🇸", img: "https://images.unsplash.com/photo-1504893524553-ac55fce698be?w=400&q=80", description: "Le pays du feu et de la glace propose des paysages volcaniques, des cascades gigantesques et des sources chaudes naturelles.", why: "Randonnées spectaculaires et aventure pure. C'est l'appel du grand air pour votre binôme de choc.", highlights: ["Baignade au Blue Lagoon", "Chasse aux aurores boréales", "Randonnée sur le Cercle d'Or"], bestTime: "Juin - Août (Rando) / Déc - Fév (Aurores)", budgetEstimate: "400€ - 700€ hors vols" },
      beach: { destination: "Bali", country: "Indonésie", emoji: "🇮🇩", img: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=80", description: "L'île des Dieux est un condensé de rizières verdoyantes, de temples spirituels et de plages de surf animées.", why: "L'équilibre parfait entre sérénité, yoga et soirées sur le sable chaud.", highlights: ["Visite des rizières d'Ubud", "Coucher de soleil au temple d'Uluwatu", "Initiation au surf à Canggu"], bestTime: "Avril - Octobre", budgetEstimate: "300€ - 500€ hors vols (sur place)" },
    };

    setSerendipityResult(randomResults[sParams.vibe] || randomResults.exotic);
    setSerendipityLoading(false);
  }, [sParams]);

  const handleCreateTrip = useCallback((e: any) => {
    e.preventDefault();
    if (!tripForm.destination || !tripForm.dates) return;
    const selectedBuddy = MOCK_PROFILES.find((p) => p.id === Number(tripForm.buddyId)) || MOCK_PROFILES[0];
    
    setCurrentTrip({
      id: Date.now().toString(),
      destination: tripForm.destination,
      country: "Destination",
      emoji: "✈️",
      dates: tripForm.dates,
      buddy: selectedBuddy,
      status: "planning",
      wallet: { total: Number(tripForm.budget) || 1000, spent: 0, currency: "€", expenses: [] },
      journal: [],
      checklist: DEFAULT_CHECKLIST,
    });
    
    setWallet({ total: Number(tripForm.budget) || 1000, spent: 0, currency: "€", expenses: [] });
    setChecklist(DEFAULT_CHECKLIST);
    setShowCreateTrip(false);
    addToast({ type: "success", message: "Votre voyage a été créé ! ✈️" });
  }, [tripForm, setCurrentTrip, addToast]);

  const printItinerary = () => {
    window.print();
  };

  const spentByCategory = useMemo(() => {
    return wallet.expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);
  }, [wallet.expenses]);

  const SECTIONS = [
    { id: "itinerary", icon: Map, label: "Itinéraire IA", color: "var(--accent-gold)" },
    { id: "wallet", icon: Wallet, label: "Portefeuille", color: "var(--accent-teal)" },
    { id: "checklist", icon: CheckSquare, label: "Checklist", color: "#a78bfa" },
    { id: "airport", icon: Plane, label: "Aéroport", color: "var(--accent-coral)" },
    { id: "sos", icon: Shield, label: "Bouton SOS", color: "#ff6b6b" },
    { id: "journal", icon: BookOpen, label: "Journal de Bord", color: "var(--text-secondary)" },
  ];

  // If NO active trip
  if (!activeTrip) {
    if (serendipityResult) {
      const r = serendipityResult as Record<string, string | string[]>;
      return (
        <motion.div className="px-5 pt-6 pb-20 text-left bg-[#FAF8F6]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="relative h-56 rounded-2xl overflow-hidden mb-6 shadow-md">
            <img src={r.img as string} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(45,38,33,1) 0%, transparent 60%)" }} />
            <div style={{ position: "absolute", bottom: 16, left: 16 }}>
              <h2 className="font-display text-2xl font-bold" style={{ color: "white" }}>{r.destination}</h2>
              <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, fontWeight: 500 }}>{r.country}</p>
            </div>
          </div>
          
          <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 18 }}>{r.description as string}</p>
          
          <div className="card p-4 mb-4 bg-white" style={{ borderColor: "rgba(194,136,48,0.2)" }}>
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles size={14} className="text-[#C28830]" />
              <p style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-gold)" }}>Pourquoi cette ville ?</p>
            </div>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{r.why as string}</p>
          </div>
          
          <div className="card p-4 mb-5 bg-white">
            <h4 style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>Incontournables du séjour :</h4>
            {(r.highlights as string[]).map((h, i) => (
              <p key={i} style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
                <span className="w-1.5 h-1.5 rounded-full bg-[#DD5E46]" /> {h}
              </p>
            ))}
          </div>
          
          <div className="flex items-center justify-between mb-6 p-3 rounded-xl bg-stone-50">
            <div><p style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 600 }}>SAISON IDÉALE</p><p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)" }}>{r.bestTime as string}</p></div>
            <div><p style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 600 }}>BUDGET MOYEN</p><p style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-gold)" }}>{r.budgetEstimate as string}</p></div>
          </div>
          
          <button 
            onClick={() => { 
              setCurrentTrip({ id: Date.now().toString(), destination: r.destination as string, country: r.country as string, emoji: "✈️", dates: "À définir", buddy: MOCK_PROFILES[0], status: "planning", wallet: { total: 1000, spent: 0, currency: "€", expenses: [] }, journal: [], checklist: DEFAULT_CHECKLIST }); 
              setSerendipityResult(null); 
              setSerendipityStep(0); 
            }} 
            className="btn-primary w-full py-3.5"
          >
            Créer ce voyage 🚀
          </button>
          <button onClick={() => { setSerendipityResult(null); setSerendipityStep(0); }} className="btn-ghost w-full mt-2 py-3" style={{ fontSize: 12 }}>Recommencer</button>
        </motion.div>
      );
    }

    if (serendipityStep > 0) {
      return (
        <div className="px-5 pt-6 pb-20 text-left">
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => setSerendipityStep((s) => Math.max(0, s - 1))} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-[#E8E2DD] text-[#6E645E]"><ChevronLeft size={20} /></button>
            <div>
              <h1 className="font-display text-xl font-bold" style={{ color: "var(--text-primary)" }}>Destinations Mystères</h1>
              <div className="flex gap-1 mt-2">{[1, 2, 3].map((s) => <div key={s} style={{ width: 24, height: 3, borderRadius: 2, background: serendipityStep >= s ? "var(--accent-gold)" : "var(--border)" }} />)}</div>
            </div>
          </div>

          {serendipityStep === 1 && (
            <div className="card p-8 bg-white shadow-xl border-none animate-fadeInUp">
              <div className="w-14 h-14 rounded-2xl bg-[#D97706]/10 flex items-center justify-center mb-6">
                <Wallet size={28} className="text-[#D97706]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#1E1B18] mb-2">Commençons par le budget</h3>
              <p className="text-sm text-[#57534E] mb-8">Quel investissement souhaitez-vous dédier à cette aventure ?</p>
              <div className="space-y-4">
                {[
                  { label: "Économique", range: "< 500€", icon: "🎒" },
                  { label: "Moyen", range: "500€ - 1200€", icon: "🏨" },
                  { label: "Premium", range: "> 1200€", icon: "✨" }
                ].map((b) => (
                  <button 
                    key={b.label} 
                    onClick={() => { setSParams({ ...sParams, budget: b.label }); setSerendipityStep(2); }} 
                    className="w-full text-left p-5 rounded-2xl border-2 border-[#F1EFED] hover:border-[#EA580C] hover:bg-[#FAF8F5] transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="text-2xl">{b.icon}</span>
                        <div>
                          <p className="font-bold text-[#1E1B18]">{b.label}</p>
                          <p className="text-xs text-[#8B8680]">{b.range}</p>
                        </div>
                      </div>
                      <ArrowRight size={18} className="text-stone-300 group-hover:text-[#EA580C] group-hover:translate-x-1 transition-all" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {serendipityStep === 2 && (
            <div className="card p-8 bg-white shadow-xl border-none animate-fadeInUp">
              <div className="w-14 h-14 rounded-2xl bg-[#0D9488]/10 flex items-center justify-center mb-6">
                <Clock size={28} className="text-[#0D9488]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#1E1B18] mb-2">Quelle est la durée ?</h3>
              <p className="text-sm text-[#57534E] mb-8">Combien de temps souhaitez-vous vous évader ?</p>
              <div className="space-y-4">
                {[
                  { label: "Week-end", detail: "2-3 jours", icon: "⚡" },
                  { label: "Une semaine", detail: "7 jours", icon: "🗓️" },
                  { label: "Long séjour", detail: "+10 jours", icon: "🌎" }
                ].map((d) => (
                  <button 
                    key={d.label} 
                    onClick={() => { setSParams({ ...sParams, duration: d.label }); setSerendipityStep(3); }} 
                    className="w-full text-left p-5 rounded-2xl border-2 border-[#F1EFED] hover:border-[#0D9488] hover:bg-[#FAF8F5] transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="text-2xl">{d.icon}</span>
                        <div>
                          <p className="font-bold text-[#1E1B18]">{d.label}</p>
                          <p className="text-xs text-[#8B8680]">{d.detail}</p>
                        </div>
                      </div>
                      <ArrowRight size={18} className="text-stone-300 group-hover:text-[#0D9488] group-hover:translate-x-1 transition-all" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {serendipityStep === 3 && (
            <div className="card p-8 bg-white shadow-xl border-none animate-fadeInUp">
              <div className="w-14 h-14 rounded-2xl bg-[#EA580C]/10 flex items-center justify-center mb-6">
                <Sparkles size={28} className="text-[#EA580C]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#1E1B18] mb-2">L'ambiance du voyage</h3>
              <p className="text-sm text-[#57534E] mb-8">Choisissez l'énergie qui vous appelle aujourd'hui.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SERENDIPITY_VIBES.map((v) => (
                  <button 
                    key={v.key} 
                    onClick={() => { setSParams({ ...sParams, vibe: v.key }); }} 
                    className={`relative rounded-3xl overflow-hidden aspect-[4/5] transition-all duration-500 ${sParams.vibe === v.key ? "ring-4 ring-[#EA580C] scale-95" : "hover:scale-105"}`}
                  >
                    <img src={v.img} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-left">
                      <p className="text-white font-bold text-sm leading-tight">{v.label}</p>
                    </div>
                    {sParams.vibe === v.key && (
                      <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-[#EA580C] flex items-center justify-center shadow-lg">
                        <CheckCircle size={14} className="text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
              <button 
                onClick={startSerendipity} 
                disabled={serendipityLoading || !sParams.vibe} 
                className="btn-primary w-full mt-8 py-4 shadow-xl shadow-orange-500/20"
              >
                {serendipityLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader size={18} className="animate-spin" />
                    <span>Calcul de votre destination...</span>
                  </div>
                ) : (
                  "Révéler ma destination mystère"
                )}
              </button>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="px-5 pt-6 pb-20 text-center max-w-sm mx-auto">
        <div className="my-10">
          <div className="w-16 h-16 rounded-2xl bg-[#DD5E46]/10 flex items-center justify-center mx-auto mb-6">
            <Plane size={32} className="text-[#DD5E46]" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#2D2621]">Aucun voyage en cours</h2>
          <p className="text-sm text-[#6E645E] mt-3 leading-relaxed">
            Créez votre projet de voyage à deux, ou laissez-vous surprendre par notre algorithme de recommandation.
          </p>
        </div>

        <div className="space-y-3">
          <button onClick={() => setShowCreateTrip(true)} className="btn-primary w-full py-3.5">Organiser un voyage</button>
          <button 
            onClick={() => canSerendipity ? setSerendipityStep(1) : showSerendipityModal()} 
            className="btn-ghost w-full py-3.5 bg-white border-[#E8E2DD]"
          >
            Mode Destination Mystère
          </button>
        </div>

        {/* Create trip dialog popup */}
        <AnimatePresence>
          {showCreateTrip && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCreateTrip(false)} style={{ position: "fixed", inset: 0, background: "rgba(45,38,33,0.4)", backdropFilter: "blur(4px)", zIndex: 100 }} />
              <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="card p-5 bg-white" style={{ position: "fixed", top: "max(72px, 12%)", left: "5%", right: "5%", zIndex: 200, maxWidth: 420, margin: "auto", maxHeight: "80vh", overflowY: "auto" }}>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-display text-lg font-bold text-[#2D2621]">Nouveau voyage</h3>
                  <button onClick={() => setShowCreateTrip(false)} className="text-stone-400" style={{ background: "none", border: "none" }}><X size={18} /></button>
                </div>
                <form onSubmit={handleCreateTrip} className="space-y-3.5 text-left">
                  <div>
                    <label className="block text-xs font-semibold text-[#6E645E] mb-1">Destination</label>
                    <input className="input-field" placeholder="Ex: Marrakech, Islande, Tokyo" value={tripForm.destination} onChange={(e) => setTripForm({ ...tripForm, destination: e.target.value })} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6E645E] mb-1">Dates de voyage</label>
                    <input className="input-field" placeholder="Ex: Du 15 au 22 Juillet" value={tripForm.dates} onChange={(e) => setTripForm({ ...tripForm, dates: e.target.value })} required />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div style={{ flex: 1 }}>
                      <label className="block text-xs font-semibold text-[#6E645E] mb-1">Budget (EUR)</label>
                      <input className="input-field" type="number" placeholder="Ex: 800" value={tripForm.budget} onChange={(e) => setTripForm({ ...tripForm, budget: e.target.value })} />
                    </div>
                    <div style={{ flex: 1.2 }}>
                      <label className="block text-xs font-semibold text-[#6E645E] mb-1">Co-voyageur</label>
                      <select className="input-field" value={tripForm.buddyId} onChange={(e) => setTripForm({ ...tripForm, buddyId: e.target.value })} style={{ padding: "10px" }}>
                        <option value="">Solo</option>
                        {matches.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn-primary w-full mt-4 py-3">Créer le projet</button>
                </form>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Active Trip rendering
  return (
    <div className="px-5 pt-6 pb-20 text-left">
      <div className="flex items-center justify-between mb-5">
        <div>
          <span style={{ fontSize: 11, color: "var(--accent-coral)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Voyage Planifié</span>
          <h1 className="font-display text-2xl font-bold" style={{ color: "var(--text-primary)", marginTop: 2 }}>
            {activeTrip.destination}
          </h1>
        </div>
        <button 
          onClick={() => { setCurrentTrip(null); addToast({ type: "info", message: "Projet réinitialisé." }); }} 
          className="btn-ghost" 
          style={{ padding: "5px 12px", fontSize: 11, borderRadius: 10, borderColor: "var(--border)" }}
        >
          Annuler
        </button>
      </div>

      {/* Info card */}
      <div className="card p-4 mb-6 bg-white flex items-center justify-between">
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>{activeTrip.dates}</p>
          <p style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 2 }}>
            Binôme : <span className="font-semibold text-stone-700">{activeTrip.buddy?.name || "Solo"}</span>
          </p>
        </div>
        <span className="tag" style={{ fontSize: 10, padding: "3px 10px", borderRadius: 8, background: "rgba(16,126,116,0.08)", border: "1px solid rgba(16,126,116,0.18)", color: "var(--accent-teal)" }}>
          PLANIFICATION
        </span>
      </div>

      {/* Feature Sections Buttons Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        {SECTIONS.map((sec) => {
          const Icon = sec.icon;
          const isSelected = activeSection === sec.id;
          return (
            <button 
              key={sec.id} 
              onClick={() => setActiveSection(isSelected ? null : sec.id)}
              className="card p-3 flex flex-col items-center gap-2 text-center bg-white"
              style={{ 
                border: isSelected ? `2px solid ${sec.color}` : "1px solid var(--border-light)",
                boxShadow: isSelected ? "var(--shadow-md)" : "var(--shadow-sm)"
              }}
            >
              <div 
                className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm"
                style={{ background: isSelected ? `${sec.color}15` : "var(--bg-secondary)" }}
              >
                <Icon size={18} style={{ color: isSelected ? sec.color : "var(--text-secondary)" }} />
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: isSelected ? "var(--text-primary)" : "var(--text-secondary)" }}>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION CONTENT PANEL */}

      {/* 1. ITINERARY */}
      <AnimatePresence>
        {activeSection === "itinerary" && (
          <motion.div className="card p-5 mb-5 bg-white animate-fadeInUp">
            <div className="flex justify-between items-center mb-4 pb-3" style={{ borderBottom: "1px solid var(--border-light)" }}>
              <div className="flex items-center gap-1.5">
                <Map size={16} className="text-[#C28830]" />
                <h3 style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 14 }}>Itinéraire IA</h3>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                {itinerary && <button onClick={printItinerary} className="btn-ghost" style={{ padding: "4px 10px", borderRadius: 8, fontSize: 11, display: "flex", alignItems: "center", gap: 3, borderColor: "var(--border)" }}><Printer size={12} /> Exporter</button>}
                <button onClick={generateItinerary} disabled={loadingItinerary} className="btn-primary" style={{ padding: "6px 12px", fontSize: 11, borderRadius: 8, display: "flex", alignItems: "center", gap: 4 }}>
                  {loadingItinerary ? <Loader size={12} className="animate-spin" /> : <Sparkles size={12} />} Générer
                </button>
              </div>
            </div>
            {!itinerary && !loadingItinerary && <div className="text-center py-6"><p style={{ color: "var(--text-secondary)", fontSize: 13 }}>Cliquez pour générer un itinéraire collaboratif de 3 jours ajusté à vos deux profils.</p></div>}
            {loadingItinerary && <div className="flex justify-center py-6"><LoadingSpinner size="md" text="Génération de votre voyage idéal..." /></div>}
            
            {itinerary && (
              <div className="space-y-6 pt-2">
                <div className="text-center mb-8">
                  <h4 className="font-display text-2xl font-bold text-[#1E1B18] mb-2">{itinerary.title}</h4>
                  <div className="w-12 h-1 bg-[#EA580C] mx-auto rounded-full" />
                </div>

                {itinerary.days?.map((day: any) => (
                  <div key={day.day} className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#1E1B18] text-white flex items-center justify-center font-bold text-sm">
                        {day.day}
                      </div>
                      <h5 className="font-bold text-[#1E1B18] text-base">{day.theme}</h5>
                    </div>
                    
                    <div className="grid gap-3 ml-5 pl-8 border-l-2 border-[#F5F0EB]">
                      {(["morning", "afternoon", "evening"] as const).map((period) => {
                        const icons = { morning: Sunrise, afternoon: Sun, evening: Moon };
                        const labels = { morning: "Matin", afternoon: "Après-midi", evening: "Soirée" };
                        const Icon = icons[period];
                        const slot = day[period];
                        return (
                          <div key={period} className="relative group">
                            <div className="absolute -left-[41px] top-1 w-4 h-4 rounded-full bg-white border-2 border-[#EA580C] z-10" />
                            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7E5E4] group-hover:shadow-md transition-shadow">
                              <div className="flex items-center gap-2 mb-2">
                                <Icon size={14} className="text-[#D97706]" />
                                <span className="text-[10px] font-bold text-[#8B8680] uppercase tracking-wider">{labels[period]}</span>
                              </div>
                              <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{slot.activity}</p>
                              <div className="flex items-center gap-1.5 mt-1">
                                <MapPin size={12} className="text-[#EA580C]" />
                                <p style={{ fontSize: 12, color: "#EA580C", fontWeight: 600 }}>{slot.place}</p>
                              </div>
                              <div className="mt-3 p-3 rounded-xl bg-white border border-[#F1EFED] flex items-start gap-2">
                                <Lightbulb size={14} className="text-[#D97706] flex-shrink-0 mt-0.5" />
                                <p style={{ fontSize: 11, color: "var(--text-secondary)", fontStyle: "italic", lineHeight: 1.4 }}>{slot.tip}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
                
                {itinerary.best_tips && (
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-[#1E1B18] to-[#3D3834] text-white mt-8">
                    <div className="flex items-center gap-2 mb-4">
                      <Star size={18} className="text-[#D97706] fill-[#D97706]" />
                      <h5 className="font-bold text-base">Le conseil de l'expert TravelMate</h5>
                    </div>
                    <div className="space-y-3">
                      {itinerary.best_tips.map((t: string, i: number) => (
                        <div key={i} className="flex gap-3">
                          <CheckCircle size={14} className="text-[#0D9488] flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-white/80 leading-relaxed">{t}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F5F0EB] border border-[#E7E5E4]">
                  <span className="text-xs font-bold text-[#57534E]">ESTIMATION BUDGET</span>
                  <span className="text-sm font-bold text-[#1E1B18]">{itinerary.budget_estimate}</span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. PORTFOLIO / WALLET */}
      <AnimatePresence>
        {activeSection === "wallet" && (
          <motion.div className="card p-5 mb-5 bg-white animate-fadeInUp">
            <h3 style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 14, marginBottom: 12, display: "flex", alignItems: "center", gap: 1.5 }}>
              <Wallet size={16} className="text-[#107E74]" /> Portefeuille partagé
            </h3>
            
            <div className="card p-4 mb-4 bg-teal-50/50 border-[#107E74]/15">
              <div className="flex items-center justify-between mb-2">
                <div><p style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>BUDGET DÉFINI</p><p className="font-display text-2xl font-bold" style={{ color: "var(--accent-teal)" }}>{wallet.currency}{wallet.total}</p></div>
                <div className="text-right"><p style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>SOLDE</p><p className="font-display text-xl font-bold" style={{ color: wallet.total - wallet.spent > 100 ? "var(--accent-teal)" : "var(--accent-coral)" }}>{wallet.currency}{wallet.total - wallet.spent}</p></div>
              </div>
              <div className="progress-bar"><div style={{ height: "100%", background: "var(--accent-teal)", borderRadius: 4, width: `${Math.min(100, (wallet.spent / wallet.total) * 100)}%`, transition: "width 0.4s ease" }} /></div>
              <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6, fontWeight: 500 }}>Dépenses : {wallet.currency}{wallet.spent} sur {wallet.currency}{wallet.total}</p>
            </div>

            {/* Expenses breakdown */}
            <div className="space-y-3 mb-6">
              <p style={{ fontSize: 11, fontWeight: 800, color: "var(--text-muted)", letterSpacing: "0.05em" }}>DÉPENSES DU SÉJOUR</p>
              {wallet.expenses.length === 0 ? (
                <div className="py-8 text-center border-2 border-dashed border-[#F1EFED] rounded-2xl">
                  <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Aucune dépense pour le moment.</p>
                </div>
              ) : (
                wallet.expenses.map((e) => (
                  <div key={e.id} className="flex justify-between items-center p-4 rounded-2xl bg-white border border-[#E7E5E4] shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F5F0EB] flex items-center justify-center">
                        <span className="text-lg">
                          {e.category === "nourriture" ? "🍴" : e.category === "transport" ? "🚕" : e.category === "hebergement" ? "🏨" : "✨"}
                        </span>
                      </div>
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{e.label}</p>
                        <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 1 }}>{e.paidBy} {e.split && "· Partagé"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span style={{ fontSize: 15, fontWeight: 800, color: "#EA580C" }}>-{wallet.currency}{e.amount}</span>
                      <button onClick={() => deleteExpense(e.id, e.amount)} className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-300 hover:text-red-500 hover:bg-red-50 transition-all"><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add expense form */}
            <div className="space-y-3 p-4 rounded-xl bg-stone-50 border border-stone-100">
              <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-primary)" }}>Ajouter une dépense</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input className="input-field" placeholder="Objet (ex: Taxi, Resto)" value={newExpense.label} onChange={(e) => setNewExpense({ ...newExpense, label: e.target.value })} style={{ padding: "10px" }} />
                <input className="input-field" type="number" placeholder="Montant" value={newExpense.amount} onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })} style={{ padding: "10px", width: 90 }} />
              </div>
              <div className="flex gap-2">
                <select className="input-field" value={newExpense.category} onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })} style={{ padding: "10px", flex: 1 }}>
                  <option value="transport">Bus / Taxi</option>
                  <option value="hebergement">Hôtel / Riad</option>
                  <option value="nourriture">Restauration</option>
                  <option value="activite">Activité</option>
                  <option value="autre">Autre</option>
                </select>
                <button onClick={addExpense} className="btn-primary" style={{ padding: "10px 16px", borderRadius: 12 }}><Plus size={15} /></button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. CHECKLIST */}
      <AnimatePresence>
        {activeSection === "checklist" && (
          <motion.div className="card p-5 mb-5 bg-white animate-fadeInUp">
            <h3 style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 14, marginBottom: 12, display: "flex", alignItems: "center", gap: 1.5 }}>
              <CheckSquare size={16} className="text-[#a78bfa]" /> Checklist de voyage
            </h3>
            
            <div className="space-y-2.5 max-h-60 overflow-y-auto mb-4 pr-1">
              {checklist.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => toggleChecklist(item.id)}
                  className="flex items-center gap-3 p-2.5 rounded-xl border border-stone-100 hover:bg-[#FAF8F6] transition cursor-pointer"
                >
                  {item.done ? (
                    <CheckCircle size={18} className="text-[#107E74] flex-shrink-0" />
                  ) : (
                    <Square size={18} className="text-stone-300 flex-shrink-0" />
                  )}
                  <span style={{ fontSize: 13, textDecoration: item.done ? "line-through" : "none", color: item.done ? "var(--text-muted)" : "var(--text-primary)", fontWeight: 500 }}>
                    {item.label}
                  </span>
                  <span className="tag" style={{ fontSize: 9, padding: "1px 6px", borderRadius: 6, marginLeft: "auto", background: "var(--bg-secondary)", border: "none", color: "var(--text-secondary)" }}>{item.category}</span>
                </div>
              ))}
            </div>

            {/* Quick add */}
            <div className="flex gap-2">
              <input 
                className="input-field" 
                placeholder="Nouvelle tâche..." 
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    addChecklistItem((e.target as HTMLInputElement).value, "Perso");
                    (e.target as HTMLInputElement).value = "";
                  }
                }}
                style={{ padding: "10px" }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. AIRPORT */}
      <AnimatePresence>
        {activeSection === "airport" && (
          <motion.div className="card p-5 mb-5 bg-white animate-fadeInUp">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-1.5">
                <Plane size={16} className="text-[#DD5E46]" />
                <h3 style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 14 }}>Terminal & Aéroport</h3>
              </div>
              <select className="input-field" value={selectedAirport} onChange={(e: any) => setSelectedAirport(e.target.value)} style={{ width: 90, padding: "5px 8px", fontSize: 11, borderRadius: 8 }}>
                <option value="CDG">CDG</option>
                <option value="AMS">AMS</option>
                <option value="DXB">DXB</option>
              </select>
            </div>

            {/* Flight info */}
            <div className="card p-4 mb-4 bg-orange-50/50 border-[#DD5E46]/10 flex items-center justify-between">
              <div>
                <p style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 700 }}>PROCHAIN VOL</p>
                <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", marginTop: 2 }}>{selectedAirport} → Marrakech</p>
                <p style={{ fontSize: 11, color: "var(--text-secondary)" }}>Terminal 2E · Porte K32</p>
              </div>
              <div className="text-right">
                <p style={{ fontSize: 10, color: "var(--accent-coral)", fontWeight: 700 }}>EMBARQUEMENT</p>
                <p style={{ fontSize: 14, fontWeight: 700, color: "var(--accent-coral)", marginTop: 2 }}>14:35</p>
                <p style={{ fontSize: 11, color: "var(--text-muted)" }}>À l'heure</p>
              </div>
            </div>

            {/* Airport zones/status */}
            <div className="space-y-2.5">
              <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)" }}>ÉTAT DES ZONES</p>
              {AIRPORT_DATA[selectedAirport]?.zones.map((zone: any) => (
                <div key={zone.id} className="p-3 rounded-xl border border-stone-100 bg-stone-50">
                  <div className="flex justify-between items-center mb-1">
                    <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>{zone.label}</p>
                    <span style={{ fontSize: 11, color: zone.statusColor, fontWeight: 700 }}>{zone.status}</span>
                  </div>
                  <p style={{ fontSize: 11, color: "var(--text-secondary)" }}>{zone.detail}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. SOS BUTTON */}
      <AnimatePresence>
        {activeSection === "sos" && (
          <motion.div className="card p-5 mb-5 bg-white text-center animate-fadeInUp">
            <h3 style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 14, marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 1.5 }}>
              <Shield size={16} className="text-[#ff6b6b]" /> Bouton de Secours SOS
            </h3>

            {!sosActive ? (
              <div className="py-4">
                <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20, lineHeight: 1.5 }} className="max-w-xs mx-auto">
                  Maintenez le bouton enfoncé pendant 3 secondes pour lancer une alerte SOS à vos contacts d'urgence.
                </p>
                
                <div className="relative w-40 h-40 mx-auto mb-8 flex items-center justify-center">
                  {/* Pulsing rings */}
                  <motion.div 
                    className="absolute inset-0 rounded-full bg-[#EA580C]/20"
                    animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <motion.div 
                    className="absolute inset-2 rounded-full bg-[#EA580C]/10"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.8, 0, 0.8] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                  />
                  
                  {/* Progress Ring */}
                  <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                    <circle cx="80" cy="80" r="72" stroke="var(--bg-secondary)" strokeWidth="8" fill="none" />
                    <circle 
                      cx="80" cy="80" r="72" 
                      stroke="#EA580C" strokeWidth="8" fill="none" 
                      strokeDasharray="452" 
                      strokeDashoffset={452 - (452 * sosProgress) / 100} 
                      style={{ transition: "stroke-dashoffset 0.1s linear" }} 
                      strokeLinecap="round"
                    />
                  </svg>
                  
                  <button 
                    onMouseDown={startSOS}
                    onMouseUp={stopSOS}
                    onMouseLeave={stopSOS}
                    onTouchStart={startSOS}
                    onTouchEnd={stopSOS}
                    className="w-32 h-32 rounded-full flex flex-col items-center justify-center text-white font-bold select-none cursor-pointer shadow-2xl relative z-10"
                    style={{ 
                      background: "linear-gradient(135deg, #EA580C, #D97706)", 
                      border: "4px solid white",
                      boxShadow: "0 0 20px rgba(234, 88, 12, 0.4)"
                    }}
                  >
                    <Shield size={32} className="mb-1" />
                    <span style={{ fontSize: 18, letterSpacing: "0.05em" }}>SOS</span>
                  </button>
                </div>
                <p style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>{sosHolding ? "Lancement en cours..." : "Maintenir pour activer"}</p>
              </div>
            ) : (
              <div className="py-4 bg-red-50 border border-red-200 rounded-2xl p-4">
                <AlertTriangle size={32} className="mx-auto text-red-500 mb-2 animate-bounce" />
                <h4 style={{ fontWeight: 800, color: "#e63946", fontSize: 16 }}>ALERTE SOS INITIÉE</h4>
                <p style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 6, lineHeight: 1.5 }} className="max-w-xs mx-auto">
                  Alerte envoyée par SMS. Vos coordonnées GPS ont été partagées avec Maman et Thomas D.
                </p>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#e63946", margin: "14px 0" }}>00:{sosCountdown < 10 ? `0${sosCountdown}` : sosCountdown}</div>
                <button onClick={cancelSOS} className="btn-primary w-full py-3 bg-red-500 hover:bg-red-600" style={{ boxShadow: "none" }}>Désactiver l'alerte</button>
              </div>
            )}

            {/* Emergency contacts list */}
            <div className="mt-6 pt-4 text-left" style={{ borderTop: "1px solid var(--border-light)" }}>
              <div className="flex justify-between items-center mb-3">
                <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)" }}>CONTACTS D'URGENCE</p>
                <button onClick={() => setShowAddContact(true)} className="text-[#107E74] font-bold text-xs" style={{ background: "none", border: "none", cursor: "pointer" }}>+ Ajouter</button>
              </div>
              
              <div className="space-y-2">
                {contacts.map((c) => (
                  <div key={c.id} className="flex justify-between items-center p-2.5 rounded-xl bg-stone-50 border border-stone-100">
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>{c.name}</p>
                      <p style={{ fontSize: 10, color: "var(--text-muted)" }}>{c.relation} · {c.phone}</p>
                    </div>
                    <span style={{ fontSize: 10, color: "var(--accent-teal)", fontWeight: 700 }}>SMS ACTIF</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6. JOURNAL */}
      <AnimatePresence>
        {activeSection === "journal" && (
          <motion.div className="card p-5 mb-5 bg-white animate-fadeInUp">
            <h3 style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 14, marginBottom: 12, display: "flex", alignItems: "center", gap: 1.5 }}>
              <BookOpen size={16} className="text-stone-400" /> Journal de Voyage
            </h3>
            
            {/* Input field */}
            <div className="mb-4">
              <textarea 
                className="input-field" 
                placeholder="Racontez votre journée, notez une bonne adresse..." 
                value={journalText} 
                onChange={(e) => setJournalText(e.target.value)} 
                rows={3} 
                style={{ resize: "none", marginBottom: 8 }} 
              />
              <button onClick={addJournalEntry} className="btn-primary w-full py-2.5" style={{ fontSize: 12 }}>Ajouter une note</button>
            </div>

            {/* List */}
            <div className="space-y-3.5 max-h-60 overflow-y-auto">
              {journal.length === 0 ? (
                <p style={{ fontSize: 12, color: "var(--text-muted)", fontStyle: "italic", textAlign: "center", padding: "16px 0" }}>Notez vos souvenirs partagés ici.</p>
              ) : (
                journal.map((j) => (
                  <div key={j.id} className="p-3.5 rounded-xl border border-stone-100 bg-stone-50">
                    <div className="flex justify-between items-center mb-1.5">
                      <span style={{ fontSize: 11, fontWeight: 700, color: "var(--accent-coral)" }}>{j.author}</span>
                      <span style={{ fontSize: 10, color: "var(--text-muted)" }}>{j.date}</span>
                    </div>
                    <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.4 }}>{j.text}</p>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
