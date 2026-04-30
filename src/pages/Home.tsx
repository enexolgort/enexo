import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getPostsByCategory } from "../utils/posts";
import { useMeta } from "../hooks/useMeta";
import { SITE } from "../site.config";

export default function HomePage() {
  useMeta({ ogSlug: "home" });

  const [slid, setSlid] = useState(true);
  const [activeCategory, setActiveCategory] = useState<"tech" | "hidden-worlds">("tech");
  const navigate = useNavigate();

  const posts = getPostsByCategory(activeCategory).slice(0, 3);

  return (
    <div className="hp-root">
      <div className="hp-wallpaper" />

      <div className={`hp-slider ${slid ? "hp-slider--slid" : ""}`}>

        {/* LEFT PANEL */}
        <div className="hp-panel hp-panel--left">
          <button className="hp-cross" aria-label="Close" onClick={() => setSlid(true)} />

          <div className="hp-panel-inner">
            {/* Category tabs */}
            <div className="hp-category-tabs">
              <button
                className={`hp-category-tab ${activeCategory === "tech" ? "hp-category-tab--active" : ""}`}
                onClick={() => setActiveCategory("tech")}
              >Tech</button>
              <button
                className={`hp-category-tab ${activeCategory === "hidden-worlds" ? "hp-category-tab--active" : ""}`}
                onClick={() => setActiveCategory("hidden-worlds")}
              >Hidden Worlds</button>
            </div>

            <h2 className="hp-panel-title">Recent posts</h2>

            {posts.length === 0 ? (
              <p className="hp-empty">
                No posts yet — add <code>.md</code> files with <code>category: {activeCategory}</code>.
              </p>
            ) : (
              <ul className="hp-post-list">
                {posts.map((post) => (
                  <li key={post.slug} className="hp-post-item">
                    <Link to={`/blog/${post.slug}`} className="hp-post-link">
                      <span className="hp-post-title">{post.frontmatter.title}</span>
                      <span className="hp-post-tags">
                        {post.frontmatter.tags?.slice(0, 2).map(t => (
                          <span key={t} className="hp-post-tag">{t}</span>
                        ))}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <button className="hp-all-btn" onClick={() => navigate(`/${activeCategory}`)}>
              <span className="hp-all-label">All {activeCategory === "tech" ? "Tech" : "Hidden Worlds"}</span>
              <span className="hp-chevron-circle">›</span>
            </button>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="hp-panel hp-panel--right">
          <div className="hp-panel-inner">
            <h1 className="hp-hero-title">Welcome<br />to my mind</h1>
            <p className="hp-hero-sub">
              Hacking systems, mapping obscure territories.<br />
              Some signals are not meant to be decoded.
            </p>

            <div
              className={`hp-cta-holder ${!slid ? "hp-cta-holder--hidden" : ""}`}
              onClick={() => setSlid(false)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setSlid(false)}
            >
              <span className="hp-cta-label">Read the blog</span>
              <span className="hp-chevron-circle">›</span>
            </div>
          </div>

          {/* Social links — bottom right */}
          <div className="hp-social">
            <ul>
              {SITE.socials.github && (
                <li><a href={SITE.socials.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
              )}
              <li><Link to="/about">About</Link></li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}