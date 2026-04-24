import { Link } from "react-router-dom";
import { getAllPosts } from "../utils/posts";
import { PostCard } from "../components/PostCard";
import { useMeta } from "../hooks/useMeta";

export default function HomePage() {
  useMeta({ ogSlug: "home" });
  const recentPosts = getAllPosts().slice(0, 3);

  return (
    <main className="home-page">
      <section className="hero">
        <div className="hero-eyebrow">Welcome to my corner of the internet</div>
        <h1 className="hero-title">
          Writing about <em>code</em>,<br /> craft & things I'm learning.
        </h1>
        <p className="hero-subtitle">
          A personal blog built with React, TypeScript and Markdown.
          Ideas, tutorials, and occasional rants.
        </p>
        <div className="hero-actions">
          <Link to="/blog" className="btn btn-primary">
            Read the blog
          </Link>
          <Link to="/about" className="btn btn-ghost">
            About me →
          </Link>
        </div>
      </section>

      {recentPosts.length > 0 && (
        <section className="recent-posts">
          <div className="section-header">
            <h2 className="section-title">Recent posts</h2>
            <Link to="/blog" className="see-all">
              See all →
            </Link>
          </div>
          <div className="posts-grid">
            {recentPosts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      )}

      {recentPosts.length === 0 && (
        <section className="empty-state">
          <p>No posts yet — add <code>.md</code> files to <code>pages/blog/</code> to get started.</p>
        </section>
      )}
    </main>
  );
}