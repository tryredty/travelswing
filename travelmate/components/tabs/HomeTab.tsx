"use client";
import { Compass, Heart, Plane, Users, Shield, Globe } from "lucide-react";
import { motion } from "framer-motion";
import type { UserProfile } from "@/types";

const FEATURES = [
  {
    title: "Matching instantané",
    description: "Trouvez des co-voyageurs compatibles avec votre style et vos dates.",
    icon: Heart,
  },
  {
    title: "Planification guidée",
    description: "Créez un itinéraire IA, partagez-le et suivez votre budget.",
    icon: Compass,
  },
  {
    title: "Sécurité renforcée",
    description: "Passeport digital, SOS et cercle de confiance intégrés.",
    icon: Shield,
  },
  {
    title: "Communauté active",
    description: "Conseils, destinations tendances et profils en ligne.",
    icon: Users,
  },
];

export default function HomeTab({
  user,
  onNavigate,
}: {
  user: UserProfile;
  onNavigate?: (tab: string) => void;
}) {
  return (
    <div className="px-5 pt-6 pb-24">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#EA580C] font-bold mb-3">Tableau de bord</p>
          <h1 className="section-title text-4xl sm:text-5xl max-w-2xl">
            Votre voyages, votre communauté, vos plans — tout en un seul endroit.
          </h1>
          <p className="section-copy mt-4 max-w-2xl">
            TravelMate regroupe le matching, la planification, le budget, la messagerie et la sécurité pour que chaque départ soit préparé et serein.
          </p>
        </div>

        <div className="rounded-[28px] bg-white border border-[#F1EFED] shadow-sm px-5 py-4 max-w-sm">
          <p className="text-xs uppercase tracking-[0.18em] text-[#8B8680] mb-2">Bonjour, {user.name.split(" ")[0]} !</p>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#F5F0EB] flex items-center justify-center text-[#EA580C] font-bold text-sm">
              {user.avatar}
            </div>
            <div>
              <p className="font-semibold text-[#1E1B18]">{user.subscription === "free" ? "Explorateur" : user.subscription === "explorer" ? "Explorer" : "Nomad"}</p>
              <p className="text-sm text-[#8B8680]">Prêt à lancer votre prochaine aventure</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] mb-8">
        <motion.div
          className="card p-8 bg-white hover-lift"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex flex-col gap-6">
            <div>
              <p className="section-kicker mb-4">Fonctionnalités clés</p>
              <h2 className="text-3xl font-display font-bold text-[#1E1B18] mb-3">Ce que vous pouvez faire avec TravelMate</h2>
              <p className="section-copy max-w-xl">
                Passez d'une idée de voyage à un projet complet : trouvez un compagnon, organisez le séjour, suivez votre budget et échangez en toute confiance.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {FEATURES.map(({ title, description, icon: Icon }) => (
                <div key={title} className="rounded-[24px] border border-[#F1EFED] p-5 bg-[#FFFEFD]">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF3EC] flex items-center justify-center mb-4">
                    <Icon size={20} className="text-[#EA580C]" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#1E1B18] mb-2">{title}</h3>
                  <p className="text-sm text-[#57534E] leading-6">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          className="card p-6 bg-[#FFF7F1] border border-[#FFE4D0] hover-lift"
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <p className="section-kicker mb-4">Accès rapides</p>
          <div className="space-y-3">
            <button
              onClick={() => onNavigate?.("match")}
              className="btn-primary w-full justify-start"
              style={{ padding: "14px 18px", borderRadius: 18 }}
            >
              <Heart size={16} className="mr-3" /> Trouver un match
            </button>
            <button
              onClick={() => onNavigate?.("explore")}
              className="btn-ghost w-full justify-start"
              style={{ padding: "14px 18px", borderRadius: 18 }}
            >
              <Globe size={16} className="mr-3" /> Explorer des destinations
            </button>
            <button
              onClick={() => onNavigate?.("trip")}
              className="btn-ghost w-full justify-start"
              style={{ padding: "14px 18px", borderRadius: 18 }}
            >
              <Plane size={16} className="mr-3" /> Commencer un voyage
            </button>
          </div>
          <div className="mt-6 rounded-[24px] bg-white border border-[#F1EFED] p-4">
            <p className="text-sm font-semibold text-[#1E1B18] mb-3">Indicateurs</p>
            <div className="grid gap-3">
              <div className="flex items-center justify-between text-sm text-[#57534E]">
                <span>Matchs actifs</span>
                <span className="font-semibold text-[#1E1B18]">{user.trips + 2}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-[#57534E]">
                <span>Destinations en vue</span>
                <span className="font-semibold text-[#1E1B18]">120+</span>
              </div>
              <div className="flex items-center justify-between text-sm text-[#57534E]">
                <span>Plans disponibles</span>
                <span className="font-semibold text-[#1E1B18]">3</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.section
        className="grid gap-5 lg:grid-cols-2"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15 }}
      >
        <div className="card p-6 bg-white hover-lift">
          <p className="section-kicker mb-4">Pourquoi TravelMate</p>
          <h2 className="text-3xl font-display font-bold text-[#1E1B18] mb-4">Une page d’accueil qui montre tout ce que vous pouvez faire.</h2>
          <p className="section-copy mb-6">
            Pas seulement une destination. TravelMate combine le matching, l'organisation, la sécurité et la communauté pour rendre chaque voyage plus simple.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="mt-1 text-[#EA580C]">•</span>
              <p className="text-sm text-[#57534E]">Trouver le bon compagnon de voyage avec des profils expliqués.</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-1 text-[#EA580C]">•</span>
              <p className="text-sm text-[#57534E]">Planifier un itinéraire, gérer le budget et partager les étapes.</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-1 text-[#EA580C]">•</span>
              <p className="text-sm text-[#57534E]">Suivre les notifications, lire des conseils locaux et rester en sécurité.</p>
            </div>
          </div>
        </div>

        <div className="card p-6 bg-[#F8FAF6] border border-[#E2E8F0] hover-lift">
          <p className="section-kicker mb-4">Passez à l’action</p>
          <div className="grid gap-4">
            {[
              { label: "Voir les matches", text: "Accédez aux profils compatibles.", action: "match" },
              { label: "Explorer les destinations", text: "Recherchez des lieux et des conseils.", action: "explore" },
              { label: "Gérer le voyage", text: "Suivez les détails et le budget.", action: "trip" },
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => onNavigate?.(item.action)}
                className="w-full rounded-[22px] border border-[#E7E5E4] bg-white px-4 py-4 text-left hover:shadow-sm transition"
              >
                <p className="font-semibold text-[#1E1B18] mb-1">{item.label}</p>
                <p className="text-sm text-[#6E645E]">{item.text}</p>
              </button>
            ))}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
