"use client";
import React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost";
  children: React.ReactNode;
};

export default function Button({ variant = "primary", children, className = "", ...rest }: Props) {
  const base = variant === "primary" ? "btn-primary" : "btn-ghost";
  return (
    <button className={`${base} ${className}`} {...rest}>
      {children}
    </button>
  );
}
