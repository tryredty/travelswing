"use client";
import { useState } from "react";
import { Bell, Heart, MessageCircle, Plane, Users, Shield, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";

const ICONS: Record<string, React.ElementType> = {
  match: Heart,
  message: MessageCircle,
  trip: Plane,
  community: Users,
  sos: Shield,
};

const COLORS: Record<string, string> = {
  match: "var(--accent-coral)",
  message: "var(--accent-teal)",
  trip: "var(--accent-gold)",
  community: "#a78bfa",
  sos: "#ff6b6b",
};

export default function NotificationBell({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const [open, setOpen] = useState(false);
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const unread = notifications.filter((n) => !n.read).length;

  const handleClick = (notif: (typeof notifications)[0]) => {
    markNotificationRead(notif.id);
    const tabMap: Record<string, string> = {
      match: "match",
      message: "match",
      trip: "trip",
      community: "explore",
      sos: "trip",
    };
    onNavigate?.(tabMap[notif.type] || "explore");
    setOpen(false);
  };

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          position: "relative",
          padding: 4,
          color: "var(--text-secondary)",
        }}
        aria-label="Notifications"
      >
        <Bell size={22} />
        {unread > 0 && (
          <span
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: "var(--accent-coral)",
              color: "white",
              fontSize: 9,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid var(--bg-primary)",
            }}
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 990,
                background: "rgba(0,0,0,0.4)",
              }}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                right: 0,
                width: "min(320px, calc(100vw - 32px))",
                maxHeight: "min(420px, calc(100vh - 120px))",
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: 16,
                overflow: "hidden",
                zIndex: 1000,
                boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
              }}
            >
              {/* Header */}
              <div
                style={{
                  padding: "14px 16px",
                  borderBottom: "1px solid var(--border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 14, color: "var(--text-primary)" }}>
                  Notifications
                </span>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {unread > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontSize: 11,
                        color: "var(--accent-gold)",
                        fontWeight: 600,
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                  <button
                    onClick={() => setOpen(false)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* List */}
              <div style={{ overflowY: "auto", maxHeight: 360 }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: 32, textAlign: "center" }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>🔔</div>
                    <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((notif) => {
                    const Icon = ICONS[notif.type] || Bell;
                    const color = COLORS[notif.type] || "var(--accent-gold)";
                    return (
                      <button
                        key={notif.id}
                        onClick={() => handleClick(notif)}
                        style={{
                          width: "100%",
                          background: notif.read ? "transparent" : "rgba(201,169,110,0.04)",
                          border: "none",
                          borderBottom: "1px solid var(--border)",
                          padding: "12px 16px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 12,
                          textAlign: "left",
                          transition: "background 0.15s",
                        }}
                      >
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: "50%",
                            background: `${color}15`,
                            border: `1px solid ${color}30`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <Icon size={16} style={{ color }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 2 }}>
                            {notif.title}
                          </p>
                          <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.4, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {notif.body}
                          </p>
                          <p style={{ fontSize: 11, color: "var(--text-muted)" }}>{notif.time}</p>
                        </div>
                        {!notif.read && (
                          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent-gold)", flexShrink: 0, marginTop: 4 }} />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
