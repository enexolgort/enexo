import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAllPosts } from "../utils/posts";
import { useMeta } from "../hooks/useMeta";

export default function HomePage() {
  useMeta({ ogSlug: "home" });

  const [slid, setSlid] = useState(true);
  const recentPosts = getAllPosts().slice(0, 3);
  const navigate = useNavigate();

  return (
    <div className="hp-root">
      <div className="hp-wallpaper" />

      <div className={`hp-slider ${slid ? "hp-slider--slid" : ""}`}>

        {/* LEFT PANEL */}
        <div className="hp-panel hp-panel--left">
          <button className="hp-cross" aria-label="Close" onClick={() => setSlid(true)} />

          <div className="hp-panel-inner">
            <h2 className="hp-panel-title">Recent posts</h2>

            {recentPosts.length === 0 ? (
              <p className="hp-empty">
                No posts yet — add <code>.md</code> files to <code>pages/blog/</code>.
              </p>
            ) : (
              <ul className="hp-post-list">
                {recentPosts.map((post) => (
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

            <button className="hp-all-btn" onClick={() => navigate("/blog")}>
              <span className="hp-all-label">All posts</span>
              <span className="hp-chevron-circle">›</span>
            </button>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="hp-panel hp-panel--right">
          <div className="hp-panel-inner">

            <h1 className="hp-hero-title">Welcome<br />to my mind</h1>
            <p className="hp-hero-sub">
              Writing about code, craft &amp; things I'm learning — React, TypeScript, CSS,
              and whatever CLI tool caught my eye this week.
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
              <li><a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a></li>
              <li><Link to="/about">About</Link></li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}