import type { Plugin } from "vite";
import { resolve } from "path";
import { readFileSync, readdirSync } from "fs";
import matter from "gray-matter";

interface Post {
  slug: string;
  frontmatter: {
    title: string;
    date: string;
    tags?: string[];
    description?: string;
    author?: string;
    draft?: boolean;
  };
  excerpt: string;
}

function loadPostsFromDisk(pagesDir: string): Post[] {
  const posts: Post[] = [];

  try {
    const files = readdirSync(pagesDir).filter((f) => f.endsWith(".md"));
    for (const file of files) {
      const raw = readFileSync(resolve(pagesDir, file), "utf-8");
      const { data, content } = matter(raw);
      if (data.draft) continue;

      const plain = content.replace(/^#+\s.*/gm, "").replace(/[*_`~[\]()>#\-!]/g, "").replace(/\n+/g, " ").trim();
      const excerpt = plain.length > 160 ? plain.slice(0, 160).trimEnd() + "…" : plain;

      posts.push({
        slug: file.replace(/\.md$/, ""),
        frontmatter: {
          title: data.title ?? "Untitled",
          date: data.date ?? new Date().toISOString().slice(0, 10),
          tags: data.tags ?? [],
          description: data.description ?? "",
          author: data.author ?? "Anonymous",
          draft: data.draft ?? false,
        },
        excerpt,
      });
    }
  } catch {
    // No posts yet
  }

  return posts.sort(
    (a, b) => new Date(b.frontmatter.date).getTime() - new Date(a.frontmatter.date).getTime()
  );
}

function escapeXml(str: string) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function buildRSS(posts: Post[], siteUrl: string, siteTitle: string, siteDesc: string): string {
  const items = posts.slice(0, 20).map((post) => {
    const url = `${siteUrl}/blog/${post.slug}`;
    const pubDate = new Date(post.frontmatter.date).toUTCString();
    const desc = escapeXml(post.frontmatter.description || post.excerpt);
    const tags = (post.frontmatter.tags ?? []).map((t) => `<category>${escapeXml(t)}</category>`).join("\n");
    return `<item>
      <title>${escapeXml(post.frontmatter.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${desc}</description>
      <pubDate>${pubDate}</pubDate>
      ${tags}
    </item>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteTitle)}</title>
    <link>${siteUrl}</link>
    <description>${escapeXml(siteDesc)}</description>
    <language>en-US</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml"/>
    ${items.join("\n    ")}
  </channel>
</rss>`;
}

function buildSitemap(posts: Post[], siteUrl: string): string {
  const staticRoutes = ["", "/blog", "/tags", "/about"];
  const postRoutes = posts.map((p) => ({ path: `/blog/${p.slug}`, date: p.frontmatter.date }));
  const today = new Date().toISOString().slice(0, 10);

  const urls = [
    ...staticRoutes.map((r) => ({ path: r, date: today, priority: r === "" ? "1.0" : "0.6" })),
    ...postRoutes.map((r) => ({ ...r, priority: "0.8" })),
  ].map(
    ({ path, date, priority }) =>
      `  <url>
    <loc>${siteUrl}${path}</loc>
    <lastmod>${date}</lastmod>
    <priority>${priority}</priority>
  </url>`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;
}

interface Options {
  siteUrl?: string;
  siteTitle?: string;
  siteDescription?: string;
  pagesDir?: string;
}

export function ssgPlugin(options: Options = {}): Plugin {
  const {
    siteUrl = "https://yoursite.com",
    siteTitle = "Enexo.dev",
    siteDescription = "Writing about code, craft & things I'm learning.",
    pagesDir = resolve(process.cwd(), "pages/blog"),
  } = options;

  return {
    name: "vite-plugin-ssg",
    apply: "build",
    generateBundle() {
      const posts = loadPostsFromDisk(pagesDir);

      // Emit rss.xml
      this.emitFile({
        type: "asset",
        fileName: "rss.xml",
        source: buildRSS(posts, siteUrl, siteTitle, siteDescription),
      });

      // Emit sitemap.xml
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: buildSitemap(posts, siteUrl),
      });

      console.log(`\n✦ SSG: generated rss.xml + sitemap.xml for ${posts.length} posts`);
    },
  };
}
