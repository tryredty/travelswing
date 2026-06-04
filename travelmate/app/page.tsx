"use client";
import { useAppStore } from "@/store/useAppStore";
import AuthScreen from "@/components/AuthScreen";
import MainApp from "@/components/MainApp";

export default function Home() {
  const { user, setUser } = useAppStore();

  const handleAuth = (u: any) => {
    setUser(u);
  };

  const handleLogout = () => {
    // Reset core states on logout
    useAppStore.setState({ 
      user: null, 
      currentTrip: null, 
      matches: [],
      toasts: [],
      activeTab: "explore"
    });
  };

  return user ? (
    <MainApp user={user} onLogout={handleLogout} />
  ) : (
    <AuthScreen onAuth={handleAuth} />
  );
}
