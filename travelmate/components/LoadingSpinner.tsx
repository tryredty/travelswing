"use client";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  text?: string;
}

const sizeMap = { sm: 20, md: 32, lg: 48 };

export default function LoadingSpinner({ size = "md", text }: LoadingSpinnerProps) {
  const px = sizeMap[size];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: px,
          height: px,
          borderRadius: "50%",
          border: `3px solid rgba(201,169,110,0.2)`,
          borderTopColor: "var(--accent-gold)",
          animation: "spin 0.8s linear infinite",
        }}
      />
      {text && (
        <p style={{ fontSize: 13, color: "var(--text-secondary)", textAlign: "center" }}>{text}</p>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
