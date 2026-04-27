import fm from "front-matter";
import type { Post, PostFrontmatter, TocItem } from "../types";

// Vite's import.meta.glob to load all markdown files from pages/blog
const postFiles = import.meta.glob("/pages/blog/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

// Single pages (about, etc.)
const pageFiles = import.meta.glob("/pages/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function calcReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

function extractExcerpt(content: string, maxLength = 160): string {
  const plain = content
    .replace(/^#+\s.*/gm, "")
    .replace(/[*_`~[\]()>#\-!]/g, "")
    .replace(/\n+/g, " ")
    .trim();
  return plain.length > maxLength ? plain.slice(0, maxLength).trimEnd() + "…" : plain;
}

function pathToSlug(path: string): string {
  // /pages/blog/tech/my-post.md -> my-post
  // /pages/blog/my-post.md -> my-post
  return path.split("/").pop()!.replace(/\.md$/, "");
}

function normalizeDate(d: string | Date | undefined): string | null {
  if (!d) return null;
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return d;
}

export function getAllPosts(): Post[] {
  const posts: Post[] = [];

  for (const [path, raw] of Object.entries(postFiles)) {
    let attributes: PostFrontmatter;
    let body: string;

    try {
      const parsed = fm<PostFrontmatter>(raw);
      attributes = parsed.attributes;
      body = parsed.body;
    } catch (e) {
      console.error(`[posts] Failed to parse frontmatter for ${path}:`, e);
      continue;
    }

    if (attributes.draft) continue;

    const date = normalizeDate(attributes.date);
    if (!date) continue; // skip undated posts

    posts.push({
      slug: pathToSlug(path),
      frontmatter: {
        title: attributes.title ?? "Untitled",
        date,
        tags: attributes.tags ?? [],
        category: attributes.category ?? "tech",
        description: attributes.description ?? "",
        author: attributes.author ?? "Anonymous",
        draft: attributes.draft ?? false,
        coverImage: attributes.coverImage,
      },
      content: body,
      readingTime: calcReadingTime(body),
      excerpt: extractExcerpt(body),
    });
  }

  return posts.sort(
    (a, b) =>
      new Date(b.frontmatter.date).getTime() - new Date(a.frontmatter.date).getTime()
  );
}

export function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

export function getPostsByCategory(category: string): Post[] {
  return getAllPosts().filter((p) => p.frontmatter.category === category);
}

export function getAllTags(category?: string): string[] {
  const posts = category ? getPostsByCategory(category) : getAllPosts();
  const tagSet = new Set<string>();
  posts.forEach((p) => p.frontmatter.tags?.forEach((t) => tagSet.add(t)));
  return Array.from(tagSet).sort();
}

export function extractToc(content: string): TocItem[] {
  // Strip fenced code blocks (``` or ~~~) before scanning for headings
  const stripped = content.replace(/^(`{3,}|~{3,})[\s\S]*?\1\s*$/gm, "");

  const headingRe = /^(#{1,4})\s+(.+)$/gm;
  const items: TocItem[] = [];
  let match;
  while ((match = headingRe.exec(stripped)) !== null) {
    const level = match[1].length;
    const text = match[2].replace(/[*_`]/g, "");
    const id = text
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]/g, "");
    items.push({ id, text, level });
  }
  return items;
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export interface PageData {
  title: string;
  description?: string;
  content: string;
}

export function loadPage(slug: string): PageData | undefined {
  const key = `/pages/${slug}.md`;
  const raw = pageFiles[key];
  if (!raw) return undefined;
  try {
    const { attributes, body } = fm<{ title?: string; description?: string }>(raw);
    return {
      title: attributes.title ?? slug,
      description: attributes.description,
      content: body,
    };
  } catch (e) {
    console.error(`[posts] Failed to parse frontmatter for ${slug}:`, e);
    return undefined;
  }
}