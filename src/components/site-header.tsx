"use client";

import Link from "next/link";
import { useState } from "react";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      className={`brand${light ? " brand-light" : ""}`}
      href="/"
      aria-label="Everly home"
    >
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path
            d="M16 27s-11-6.7-11-14.2C5 7.1 12.1 5 16 11c3.9-6 11-3.9 11 1.8C27 20.3 16 27 16 27Z"
            fill="currentColor"
          />
          <path d="M10 16.5h12" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M16 12.5v8" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
      <span>everly<span className="brand-period">.</span></span>
    </Link>
  );
}

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className={`main-nav${menuOpen ? " mobile-open" : ""}`} id="main-navigation" aria-label="Main navigation">
          <Link href="/discover" onClick={() => setMenuOpen(false)}>Discover</Link>
          <Link href="/requests" onClick={() => setMenuOpen(false)}>Relationship requests</Link>
          <Link href="/dashboard" onClick={() => setMenuOpen(false)}>My space</Link>
          <Link href="/#how-it-works" onClick={() => setMenuOpen(false)}>How it works</Link>
        </nav>
        <div className="header-actions">
          <Link className="header-login" href="/login">Log in</Link>
          <Link className="button button-small button-plum" href="/register">Join Everly <span aria-hidden="true">↗</span></Link>
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-controls="main-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
