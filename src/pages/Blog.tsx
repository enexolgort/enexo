import { useEffect, useState } from "react";
import { getPostsByCategory, getAllPosts, getAllTags } from "../utils/posts";
import { PostCard } from "../components/PostCard";
import { Pagination } from "../components/Pagination";
import { useSearch } from "../hooks/useSearch";
import { usePagination } from "../hooks/usePagination";
import { useMeta } from "../hooks/useMeta";
import type { Category } from "../types";

const PAGE_SIZE = 6;

const CATEGORY_META: Record<Category, { title: string; description: string }> = {
  "tech": {
    title: "Tech",
    description: "Code, tools, TypeScript, CSS and things I'm building.",
  },
  "hidden-worlds": {
    title: "Hidden Worlds",
    description: "Explorations beyond the screen — astronomy, nature, curiosity.",
  },
};

interface BlogPageProps {
  category?: Category;
}

export default function BlogPage({ category }: BlogPageProps) {
  const meta = category ? CATEGORY_META[category] : { title: "All posts", description: "Everything I've written." };
  useMeta({ title: meta.title, description: meta.description });

  const allPosts = category ? getPostsByCategory(category) : getAllPosts();
  const tags = getAllTags(category);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const tagFiltered = activeTag
    ? allPosts.filter((p) => p.frontmatter.tags?.includes(activeTag))
    : allPosts;

  const { query, setQuery, results } = useSearch(tagFiltered);
  const { page, totalPages, paged, goTo, setPage } = usePagination(results, PAGE_SIZE);

  useEffect(() => { setPage(1); }, [query, activeTag, setPage]);

  return (
    <main className="blog-page">
      <div className="blog-header">
        <h1 className="page-title">{meta.title}</h1>
        <p className="page-subtitle">
          {results.length} article{results.length !== 1 ? "s" : ""}
          {query && ` matching "${query}"`}
        </p>
      </div>

      <div className="blog-controls">
        <div className="search-wrapper">
          <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="search"
            placeholder="Search posts…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="search-input"
          />
          {query && (
            <button className="search-clear" onClick={() => setQuery("")} aria-label="Clear search">✕</button>
          )}
        </div>

        {tags.length > 0 && (
          <div className="tag-filter">
            <button className={`tag ${!activeTag ? "tag-active" : ""}`} onClick={() => setActiveTag(null)}>All</button>
            {tags.map((tag) => (
              <button key={tag} className={`tag ${activeTag === tag ? "tag-active" : ""}`} onClick={() => setActiveTag(activeTag === tag ? null : tag)}>{tag}</button>
            ))}
          </div>
        )}
      </div>

      {paged.length > 0 ? (
        <>
          <div className="posts-list">
            {paged.map((post) => (<PostCard key={post.slug} post={post} />))}
          </div>
          <Pagination page={page} totalPages={totalPages} onGoTo={goTo} />
        </>
      ) : (
        <div className="empty-state">
          {query
            ? <p>No posts match <strong>"{query}"</strong>.</p>
            : <p>No posts yet — add <code>.md</code> files with <code>category: {category ?? "tech"}</code> to get started.</p>
          }
        </div>
      )}
    </main>
  );
}