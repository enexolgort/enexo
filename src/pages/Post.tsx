import { useParams, Link, Navigate } from "react-router-dom";
import { getPostBySlug, extractToc, formatDate } from "../utils/posts";
import { MarkdownRenderer } from "../components/MarkdownRenderer";
import { TableOfContents } from "../components/TableOfContents";
import { ReadingProgress } from "../components/ReadingProgress";
// import { StarButton } from "../components/StarButton";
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
  } : {});

  if (!post) return <Navigate to="/blog" replace />;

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
          <Link to="/blog" className="back-link">← All posts</Link>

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

          <MarkdownRenderer content={content} />

          {/* <StarButton slug={post.slug} /> */}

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