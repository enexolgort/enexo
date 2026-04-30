import type { Post } from "../types";
import { SITE } from "../site.config";

function escapeXml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function generateRSSFeed(posts: Post[]): string {
  const { title, description, url, author, language } = SITE;
  const buildDate = new Date().toUTCString();

  const items = posts.slice(0, 20).map((post) => {
    const postUrl  = `${url}/blog/${post.slug}`;
    const pubDate  = new Date(post.frontmatter.date).toUTCString();
    const desc     = escapeXml(post.frontmatter.description || post.excerpt);
    const postTitle = escapeXml(post.frontmatter.title);
    const tags     = (post.frontmatter.tags ?? [])
      .map((t) => `<category>${escapeXml(t)}</category>`)
      .join("\n        ");

    return `
    <item>
      <title>${postTitle}</title>
      <link>${postUrl}</link>
      <guid isPermaLink="true">${postUrl}</guid>
      <description>${desc}</description>
      <pubDate>${pubDate}</pubDate>
      <author>${escapeXml(author)}</author>
      ${tags}
    </item>`;
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${url}</link>
    <description>${escapeXml(description)}</description>
    <language>${language}</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
    <atom:link href="${url}/rss.xml" rel="self" type="application/rss+xml"/>
    ${items}
  </channel>
</rss>`;
}

export function generateSitemap(posts: Post[]): string {
  const staticRoutes = ["", "/tech", "/hidden-worlds", "/tags", "/about"];
  const postRoutes   = posts.map((p) => `/blog/${p.slug}`);

  const urls = [...staticRoutes, ...postRoutes].map((route) => {
    const lastmod = route.startsWith("/blog/")
      ? posts.find((p) => `/blog/${p.slug}` === route)?.frontmatter.date ?? new Date().toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    return `
  <url>
    <loc>${SITE.url}${route}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route === "" ? "daily" : "weekly"}</changefreq>
    <priority>${route === "" ? "1.0" : route.startsWith("/blog/") ? "0.8" : "0.6"}</priority>
  </url>`;
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${urls}
</urlset>`;
}