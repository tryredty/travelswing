"use client";
import { Compass, Heart, Home, Plane, User } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import HomeTab from "./tabs/HomeTab";
import ExploreTab from "./tabs/ExploreTab";
import MatchTab from "./tabs/MatchTab";
import TripTab from "./tabs/TripTab";
import ProfileTab from "./tabs/ProfileTab";
import ToastContainer from "./Toast";
import SubscriptionModal from "./SubscriptionModal";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

const TABS = [
  { id: "home", label: "Accueil", icon: Home },
  { id: "explore", label: "Explorer", icon: Compass },
  { id: "match", label: "Matching", icon: Heart },
  { id: "trip", label: "Voyage", icon: Plane },
  { id: "profile", label: "Profil", icon: User },
];

export default function MainApp({ user, onLogout }: { user: any; onLogout: () => void }) {
  const { activeTab, setActiveTab, currentTrip, setCurrentTrip } = useAppStore();

  const handleStartTrip = (tripData: any) => {
    setCurrentTrip({
      id: Date.now().toString(),
      destination: tripData.destination || "Marrakech",
      country: tripData.country || "Morocco",
      emoji: tripData.emoji || "🇲🇦",
      dates: tripData.dates || "TBD",
      buddy: tripData.buddy,
      status: "planning",
      wallet: { total: 1000, spent: 0, currency: "€", expenses: [] },
      journal: [],
      checklist: []
    });
    setActiveTab("trip");
  };

  const renderTab = () => {
    switch (activeTab) {
      case "home":
        return <HomeTab user={user} onNavigate={setActiveTab} />;
      case "explore": 
        return <ExploreTab user={user} onNavigate={setActiveTab} />;
      case "match": 
        return <MatchTab user={user} onStartTrip={handleStartTrip} onNavigate={setActiveTab} />;
      case "trip": 
        return <TripTab user={user} trip={currentTrip} onNavigate={setActiveTab} />;
      case "profile": 
        return <ProfileTab user={user} onLogout={onLogout} />;
      default: 
        return <HomeTab user={user} onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="page-shell mesh-bg min-h-screen px-0 py-0 sm:px-6 sm:py-6">
      <div className="ambient-orb top-8 left-4 h-32 w-32 bg-[#EA580C]/15" />
      <div className="ambient-orb bottom-20 right-0 h-40 w-40 bg-[#0D9488]/12" />
      <div className="max-w-6xl mx-auto flex justify-center">
        <div className="app-frame w-full max-w-md h-[100dvh] sm:h-[min(840px,calc(100vh-48px))] flex flex-col">
          <div className="bottom-glow" />

          {/* Scrollable tab content */}
          <div className="flex-1 overflow-y-auto pb-24 relative z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 14, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.995 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                {renderTab()}
              </motion.div>
            </AnimatePresence>
          </div>
          
          {/* Toast notifications */}
          <ToastContainer />

          {/* Subscription premium wall */}
          <SubscriptionModal />

          {/* Navigation bar - frosted warm glass */}
          <nav className="app-bottom-nav">
            <div className="flex items-center justify-around px-2 py-3">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button 
                  key={id} 
                  onClick={() => setActiveTab(id)} 
                  className={`nav-item ${activeTab === id ? "active" : ""}`} 
                  style={{ background: "none", border: "none" }}
                >
                  <Icon size={18} />
                  <span className="font-semibold mt-1" style={{ fontSize: 10 }}>{label}</span>
                </button>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}
