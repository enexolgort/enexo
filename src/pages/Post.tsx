import { useParams, Link, Navigate } from "react-router-dom";
import { getPostBySlug, extractToc, formatDate } from "../utils/posts";
import { MarkdownRenderer } from "../components/MarkdownRenderer";
import { TableOfContents } from "../components/TableOfContents";
import { ReadingProgress } from "../components/ReadingProgress";
import { getAllPosts } from "../utils/posts";
import { useMeta } from "../hooks/useMeta";

export default function PostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPostBySlug(slug) : undefined;

  useMeta(post ? {
    title:       post.frontmatter.title,
    description: post.frontmatter.description || post.excerpt,
    ogSlug:      post.slug,
    type:        "article",
    publishedAt: post.frontmatter.date,
    author:      post.frontmatter.author,
  } : {});

  if (!post) return <Navigate to="/tech" replace />;

  const { frontmatter, content, readingTime } = post;
  const toc = extractToc(content);

  // Adjacent posts — same category only
  const allPosts = getAllPosts();
  const sameCat = allPosts.filter((p) => p.frontmatter.category === post.frontmatter.category);
  const idx = sameCat.findIndex((p) => p.slug === slug);
  const prev = idx < sameCat.length - 1 ? sameCat[idx + 1] : null;
  const next = idx > 0 ? sameCat[idx - 1] : null;

  return (
    <>
      <ReadingProgress />
      <div className="post-layout">
        {toc.length > 1 && (
          <aside className="post-sidebar">
            <TableOfContents items={toc} />
          </aside>
        )}

        <main className="post-main">
          <Link to={`/${frontmatter.category ?? "tech"}`} className="back-link">← All posts</Link>

          <header className="post-header">
            {frontmatter.tags && frontmatter.tags.length > 0 && (
              <div className="post-tags">
                {frontmatter.tags.map((tag) => (
                  <Link key={tag} to={`/tags/${tag}`} className="tag">{tag}</Link>
                ))}
              </div>
            )}
            <h1 className="post-title">{frontmatter.title}</h1>
            {frontmatter.description && (
              <p className="post-description">{frontmatter.description}</p>
            )}
            <div className="post-meta">
              {frontmatter.author && <span className="post-author">{frontmatter.author}</span>}
              <time className="post-date">{formatDate(frontmatter.date)}</time>
              <span className="post-reading-time">{readingTime} min read</span>
            </div>
          </header>

          {/* Mobile TOC — only visible below 1080px */}
          {toc.length > 1 && (
            <details className="mobile-toc">
              <summary className="mobile-toc-summary">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
                On this page
              </summary>
              <nav className="mobile-toc-nav">
                {toc.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`mobile-toc-link mobile-toc-level-${item.level}`}
                  >
                    {item.text}
                  </a>
                ))}
              </nav>
            </details>
          )}

          <MarkdownRenderer content={content} />

          {(prev || next) && (
            <nav className="post-nav">
              <div className="post-nav-inner">
                {prev && (
                  <Link to={`/blog/${prev.slug}`} className="post-nav-link post-nav-prev">
                    <span className="post-nav-label">← Previous</span>
                    <span className="post-nav-title">{prev.frontmatter.title}</span>
                  </Link>
                )}
                {next && (
                  <Link to={`/blog/${next.slug}`} className="post-nav-link post-nav-next">
                    <span className="post-nav-label">Next →</span>
                    <span className="post-nav-title">{next.frontmatter.title}</span>
                  </Link>
                )}
              </div>
            </nav>
          )}
        </main>
      </div>
    </>
  );
}