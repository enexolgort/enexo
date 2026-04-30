import { Link } from "react-router-dom";
import { SITE } from "../site.config";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-inner">

        <div className="footer-brand">
          <span className="footer-logo">
            <span className="footer-logo-mark">✦</span>
            {SITE.title}
          </span>
          <p className="footer-tagline">
            Made with <span className="footer-heart">♥</span> and too much coffee.
          </p>
        </div>

        <nav className="footer-nav">
          <Link to="/tech">Tech</Link>
          <Link to="/hidden-worlds">Hidden Worlds</Link>
          <Link to="/tags">Tags</Link>
          <Link to="/about">About</Link>
        </nav>

        <div className="footer-right">
          {SITE.socials.github && (
            <a href={SITE.socials.github} className="footer-social" target="_blank" rel="noopener noreferrer">GitHub</a>
          )}
          <a href="/rss.xml" className="footer-rss" target="_blank" rel="noopener noreferrer" title="RSS feed">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19.01 7.38 20 6.18 20C4.98 20 4 19.01 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1z"/>
            </svg>
            RSS
          </a>
          <span className="footer-copy">© {year}</span>
        </div>

      </div>
    </footer>
  );
}