import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../hooks/useTheme";

const NAV_ITEMS = [
  { n: "01.", label: "Home",          to: "/" },
  { n: "02.", label: "Tech",          to: "/tech" },
  { n: "03.", label: "Hidden Worlds", to: "/hidden-worlds" },
  { n: "04.", label: "Tags",          to: "/tags" },
  { n: "05.", label: "About",         to: "/about" },
];

export function Navbar() {
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = pathname === "/";

  return (
    <>
      {/* ── Slide-out full-screen menu ── */}
      <div className={`nav-overlay ${menuOpen ? "nav-overlay--open" : ""}`}>
        <ul className="nav-overlay-list">
          {NAV_ITEMS.map((item) => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            return (
              <li key={item.to} className={active ? "active" : ""}>
                <Link to={item.to} onClick={() => setMenuOpen(false)}>
                  <span className="nav-overlay-num">{item.n}</span>
                  <span className="nav-overlay-label">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* ── Header bar ── */}
      <header className={`navbar ${isHome ? "navbar--home" : ""}`}>
        <div className="navbar-inner">
          <Link to="/" className="navbar-logo">
            <span className="logo-mark">✦</span>
            <span className="logo-text">Enexo</span>
          </Link>

          <div className="navbar-right">
            {/* Theme toggle — hidden on home to keep the aesthetic clean */}
            {!isHome && (
              <button
                className="theme-toggle"
                onClick={toggle}
                aria-label="Toggle theme"
                title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              >
                {theme === "light" ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                )}
              </button>
            )}

            {/* Menu trigger */}
            <button
              className={`menu-trigger ${menuOpen ? "menu-trigger--open" : ""}`}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path d="M22.8,9.2c1.5,1.5,1.5,4,0,5.6c-1.5,1.5-4,1.5-5.6,0c-1.5-1.5-1.5-4,0-5.6C18.8,7.7,21.3,7.7,22.8,9.2z M9.2,1.2c-1.5,1.5-1.5,4,0,5.6s4,1.5,5.6,0s1.5-4,0-5.6S10.7-0.4,9.2,1.2z M9.2,17.3c-1.5,1.5-1.5,4,0,5.6c1.5,1.5,4,1.5,5.6,0c1.5-1.5,1.5-4,0-5.6C13.3,15.7,10.7,15.7,9.2,17.3z M1.2,9.2c-1.5,1.5-1.5,4,0,5.6s4,1.5,5.6,0s1.5-4,0-5.6S2.7,7.7,1.2,9.2z"/>
              </svg>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}