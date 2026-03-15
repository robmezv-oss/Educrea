"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="glass-panel" style={{ position: 'sticky', top: 0, zIndex: 100, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none', padding: '1rem 0' }}>
      <div className="container flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="Educrea Logo" width={40} height={40} style={{ objectFit: 'contain' }} />
          <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-green)' }}>EDUCREA</span>
        </Link>
        <nav className="flex gap-6 hidden-mobile" id="desktop-nav">
          <Link href="/#servicios" style={{ fontWeight: 500 }}>Servicios</Link>
          <Link href="/#karelis" style={{ fontWeight: 500 }}>Nosotros</Link>
          <Link href="/portal-padres" style={{ fontWeight: 500 }}>Portal de Padres</Link>
        </nav>
        <div className="flex gap-4 items-center">
          <Link href="/inscripcion" className="btn btn-primary hidden-mobile">Inscribir</Link>
          <button 
            className="mobile-only" 
            onClick={() => setIsOpen(!isOpen)}
            style={{ fontSize: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-green)' }}
            aria-label="Toggle menu"
          >
            {isOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="mobile-menu-dropdown animate-fade-in">
          <Link href="/#servicios" onClick={() => setIsOpen(false)} style={{ fontWeight: 600, padding: '1rem', borderBottom: '1px solid var(--color-border)', display: 'block' }}>🎒 Servicios</Link>
          <Link href="/#karelis" onClick={() => setIsOpen(false)} style={{ fontWeight: 600, padding: '1rem', borderBottom: '1px solid var(--color-border)', display: 'block' }}>👩‍🏫 Nosotros</Link>
          <Link href="/portal-padres" onClick={() => setIsOpen(false)} style={{ fontWeight: 600, padding: '1rem', borderBottom: '1px solid var(--color-border)', display: 'block' }}>👨‍👩‍👧 Portal de Padres</Link>
          <Link href="/inscripcion" onClick={() => setIsOpen(false)} className="btn btn-primary" style={{ margin: '1rem', display: 'block', textAlign: 'center' }}>Inscribir a mi hijo ✨</Link>
        </div>
      )}

      <style jsx global>{`
        .hidden-mobile { display: none !important; }
        .mobile-only { display: block !important; }
        
        .mobile-menu-dropdown {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background-color: var(--color-bg);
          box-shadow: var(--shadow-md);
          border-bottom: 2px solid var(--color-green);
          display: flex;
          flex-direction: column;
        }

        @media (min-width: 768px) {
          .hidden-mobile { display: flex !important; }
          .mobile-only { display: none !important; }
          .mobile-menu-dropdown { display: none !important; }
        }
      `}</style>
    </header>
  );
}
