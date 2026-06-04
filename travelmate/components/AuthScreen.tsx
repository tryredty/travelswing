"use client";
import { useState } from "react";
import { 
  Users, 
  Shield, 
  Globe, 
  Compass, 
  Heart, 
  Zap, 
  Check, 
  Star, 
  MessageSquare, 
  ArrowRight, 
  CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

const DEMO_USERS = [
  { 
    id: 2, 
    name: "Sofia Martinez", 
    email: "sofia@demo.com", 
    age: 26, 
    avatar: "SM", 
    nationality: "🇪🇸", 
    style: ["Gastronomie", "Culture", "Photo"], 
    destinations: ["Maroc", "Japon", "Pérou"], 
    dna: { adventure: 65, culture: 90, comfort: 70, social: 85 }, 
    verified: true, 
    verificationLevel: 3,
    bio: "Amoureuse des saveurs locales et des couchers de soleil. Je cherche quelqu'un pour explorer Marrakech !", 
    trips: 14,
    countries: 18,
    subscription: "explorer",
    points: 2340
  },
  { 
    id: 3, 
    name: "Lucas Petit", 
    email: "lucas@demo.com", 
    age: 31, 
    avatar: "LP", 
    nationality: "🇫🇷", 
    style: ["Aventure", "Nature", "Photo"], 
    destinations: ["Islande", "Patagonie", "Népal"], 
    dna: { adventure: 95, culture: 60, comfort: 40, social: 70 }, 
    verified: true, 
    verificationLevel: 3,
    bio: "Randonneur passionné. Je cherche des compagnons pour chasser le soleil de minuit en Islande.", 
    trips: 22,
    countries: 29,
    subscription: "nomad",
    points: 3100
  },
];

const LANDING_PROFILES = [
  { name: "Sofia M.", age: 26, match: 92, dest: "Marrakech", style: "Gastronomie", flag: "🇪🇸", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&q=80" },
  { name: "Lucas P.", age: 31, match: 78, dest: "Reykjavik", style: "Aventure", flag: "🇫🇷", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80" },
  { name: "Yuki T.", age: 24, match: 85, dest: "Paris", style: "Culture", flag: "🇯🇵", img: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&q=80" }
];

const TESTIMONIALS = [
  { quote: "Grâce à TravelMate, j'ai rencontré Sofia pour partir en Islande. Notre complicité était telle qu'on planifie déjà notre prochain voyage au Pérou !", author: "Sarah, 28 ans", avatar: "S" },
  { quote: "Le matching de Voyage DNA est bluffant. J'ai trouvé un compagnon avec exactement le même équilibre entre rando intense et chill le soir.", author: "Thomas, 33 ans", avatar: "T" }
];

const PLANS = [
  { id: "free", name: "Free", price: "0€", desc: "Pour les explorateurs occasionnels", features: ["10 swipes quotidiens", "3 correspondances actives", "1 itinéraire IA par mois", "Messagerie de base"], cta: "Commencer gratuitement", active: false },
  { id: "explorer", name: "Explorer", price: "7,99€", desc: "Pour voyager plus loin", features: ["Swipes illimités", "20 correspondances actives", "5 itinéraires IA par mois", "Mode Serendipity inclus", "Recherche de vol (Flight Companion)"], cta: "Devenir Explorer", active: true },
  { id: "nomad", name: "Nomad", price: "15,99€", desc: "L'expérience globe-trotteur ultime", features: ["Itinéraires IA illimités", "Qui est en ligne à destination", "Filtres avancés & locaux en priorité", "Badges et Passport Premium", "Support VIP 24/7"], cta: "Rejoindre la communauté Nomad", active: false }
];

export default function AuthScreen({ onAuth }: { onAuth: (u: any) => void }) {
  const [mode, setMode] = useState<"landing" | "login" | "signup" | "dna">("landing");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [dnaStep, setDnaStep] = useState(0);
  const [dnaAnswers, setDnaAnswers] = useState<number[]>([]);
  const [newUser, setNewUser] = useState<any>(null);
  const [previewLiked, setPreviewLiked] = useState<Record<number, boolean>>({});

  const dnaQuestions = [
    { 
      q: "Parlons de votre style de voyage... Comment imaginez-vous votre journée idéale ?", 
      a: [
        { text: "Un itinéraire précis, optimisé pour ne rien rater", type: "comfort" },
        { text: "Une base solide, mais avec de la place pour l'imprévu", type: "balanced" },
        { text: "Aucun plan, je me laisse porter par mes rencontres", type: "adventure" }
      ],
      icon: <Compass className="text-[#EA580C]" size={20} />
    },
    { 
      q: "Côté repos, quel est votre sanctuaire après une longue journée ?", 
      a: [
        { text: "Un hôtel de charme avec un confort irréprochable", type: "comfort" },
        { text: "Une auberge vivante pour rencontrer du monde", type: "social" },
        { text: "Un logement local pour une immersion authentique", type: "culture" }
      ],
      icon: <Heart className="text-[#EA580C]" size={20} />
    },
    { 
      q: "Qu'est-ce qui fait battre votre cœur de voyageur ?", 
      a: [
        { text: "Découvrir l'histoire et les musées iconiques", type: "culture" },
        { text: "Relever des défis sportifs et vivre l'aventure", type: "adventure" },
        { text: "Partager des moments simples avec les locaux", type: "social" }
      ],
      icon: <Star className="text-[#EA580C]" size={20} />
    },
    { 
      q: "Enfin, quel rythme vous permet de vraiment déconnecter ?", 
      a: [
        { text: "Prendre mon temps, une seule région en profondeur", type: "balanced" },
        { text: "Un rythme soutenu pour voir un maximum de paysages", type: "adventure" },
        { text: "Un équilibre entre visites et pure détente", type: "comfort" }
      ],
      icon: <Zap className="text-[#EA580C]" size={20} />
    },
  ];

  const handleLogin = (e: any) => {
    e.preventDefault();
    const found = DEMO_USERS.find(u => u.email === form.email.toLowerCase());
    if (found) {
      onAuth(found);
    } else {
      // Create user if not matching demo email
      onAuth({
        id: Date.now(),
        name: form.email.split("@")[0],
        email: form.email,
        age: 27,
        avatar: "U",
        nationality: "🇫🇷",
        style: ["Aventure", "Culture"],
        destinations: ["Maroc"],
        dna: { adventure: 50, culture: 50, comfort: 50, social: 50 },
        verified: false,
        trips: 0,
        countries: 1,
        subscription: "free",
        points: 100
      });
    }
  };

  const handleSignup = (e: any) => {
    e.preventDefault();
    const user = { 
      id: Date.now(), 
      name: form.name, 
      email: form.email, 
      age: 26, 
      avatar: form.name.slice(0, 2).toUpperCase(), 
      nationality: "🇫🇷", 
      style: [], 
      destinations: [], 
      dna: { adventure: 0, culture: 0, comfort: 0, social: 0 }, 
      verified: false, 
      trips: 0, 
      countries: 1,
      subscription: "free",
      points: 100
    };
    setNewUser(user);
    setMode("dna");
  };

  const handleDNA = (idx: number) => {
    const answers = [...dnaAnswers, idx];
    setDnaAnswers(answers);
    if (dnaStep < dnaQuestions.length - 1) {
      setDnaStep(dnaStep + 1);
    } else {
      // Calculate DNA based on answers
      const dna = {
        adventure: answers.filter((aIdx, qIdx) => dnaQuestions[qIdx].a[aIdx].type === "adventure").length * 25 + 40,
        culture: answers.filter((aIdx, qIdx) => dnaQuestions[qIdx].a[aIdx].type === "culture").length * 25 + 40,
        comfort: answers.filter((aIdx, qIdx) => dnaQuestions[qIdx].a[aIdx].type === "comfort").length * 25 + 40,
        social: answers.filter((aIdx, qIdx) => dnaQuestions[qIdx].a[aIdx].type === "social").length * 25 + 40,
      };
      onAuth({ ...newUser, dna, style: ["Culture", "Aventure"] });
    }
  };

  if (mode === "landing") {
    return (
      <div className="page-shell mesh-bg min-h-screen text-left overflow-x-hidden">
        <div className="landing-section">
          <header className="glass-panel sticky top-3 z-50 mt-3 rounded-[24px] px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg" style={{ background: "linear-gradient(135deg, var(--accent-coral), var(--accent-gold))" }}>
                <Compass size={20} />
              </div>
              <div>
                <p className="font-display text-xl font-bold tracking-tight text-[#1E1B18]">TravelMate</p>
                <p className="text-[11px] text-[#8B8680] font-medium">Travel companion SaaS</p>
              </div>
            </div>
              <div className="flex items-center gap-3">
              <button onClick={() => setMode("login")} className="hidden sm:inline-flex text-sm font-semibold text-[#57534E] hover:text-[#1E1B18] transition">Connexion</button>
              <Button variant="primary" onClick={() => setMode("signup")} className="shine" style={{ padding: "10px 18px", borderRadius: 14, fontSize: 13 }}>
                Commencer
              </Button>
            </div>
          </header>
        </div>

        <section className="landing-section pt-12 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="hero-panel">
                <div className="section-kicker mb-6">
                  <Star size={12} className="fill-[#EA580C]" />
                  Le matching de voyage intelligent
                </div>
                <h1 className="hero-title mb-6">
                  Voyagez bien accompagné, avec une expérience <span className="text-[#EA580C]">chaleureuse</span> et rassurante.
                </h1>
                <p className="hero-copy mb-8">
                  Trouvez votre co-voyageur idéal grâce à l'IA, planifiez ensemble, suivez votre budget, sécurisez vos départs et transformez chaque projet en voyage premium.
                </p>
                <div className="hero-actions">
                  <Button variant="primary" onClick={() => setMode("signup")} className="shine" style={{ minWidth: 180 }}>
                    Trouver mon binôme
                  </Button>
                  <Button variant="ghost" onClick={() => setMode("login")} style={{ minWidth: 180, background: "rgba(255,255,255,0.85)" }}>
                    Voir la démo
                  </Button>
                </div>
                <div className="hero-stat-list">
                  <div className="hero-stat">
                    <strong>Profils vérifiés</strong>
                    <p className="text-sm text-[#5A5145]">Vérification 3 niveaux</p>
                  </div>
                  <div className="hero-stat">
                    <strong>Itinéraires IA</strong>
                    <p className="text-sm text-[#5A5145]">Plans prêts en quelques secondes</p>
                  </div>
                  <div className="hero-stat">
                    <strong>SOS sécurisé</strong>
                    <p className="text-sm text-[#5A5145]">Contacts d'urgence natifs</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.95, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
              <div className="hero-visual rounded-[28px] p-6 sm:p-8 relative overflow-hidden">
                <div className="ambient-orb -top-8 right-0 h-28 w-28 bg-[#EA580C]/14" />
                <div className="relative z-10">
                  <div className="mb-6">
                    <p className="text-xs uppercase tracking-[0.18em] text-[#8B8680] mb-3">Aperçu TravelMate</p>
                    <h3 className="font-display text-2xl font-bold text-[#1B1916]">Un dashboard clair pour chaque voyage</h3>
                  </div>

                  <div className="grid gap-4">
                    <div className="feature-card p-4">
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B8680] mb-2">Compatibilité</p>
                      <p className="font-display text-3xl font-bold text-[#1B1916]">92%</p>
                      <p className="text-sm text-[#5A5145] mt-2">Marrakech • Avril</p>
                    </div>

                    <div className="feature-card p-4">
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B8680] mb-2">Prochain départ</p>
                      <p className="font-bold text-[#1B1916] mt-2">Paris → Marrakech</p>
                      <p className="text-sm text-[#5A5145] mt-2">Vol AF1073 • 14:35</p>
                      <div className="progress-bar mt-4">
                        <div className="progress-bar-fill" style={{ width: "72%" }} />
                      </div>
                    </div>

                    <div className="feature-card p-4">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-bold text-[#1B1916]">Profils suggérés</p>
                        <span className="text-xs text-[#0D9488] font-semibold">En ligne</span>
                      </div>
                      <div className="space-y-3">
                        {LANDING_PROFILES.slice(0, 2).map((p, idx) => (
                          <motion.div
                            key={p.name}
                            className="flex items-center gap-3 rounded-2xl border border-[#F1EFED] p-3 bg-[#FFFEFD]"
                            animate={{ y: [0, idx === 0 ? -3 : 3, 0] }}
                            transition={{ repeat: Infinity, duration: 4.2 + idx, ease: "easeInOut" }}
                          >
                            <img src={p.img} alt={p.name} className="w-11 h-11 rounded-2xl object-cover" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold text-[#1B1916] truncate">{p.name} {p.flag}</p>
                              <p className="text-xs text-[#8B8680] truncate">{p.dest} • {p.style}</p>
                            </div>
                            <button
                              onClick={() => setPreviewLiked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                              className="w-10 h-10 rounded-full flex items-center justify-center transition"
                              style={{
                                background: previewLiked[idx] ? "linear-gradient(135deg, var(--accent-coral), var(--accent-gold))" : "rgba(234, 88, 12, 0.1)",
                                color: previewLiked[idx] ? "white" : "var(--accent-coral)",
                              }}
                            >
                              <Heart size={15} className={previewLiked[idx] ? "fill-white" : ""} />
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="landing-section pb-6">
          <motion.div className="premium-panel rounded-[32px] p-6 sm:p-8 lg:p-10" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
              <div>
                <span className="section-kicker mb-4">
                  <Users size={12} />
                  Comment ca marche
                </span>
                <h2 className="section-title text-3xl sm:text-4xl">Une experience guidee, claire et rassurante.</h2>
              </div>
              <p className="section-copy max-w-xl">
                TravelMate transforme un simple projet en parcours accompagne: matching, organisation, verification et securite.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {[
                {
                  step: "01",
                  title: "Completez votre Voyage DNA",
                  desc: "Un onboarding conversationnel pour comprendre votre rythme, votre budget et votre style.",
                  icon: Compass,
                },
                {
                  step: "02",
                  title: "Recevez vos meilleurs profils",
                  desc: "Des suggestions expliquees, des compatibilites visibles et un chat pour valider le feeling.",
                  icon: Heart,
                },
                {
                  step: "03",
                  title: "Planifiez et partez sereinement",
                  desc: "Itineraire IA, wallet commun, flight companion, passeport digital et bouton SOS.",
                  icon: Shield,
                },
              ].map(({ step, title, desc, icon: Icon }) => (
                <Card key={step} className="hover-lift shine p-6 bg-white">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFF3EC] flex items-center justify-center">
                      <Icon size={20} className="text-[#EA580C]" />
                    </div>
                    <span className="text-xs font-black tracking-[0.18em] text-[#D97706]">{step}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#1E1B18] mb-3">{title}</h3>
                  <p className="section-copy text-sm">{desc}</p>
                </Card>
              ))}
            </div>
          </motion.div>
        </section>

        <section className="landing-section py-10">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-5 items-start">
            <motion.div className="card p-7 bg-[#FFF7EE] border border-[#F4E5D7] shadow-sm overflow-hidden relative" initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <div className="ambient-orb top-0 right-0 h-32 w-32 bg-[#EA580C]/20" />
              <p className="text-xs uppercase tracking-[0.18em] text-[#8B8680] mb-4">Trust & Safety</p>
              <h3 className="font-display text-4xl font-bold text-[#1B1916] mb-4">Des voyages chaleureux, pas risqués.</h3>
              <p className="text-sm text-[#5A5145] leading-7 mb-6">
                Passeport digital, profils vérifiés, trusted circles et alerte SOS intégrée : la confiance est au cœur de l'expérience TravelMate.
              </p>
              <div className="space-y-3 relative z-10">
                {[
                  "Vérification identité 3 niveaux",
                  "Cercle de confiance et contacts d'urgence",
                  "Passeport digital partageable",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 rounded-2xl bg-white border border-[#F1EFED] px-4 py-3 shadow-sm">
                    <CheckCircle size={16} className="text-[#0D9488]" />
                    <span className="text-sm text-[#5A5145]">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div className="grid sm:grid-cols-2 gap-4" initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              {[
                {
                  icon: Users,
                  title: "Matching explainable",
                  desc: "Comprenez la compatibilité avant de commencer la conversation.",
                },
                {
                  icon: Globe,
                  title: "Planification partagée",
                  desc: "Gérez itinéraire, budget et checklistes depuis un seul espace.",
                },
                {
                  icon: MessageSquare,
                  title: "Communication fluide",
                  desc: "Une messagerie claire et orientée vers le projet de voyage.",
                },
                {
                  icon: Zap,
                  title: "Premium activable",
                  desc: "Accédez aux outils boost, Flight Companion et Serendipity.",
                },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="feature-card p-6">
                  <div className="w-12 h-12 rounded-2xl mb-5 bg-[#F5F0EB] flex items-center justify-center">
                    <Icon size={20} className="text-[#EA580C]" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1B1916] mb-2">{title}</h3>
                  <p className="section-copy text-sm">{desc}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="landing-section py-10">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="section-kicker mb-4">
                <MessageSquare size={12} />
                Avis voyageurs
              </span>
              <h2 className="section-title text-3xl sm:text-4xl">La preuve sociale qui rassure avant l'inscription.</h2>
            </div>
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            {TESTIMONIALS.map((t, idx) => (
              <motion.div
                key={idx}
                className="card p-7 bg-white hover-lift relative overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="absolute -top-2 right-5 text-[74px] text-[#D97706]/10 font-display">"</div>
                <div className="flex items-center gap-2 mb-5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={14} className="fill-[#D97706] text-[#D97706]" />
                  ))}
                </div>
                <p className="text-[15px] text-[#57534E] leading-8 pr-4 mb-6">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-sm font-bold text-white" style={{ background: "linear-gradient(135deg, var(--accent-coral), var(--accent-gold))" }}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1E1B18]">{t.author}</p>
                    <p className="text-xs text-[#8B8680]">Voyageur TravelMate</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="landing-section py-10">
          <div className="text-center mb-8">
            <span className="section-kicker mb-4">
              <Check size={12} />
              Abonnements clairs
            </span>
            <h2 className="section-title text-3xl sm:text-4xl">Une grille tarifaire plus lisible et plus vendeuse.</h2>
            <p className="section-copy max-w-2xl mx-auto mt-4">
              Le plan gratuit permet de tester. Les plans Explorer et Nomad montrent clairement la valeur premium de TravelMate.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-5">
            {PLANS.map((plan, idx) => (
              <motion.div
                key={plan.id}
                className={`card p-7 bg-white relative overflow-hidden hover-lift ${plan.active ? "floating-card" : ""}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                style={{
                  border: plan.active ? "1.5px solid rgba(234, 88, 12, 0.3)" : "1px solid var(--border-light)",
                  boxShadow: plan.active ? "var(--shadow-xl)" : "var(--shadow-sm)",
                  background: plan.active
                    ? "linear-gradient(180deg, rgba(255,255,255,1), rgba(255,245,239,0.96))"
                    : "var(--bg-card)",
                }}
              >
                {plan.active && (
                  <div className="absolute top-4 right-4 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-white" style={{ background: "linear-gradient(135deg, var(--accent-coral), var(--accent-gold))" }}>
                    Populaire
                  </div>
                )}
                <p className="text-sm font-bold text-[#1E1B18] mb-1">{plan.name}</p>
                <p className="text-sm text-[#8B8680] mb-5">{plan.desc}</p>
                <div className="mb-6">
                  <span className="font-display text-5xl font-bold text-[#1E1B18]">{plan.price}</span>
                  {plan.price !== "0€" && <span className="text-sm text-[#8B8680]"> / mois</span>}
                </div>
                <ul className="space-y-3 mb-7">
                  {plan.features.map((feat, featIdx) => (
                    <li key={featIdx} className="flex items-start gap-3 text-sm text-[#57534E]">
                      <CheckCircle size={16} className="text-[#0D9488] flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => setMode("signup")}
                  variant={plan.active ? "primary" : "ghost"}
                  className={plan.active ? "w-full shine" : "w-full"}
                  style={{ borderRadius: 18, paddingTop: 14, paddingBottom: 14 }}
                >
                  {plan.cta}
                </Button>
              </motion.div>
            ))}
          </div>
        </section>

        <footer className="landing-section py-12 text-center">
          <div className="glass-panel rounded-[28px] px-6 py-8">
            <p className="font-display text-2xl font-bold text-[#1E1B18] mb-2">TravelMate</p>
            <p className="text-sm text-[#8B8680]">La plateforme SaaS pour trouver, verifier et organiser votre prochain voyage a deux.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-4 text-xs font-semibold text-[#57534E]">
              <button onClick={() => setMode("login")}>Connexion demo</button>
              <span>sofia@demo.com</span>
              <span>lucas@demo.com</span>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  if (mode === "dna") {
    return (
      <div className="mesh-bg min-h-screen flex flex-col items-center justify-center px-6 py-8">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-[#DD5E46]/10 flex items-center justify-center mx-auto mb-4">
              <Compass size={24} className="text-[#DD5E46]" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#2D2621]">Votre profil Voyage DNA</h2>
            <p className="mt-2 text-sm text-[#6E645E]">Répondez sincèrement à ces 4 questions pour calibrer votre matching.</p>
          </div>

          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center text-xs text-[#9C918A] mb-2">
              <span>Progression</span>
              <span>Question {dnaStep + 1} / {dnaQuestions.length}</span>
            </div>
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: `${((dnaStep + 1) / dnaQuestions.length) * 100}%` }} />
            </div>
          </div>

          <div className="card p-6 mb-6 bg-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              {dnaQuestions[dnaStep].icon}
            </div>
            <h4 className="font-bold text-base text-[#1E1B18] leading-snug mb-5 pr-8">{dnaQuestions[dnaStep].q}</h4>
            <div className="space-y-3">
              {dnaQuestions[dnaStep].a.map((answer, i) => (
                <button 
                  key={i} 
                  onClick={() => handleDNA(i)} 
                  className="w-full text-left p-4 rounded-xl border border-[#E7E5E4] transition hover:bg-[#F5F0EB] hover:border-[#EA580C]/50 text-sm text-[#1E1B18] font-medium flex items-center justify-between group"
                >
                  <span>{answer.text}</span>
                  <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 transition text-[#EA580C]" />
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-[#9C918A]">
            Ces données sont utilisées pour calculer votre taux de compatibilité avec les autres voyageurs.
          </p>
        </div>
      </div>
    );
  }

  // Auth form (Login/Signup)
  return (
    <div className="mesh-bg min-h-screen flex flex-col justify-center px-6 py-12">
      <div className="w-full max-w-sm mx-auto">
        <button 
          onClick={() => setMode("landing")} 
          className="mb-8 flex items-center gap-1.5 text-sm font-semibold text-[#6E645E] hover:text-[#2D2621] transition"
        >
          ← Retour à l'accueil
        </button>

        <div className="text-center mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#DD5E46] to-[#C28830] flex items-center justify-center mx-auto mb-4">
            <Compass size={20} className="text-white" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#2D2621]">
            {mode === "login" ? "Connexion" : "Créer un compte"}
          </h2>
          <p className="text-sm text-[#6E645E] mt-2">
            {mode === "login" ? "Ravi de vous revoir parmi nous" : "Rejoignez la communauté de co-voyage"}
          </p>
        </div>

        <form onSubmit={mode === "login" ? handleLogin : handleSignup} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold text-[#6E645E] mb-1.5">Votre prénom</label>
              <input 
                className="input-field" 
                placeholder="Ex. Sarah" 
                value={form.name} 
                onChange={e => setForm({...form, name: e.target.value})} 
                required 
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#6E645E] mb-1.5">Adresse email</label>
            <input 
              className="input-field" 
              type="email" 
              placeholder="Ex. sarah@email.com" 
              value={form.email} 
              onChange={e => setForm({...form, email: e.target.value})} 
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#6E645E] mb-1.5">Mot de passe</label>
            <input 
              className="input-field" 
              type="password" 
              placeholder="Min. 8 caractères" 
              value={form.password} 
              onChange={e => setForm({...form, password: e.target.value})} 
              required 
            />
          </div>

          <button type="submit" className="btn-primary w-full mt-4">
            {mode === "login" ? "Me connecter" : "Continuer"}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-[#6E645E]">
          {mode === "login" ? "Nouveau sur TravelMate ? " : "Déjà membre ? "}
          <button 
            onClick={() => setMode(mode === "login" ? "signup" : "login")} 
            className="text-[#DD5E46] hover:underline font-semibold"
          >
            {mode === "login" ? "Créer un compte" : "Se connecter"}
          </button>
        </div>

        {mode === "login" && (
          <div className="mt-8 card p-4 bg-[#F4EFEA]/50 border-[#E8E2DD] text-xs text-[#6E645E]">
            <p className="font-bold text-[#2D2621] mb-1">Accès Démo rapide :</p>
            <p>Utilisez <span className="font-semibold text-[#2D2621]">sofia@demo.com</span> (Explorer) ou <span className="font-semibold text-[#2D2621]">lucas@demo.com</span> (Nomad) pour vous connecter directement.</p>
          </div>
        )}
      </div>
    </div>
  );
}
