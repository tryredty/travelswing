"use client";
import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

export default function ToastContainer() {
  const { toasts, removeToast } = useAppStore();

  return (
    <div
      style={{
        position: "fixed",
        bottom: "calc(84px + env(safe-area-inset-bottom))",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9000,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        width: "calc(100% - 32px)",
        maxWidth: 390,
        pointerEvents: "none",
      }}
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            style={{
              background:
                toast.type === "success"
                  ? "rgba(78,205,196,0.15)"
                  : toast.type === "error"
                  ? "rgba(232,112,90,0.15)"
                  : "rgba(201,169,110,0.15)",
              border: `1px solid ${
                toast.type === "success"
                  ? "rgba(78,205,196,0.4)"
                  : toast.type === "error"
                  ? "rgba(232,112,90,0.4)"
                  : "rgba(201,169,110,0.4)"
              }`,
              borderRadius: 14,
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              backdropFilter: "blur(20px)",
              pointerEvents: "all",
              boxShadow: "0 16px 40px rgba(30, 27, 24, 0.12)",
            }}
          >
            {toast.type === "success" ? (
              <CheckCircle size={18} style={{ color: "var(--accent-teal)", flexShrink: 0 }} />
            ) : toast.type === "error" ? (
              <AlertCircle size={18} style={{ color: "var(--accent-coral)", flexShrink: 0 }} />
            ) : (
              <Info size={18} style={{ color: "var(--accent-gold)", flexShrink: 0 }} />
            )}
            <span style={{ flex: 1, fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>
              {toast.message}
            </span>
            <button
              onClick={() => removeToast(toast.id)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 2 }}
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
