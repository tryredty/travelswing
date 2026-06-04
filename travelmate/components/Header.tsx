"use client";
import Link from "next/link";
import { useState } from "react";

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header style={{position: 'sticky', top: 12, zIndex:50}}>
      <div style={{maxWidth: '1140px', margin: '0 auto', padding: '10px 20px'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:16,backdropFilter:'blur(12px)',background:'rgba(255,255,255,0.6)',border:'1px solid rgba(0,0,0,0.04)',borderRadius:20,padding:'10px 14px',boxShadow:'0 8px 30px rgba(26,26,26,0.06)'}}>
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <div style={{width:44,height:44,display:'inline-flex',alignItems:'center',justifyContent:'center',borderRadius:12,background:'linear-gradient(135deg,var(--accent),var(--accent-dark))',color:'#fff'}} aria-hidden>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="rgba(255,255,255,0.06)"/>
                <path d="M12 6.5l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z" fill="white"/>
              </svg>
            </div>
            <div>
              <div style={{fontFamily: 'Playfair Display, serif', fontWeight:700, color:'var(--accent-ink)'}}>TravelMate</div>
              <div style={{fontSize:12,color:'var(--muted)'}}>Compagnon de voyage</div>
            </div>
          </div>

          <nav style={{display: 'flex', alignItems:'center', gap:20}} className="nav-desktop">
            <a href="#features" style={{fontWeight:600,color:'var(--text)'}}>Fonctionnalités</a>
            <a href="#trust" style={{fontWeight:600,color:'var(--text)'}}>Sécurité</a>
            <a href="#testimonials" style={{fontWeight:600,color:'var(--text)'}}>Témoignages</a>
            <a href="#pricing" style={{fontWeight:600,color:'var(--text)'}}>Tarifs</a>
          </nav>

          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <button className="cta" onClick={()=>{}} aria-label="Commencer">Commencer</button>
            <button className="nav-toggle" aria-label="Ouvrir le menu" onClick={()=>setOpen(!open)} style={{display:'none',background:'none',border:0}}>☰</button>
          </div>
        </div>

        {open && (
          <div style={{marginTop:12,background:'rgba(255,255,255,0.98)',border:'1px solid var(--card-border)',borderRadius:12,padding:12,boxShadow:'var(--shadow-md)'}} className="mobile-menu">
            <a href="#features" style={{display:'block',padding:'8px 6px'}}>Fonctionnalités</a>
            <a href="#trust" style={{display:'block',padding:'8px 6px'}}>Sécurité</a>
            <a href="#testimonials" style={{display:'block',padding:'8px 6px'}}>Témoignages</a>
            <a href="#pricing" style={{display:'block',padding:'8px 6px'}}>Tarifs</a>
            <div style={{marginTop:8}}><button className="cta">Commencer</button></div>
          </div>
        )}
      </div>
    </header>
  );
}
