"use client";
import { useState } from "react";
import { LogOut, Shield, Trophy, Globe, Zap, Star, Settings, ChevronRight } from "lucide-react";

export default function ProfileTab({ user, onLogout }: { user: any; onLogout: () => void }) {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const dnaLabels = [
    { key: "adventure", label: "Aventure", emoji: "🧗", color: "#EA580C" },
    { key: "culture", label: "Culture", emoji: "🏛️", color: "#D97706" },
    { key: "comfort", label: "Confort", emoji: "🛎️", color: "#0D9488" },
    { key: "social", label: "Social", emoji: "👥", color: "#8B5CF6" },
  ];

  const ACHIEVEMENTS = [
    { emoji: "✈️", label: "Premier vol", unlocked: true },
    { emoji: "🌍", label: "10 pays", unlocked: true },
    { emoji: "🤝", label: "5 matchs", unlocked: user.trips >= 5 },
    { emoji: "📸", label: "Explorateur", unlocked: false },
    { emoji: "🏆", label: "Top contributeur", unlocked: false },
    { emoji: "🌟", label: "Nomad élite", unlocked: false },
  ];

  const MENU_ITEMS = [
    { id: "dna", icon: "🧬", label: "Mon Voyage DNA", subtitle: "Voir ton profil de voyageur" },
    { id: "achievements", icon: "🏆", label: "Badges & Classements", subtitle: `${user.trips || 0} voyages complétés` },
    { id: "passport", icon: "📘", label: "Passport Digital", subtitle: `${user.countries || user.trips * 2 || 23} pays visités` },
    { id: "verify", icon: "✅", label: "Vérification", subtitle: user.verified ? "Identité vérifiée" : "Vérifier ton identité" },
    { id: "settings", icon: "⚙️", label: "Paramètres", subtitle: "Confidentialité, notifications" },
  ];

  return (
    <div className="px-4 pt-6 pb-24">
      {/* Header profil */}
      <div className="card p-5 mb-5" style={{background: "linear-gradient(135deg, rgba(201,169,110,0.08), rgba(232,112,90,0.04))"}}>
        <div className="flex items-start gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold" style={{background: "linear-gradient(135deg, var(--accent-gold), #b8935a)", color: "#0a0a0f"}}>
              {user.avatar}
            </div>
            {user.verified && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center" style={{background: "var(--accent-teal)", fontSize: 10}}>✓</div>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-xl font-bold" style={{color: "var(--text-primary)"}}>{user.name}</h2>
              <span>{user.nationality}</span>
            </div>
            {user.verified && <span className="badge-verified">✓ Vérifié</span>}
            <p style={{fontSize: 13, color: "var(--text-secondary)", marginTop: 6, lineHeight: 1.4}}>
              {user.bio || "Ajoute une bio pour attirer les meilleurs compagnons de voyage !"}
            </p>
            <div className="flex gap-3 mt-3">
              {(user.style || []).map((s: string) => <span key={s} className="tag" style={{fontSize: 11}}>{s}</span>)}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-4">
          {[
            { value: user.trips || 0, label: "Voyages" },
            { value: user.countries || 23, label: "Pays" },
            { value: "92%", label: "Compatibilité moy." },
          ].map(stat => (
            <div key={stat.label} className="text-center p-2 rounded-xl" style={{background: "var(--bg-secondary)"}}>
              <p className="font-display text-xl font-bold" style={{color: "var(--accent-gold)"}}>{stat.value}</p>
              <p style={{fontSize: 11, color: "var(--text-muted)"}}>{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Menu items */}
      <div className="space-y-2 mb-5">
        {MENU_ITEMS.map(item => (
          <button key={item.id} onClick={() => setActiveSection(activeSection === item.id ? null : item.id)}
            className="card w-full p-4 flex items-center gap-3 text-left" style={{cursor: "pointer"}}>
            <span style={{fontSize: 20}}>{item.icon}</span>
            <div className="flex-1">
              <p style={{fontSize: 14, fontWeight: 600, color: "var(--text-primary)"}}>{item.label}</p>
              <p style={{fontSize: 12, color: "var(--text-muted)"}}>{item.subtitle}</p>
            </div>
            <ChevronRight size={16} style={{color: "var(--text-muted)", transform: activeSection === item.id ? "rotate(90deg)" : "none", transition: "transform 0.2s"}} />
          </button>
        ))}
      </div>

      {/* Voyage DNA expanded */}
      {activeSection === "dna" && (
        <div className="card p-4 mb-4 animate-fadeInUp">
          <h3 style={{fontWeight: 700, color: "var(--text-primary)", marginBottom: 16, fontSize: 15}}>🧬 Ton Voyage DNA</h3>
          <div className="space-y-4">
            {dnaLabels.map(({ key, label, emoji, color }) => {
              const val = user.dna?.[key] || 65;
              return (
                <div key={key}>
                  <div className="flex items-center justify-between mb-1">
                    <span style={{fontSize: 13, color: "var(--text-secondary)"}}>{emoji} {label}</span>
                    <span style={{fontSize: 13, fontWeight: 700, color}}>{val}%</span>
                  </div>
                  <div className="progress-bar">
                    <div style={{height: "100%", background: color, borderRadius: 2, width: `${val}%`, transition: "width 0.5s ease"}} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="card p-3 mt-4" style={{background: "rgba(201,169,110,0.05)", borderColor: "rgba(201,169,110,0.2)"}}>
            <p style={{fontSize: 12, color: "var(--accent-gold)", fontWeight: 600, marginBottom: 4}}>🎯 Ton profil : L'Explorateur Social</p>
            <p style={{fontSize: 12, color: "var(--text-secondary)"}}>Tu adores l'aventure et rencontrer des gens. Tu t'adaptes facilement mais tu aimes un minimum de confort. Tes meilleurs matchs : Aventuriers culturels et Nomads sociaux.</p>
          </div>
        </div>
      )}

      {/* Achievements expanded */}
      {activeSection === "achievements" && (
        <div className="card p-4 mb-4 animate-fadeInUp">
          <h3 style={{fontWeight: 700, color: "var(--text-primary)", marginBottom: 12, fontSize: 15}}>🏆 Badges & Classements</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
            {ACHIEVEMENTS.map((a, i) => (
              <div key={i} className="card p-3 text-center" style={{opacity: a.unlocked ? 1 : 0.4, borderColor: a.unlocked ? "var(--accent-gold)" : "var(--border)"}}>
                <div style={{fontSize: 24, marginBottom: 4, filter: a.unlocked ? "none" : "grayscale(1)"}}>{a.emoji}</div>
                <p style={{fontSize: 10, color: a.unlocked ? "var(--accent-gold)" : "var(--text-muted)", fontWeight: a.unlocked ? 600 : 400}}>{a.label}</p>
              </div>
            ))}
          </div>
          <div className="card p-3" style={{background: "rgba(201,169,110,0.05)"}}>
            <p style={{fontSize: 12, fontWeight: 700, color: "var(--accent-gold)", marginBottom: 8}}>🏅 Classement cette semaine</p>
            {[
              { rank: 1, name: "Lucas P.", score: "2.340 pts", you: false },
              { rank: 2, name: user.name.split(" ")[0], score: "1.890 pts", you: true },
              { rank: 3, name: "Yuki T.", score: "1.540 pts", you: false },
            ].map(r => (
              <div key={r.rank} className="flex items-center gap-3 mb-2">
                <span style={{fontSize: 12, fontWeight: 700, color: r.rank === 1 ? "var(--accent-gold)" : "var(--text-muted)", width: 16}}>#{r.rank}</span>
                <span style={{fontSize: 13, flex: 1, color: r.you ? "var(--accent-gold)" : "var(--text-primary)", fontWeight: r.you ? 700 : 400}}>{r.name} {r.you && "👈"}</span>
                <span style={{fontSize: 12, color: "var(--text-muted)"}}>{r.score}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Passport expanded */}
      {activeSection === "passport" && (
        <div className="card p-6 mb-4 animate-fadeInUp bg-white shadow-xl border-none">
          <div className="flex items-center gap-2 mb-6">
            <Globe size={18} className="text-[#D97706]" />
            <h3 style={{fontWeight: 800, color: "var(--text-primary)", fontSize: 16}}>Passport Digital Premium</h3>
          </div>
          
          <div className="flex items-center justify-between p-5 rounded-2xl bg-[#FAF8F5] border border-[#E7E5E4] mb-8">
            <div className="text-center">
              <p className="font-display text-4xl font-bold text-[#1E1B18]">{user.countries || 23}</p>
              <p style={{fontSize: 11, color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", marginTop: 4}}>Pays</p>
            </div>
            <div className="w-[2px] h-10 bg-[#E7E5E4]" />
            <div className="text-center">
              <p className="font-display text-4xl font-bold text-[#1E1B18]">{Math.floor((user.countries || 23) / 195 * 100)}%</p>
              <p style={{fontSize: 11, color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", marginTop: 4}}>Du monde</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { code: "MAR", flag: "🇲🇦", color: "#EA580C" },
              { code: "JPN", flag: "🇯🇵", color: "#EF4444" },
              { code: "FRA", flag: "🇫🇷", color: "#3B82F6" },
              { code: "ITA", flag: "🇮🇹", color: "#10B981" },
              { code: "ESP", flag: "🇪🇸", color: "#F59E0B" },
              { code: "THA", flag: "🇹🇭", color: "#6366F1" },
              { code: "IDN", flag: "🇮🇩", color: "#EC4899" },
              { code: "MEX", flag: "🇲🇽", color: "#059669" }
            ].map((stamp, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div 
                  className="w-14 h-14 rounded-full border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden group"
                  style={{ borderColor: `${stamp.color}40`, background: `${stamp.color}08` }}
                >
                  <span className="text-lg mb-0.5">{stamp.flag}</span>
                  <span className="text-[8px] font-black" style={{ color: stamp.color }}>{stamp.code}</span>
                  <div className="absolute inset-0 bg-white/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            ))}
          </div>
          
          <button className="btn-primary w-full py-4 shadow-lg shadow-orange-500/10">
            Télécharger mon Passport (PDF)
          </button>
        </div>
      )}

      {/* Verify expanded */}
      {activeSection === "verify" && (
        <div className="card p-4 mb-4 animate-fadeInUp">
          <h3 style={{fontWeight: 700, color: "var(--text-primary)", marginBottom: 12, fontSize: 15}}>✅ Vérification d'identité</h3>
          {[
            { level: 1, label: "Email vérifié", done: true, desc: "Adresse email confirmée" },
            { level: 2, label: "Téléphone vérifié", done: true, desc: "Numéro de mobile confirmé" },
            { level: 3, label: "Identité vérifiée", done: user.verified, desc: "Pièce d'identité + selfie" },
          ].map(v => (
            <div key={v.level} className="flex items-center gap-3 p-3 rounded-xl mb-2" style={{background: "var(--bg-secondary)"}}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{background: v.done ? "rgba(78,205,196,0.2)" : "var(--bg-card)", border: `1px solid ${v.done ? "var(--accent-teal)" : "var(--border)"}`}}>
                <span style={{fontSize: 14}}>{v.done ? "✓" : v.level}</span>
              </div>
              <div className="flex-1">
                <p style={{fontSize: 13, fontWeight: 600, color: "var(--text-primary)"}}>{v.label}</p>
                <p style={{fontSize: 11, color: "var(--text-muted)"}}>{v.desc}</p>
              </div>
              {!v.done && <button className="btn-primary" style={{padding: "4px 12px", fontSize: 11}}>Vérifier</button>}
            </div>
          ))}
        </div>
      )}

      {/* Logout */}
      <button onClick={onLogout} className="w-full p-4 rounded-xl flex items-center gap-3" style={{background: "rgba(232,112,90,0.08)", border: "1px solid rgba(232,112,90,0.2)", cursor: "pointer", color: "var(--accent-coral)"}}>
        <LogOut size={16} />
        <span style={{fontSize: 14, fontWeight: 600}}>Se déconnecter</span>
      </button>
    </div>
  );
}
