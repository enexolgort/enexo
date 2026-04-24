import { Link } from "react-router-dom";
import type { Post } from "../types";
import { formatDate } from "../utils/posts";

interface PostCardProps {
  post: Post;
}

const CATEGORY_LABEL: Record<string, string> = {
  "tech": "Tech",
  "hidden-worlds": "Hidden Worlds",
};

export function PostCard({ post }: PostCardProps) {
  const { slug, frontmatter, excerpt, readingTime } = post;
  const category = frontmatter.category ?? "tech";

  return (
    <article className="post-card">
      <div className="post-card-meta">
        <span className={`post-card-category post-card-category--${category}`}>
          {CATEGORY_LABEL[category] ?? category}
        </span>
        <time className="post-date">{formatDate(frontmatter.date)}</time>
        <span className="post-reading-time">{readingTime} min read</span>
      </div>

      <Link to={`/blog/${slug}`} className="post-card-title-link">
        <h2 className="post-card-title">{frontmatter.title}</h2>
      </Link>

      <p className="post-card-excerpt">{frontmatter.description || excerpt}</p>

      {frontmatter.tags && frontmatter.tags.length > 0 && (
        <div className="post-tags">
          {frontmatter.tags.map((tag) => (
            <Link key={tag} to={`/tags/${tag}`} className="tag">
              {tag}
            </Link>
          ))}
        </div>
      )}

      <Link to={`/blog/${slug}`} className="post-card-read-more">
        Read article →
      </Link>
    </article>
  );
}