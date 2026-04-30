import type { Plugin } from "vite";
import { resolve, join } from "path";
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "fs";
import fm from "front-matter";

// ─── Types ────────────────────────────────────────────────────────────────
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

// ─── Recursively collect all .md files under a directory ─────────────────
function collectMdFiles(dir: string): string[] {
  const results: string[] = [];
  try {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...collectMdFiles(fullPath));
      } else if (entry.name.endsWith(".md")) {
        results.push(fullPath);
      }
    }
  } catch { /* dir doesn't exist yet */ }
  return results;
}

// ─── Load posts from disk ─────────────────────────────────────────────────
function loadPostsFromDisk(pagesDir: string): Post[] {
  const posts: Post[] = [];
  const files = collectMdFiles(pagesDir);

  for (const filePath of files) {
    try {
      const raw = readFileSync(filePath, "utf-8");
      const { attributes, body } = fm<{
        title?: string; date?: string | Date; tags?: string[];
        description?: string; author?: string; draft?: boolean;
      }>(raw);
      if (attributes.draft) continue;
      const plain = body.replace(/^#+\s.*/gm, "").replace(/[*_`~[\]()>#\-!]/g, "").replace(/\n+/g, " ").trim();
      const excerpt = plain.length > 160 ? plain.slice(0, 160).trimEnd() + "…" : plain;
      const rawDate = attributes.date;
      if (!rawDate) continue; // skip undated posts
      const date = rawDate instanceof Date ? rawDate.toISOString().slice(0, 10) : rawDate;
      // Use only the filename as the slug (strip folder path)
      const slug = filePath.split(/[\\/]/).pop()!.replace(/\.md$/, "");
      posts.push({
        slug,
        frontmatter: {
          title: attributes.title ?? "Untitled",
          date,
          tags: attributes.tags ?? [],
          description: attributes.description ?? "",
          author: attributes.author ?? "Anonymous",
          draft: attributes.draft ?? false,
        },
        excerpt,
      });
    } catch { /* skip unparseable files */ }
  }
  return posts.sort((a, b) => new Date(b.frontmatter.date).getTime() - new Date(a.frontmatter.date).getTime());
}

// ─── RSS ──────────────────────────────────────────────────────────────────
function escXml(s: string) {
  return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function buildRSS(posts: Post[], siteUrl: string, siteTitle: string, siteDesc: string): string {
  const items = posts.slice(0, 20).map((p) => {
    const url = `${siteUrl}/blog/${p.slug}`;
    const tags = (p.frontmatter.tags ?? []).map((t) => `<category>${escXml(t)}</category>`).join("\n");
    return `<item>
      <title>${escXml(p.frontmatter.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escXml(p.frontmatter.description || p.excerpt)}</description>
      <pubDate>${new Date(p.frontmatter.date).toUTCString()}</pubDate>
      ${tags}
    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escXml(siteTitle)}</title>
    <link>${siteUrl}</link>
    <description>${escXml(siteDesc)}</description>
    <language>en-US</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml"/>
    ${items.join("\n    ")}
  </channel>
</rss>`;
}

// ─── Sitemap ──────────────────────────────────────────────────────────────
function buildSitemap(posts: Post[], siteUrl: string): string {
  const today        = new Date().toISOString().slice(0, 10);
  const staticRoutes = ["", "/tech", "/hidden-worlds", "/tags", "/about"];

  // Collect unique tags
  const tags = [...new Set(posts.flatMap((p) => p.frontmatter.tags ?? []))];

  const urls = [
    ...staticRoutes.map((r) => ({ path: r, date: today, priority: r === "" ? "1.0" : "0.6" })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, date: p.frontmatter.date, priority: "0.8" })),
    ...tags.map((t) => ({ path: `/tags/${t}`, date: today, priority: "0.5" })),
  ].map(({ path, date, priority }) =>
    `  <url>\n    <loc>${siteUrl}${path}</loc>\n    <lastmod>${date}</lastmod>\n    <priority>${priority}</priority>\n  </url>`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;
}

// ─── OG SVG builder ───────────────────────────────────────────────────────
const M = {
  base:"#1e1e2e", mantle:"#181825", surface0:"#313244", surface1:"#45475a",
  text:"#cdd6f4", subtext0:"#a6adc8", overlay1:"#7f849c",
  blue:"#89b4fa", mauve:"#cba6f7", sapphire:"#74c7ec",
};

function esc(s: string) {
  return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function wrap(text: string, max: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const candidate = cur ? cur + " " + w : w;
    if (candidate.length > max) { if (cur) lines.push(cur); cur = w; }
    else cur = candidate;
  }
  if (cur) lines.push(cur);
  return lines;
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" });
}

function buildOGSvg(post: Post): string {
  const W = 1200, H = 630;
  const { title, description = "", tags = [], date, author = "" } = post.frontmatter;
  const titleLines = wrap(title, 32);
  const descLines  = wrap(description, 56);
  const fs   = titleLines.length > 2 ? 50 : 64;
  const lineH = fs * 1.3;
  const titleY = 210;
  const descY  = titleY + titleLines.length * lineH + 40;

  let tx = 80;
  const tagEls = tags.slice(0, 5).map((tag) => {
    const tw = tag.length * 10.5 + 36;
    const el = `<rect x="${tx}" y="${H-110}" width="${tw}" height="36" rx="6" fill="${M.surface0}" stroke="${M.surface1}" stroke-width="1"/>
    <text x="${tx+18}" y="${H-86}" font-family="monospace" font-size="14" fill="${M.mauve}" font-weight="500">${esc(tag)}</text>`;
    tx += tw + 10;
    return el;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${M.base}"/>
      <stop offset="100%" stop-color="${M.mantle}"/>
    </linearGradient>
    <radialGradient id="glow" cx="88%" cy="15%" r="50%">
      <stop offset="0%" stop-color="${M.blue}" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="${M.base}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="10%" cy="90%" r="40%">
      <stop offset="0%" stop-color="${M.mauve}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${M.base}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M60 0L0 0 0 60" fill="none" stroke="${M.surface0}" stroke-width="0.6" opacity="0.7"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect width="${W}" height="${H}" fill="url(#glow2)"/>
  <rect x="0" y="0" width="6" height="${H}" fill="${M.blue}"/>
  <circle cx="${W-90}"  cy="75"  r="55" fill="${M.mauve}"    opacity="0.07"/>
  <circle cx="${W-55}"  cy="145" r="85" fill="${M.sapphire}" opacity="0.05"/>
  <circle cx="${W-155}" cy="45"  r="28" fill="${M.blue}"     opacity="0.09"/>
  <line x1="80" y1="100" x2="${W-80}" y2="100" stroke="${M.surface1}" stroke-width="1"/>
  <text x="80" y="72" font-family="monospace" font-size="18" font-weight="600" fill="${M.blue}" letter-spacing="2">&#x2726; devlog</text>
  ${titleLines.map((l, i) => `<text x="80" y="${titleY + i * lineH}" font-family="monospace" font-size="${fs}" font-weight="700" fill="${M.text}" letter-spacing="-2">${esc(l)}</text>`).join("\n  ")}
  ${descLines.slice(0,3).map((l, i) => `<text x="80" y="${descY + i * 33}" font-family="sans-serif" font-size="22" fill="${M.subtext0}">${esc(l)}</text>`).join("\n  ")}
  ${tagEls.join("\n  ")}
  <line x1="80" y1="${H-56}" x2="${W-80}" y2="${H-56}" stroke="${M.surface1}" stroke-width="1"/>
  <text x="80" y="${H-24}" font-family="sans-serif" font-size="17" fill="${M.overlay1}">${esc(author)}${author ? "  &#xB7;  " : ""}${esc(fmtDate(date))}</text>
</svg>`;
}

// ─── Plugin ───────────────────────────────────────────────────────────────
interface Options {
  pagesDir?: string;
}

export function ssgPlugin(options: Options = {}): Plugin {
  const pagesDir = options.pagesDir ?? resolve(process.cwd(), "pages/blog");

  // Read site config at runtime so it stays in sync with src/site.config.ts
  // We use a dynamic require-style read to avoid ESM/CJS issues in the Vite plugin context
  let siteUrl = "https://yoursite.com";
  let siteTitle = "devlog";
  let siteDescription = "A blog";
  try {
    const raw = readFileSync(resolve(process.cwd(), "src/site.config.ts"), "utf-8");
    const urlMatch   = raw.match(/url:\s*["']([^"']+)["']/);
    const titleMatch = raw.match(/title:\s*["']([^"']+)["']/);
    const descMatch  = raw.match(/description:\s*["']([^"']+)["']/);
    if (urlMatch)   siteUrl         = urlMatch[1];
    if (titleMatch) siteTitle       = titleMatch[1];
    if (descMatch)  siteDescription = descMatch[1];
  } catch { /* use defaults */ }

  const publicDir = resolve(process.cwd(), "public");

  function generate() {
    const posts = loadPostsFromDisk(pagesDir);
    writeFileSync(join(publicDir, "rss.xml"),     buildRSS(posts, siteUrl, siteTitle, siteDescription));
    writeFileSync(join(publicDir, "sitemap.xml"), buildSitemap(posts, siteUrl));

    const ogDir = join(publicDir, "og");
    mkdirSync(ogDir, { recursive: true });
    const allPosts: Post[] = [
      { slug: "home", frontmatter: { title: siteTitle, description: siteDescription, tags: [], date: new Date().toISOString().slice(0,10), author: "" }, excerpt: "" },
      ...posts,
    ];
    for (const post of allPosts) {
      writeFileSync(join(ogDir, `${post.slug}.svg`), buildOGSvg(post));
    }
    return posts;
  }

  function serveStatic(middlewares: { use: (fn: (req: { url?: string }, res: { setHeader: (k: string, v: string) => void; end: (d: string | Buffer) => void; statusCode?: number }, next: () => void) => void) => void }) {
    middlewares.use((req, res, next) => {
      const url = (req.url ?? "").split("?")[0];
      // Only handle known static asset extensions
      if (!/\.(xml|svg)$/.test(url)) return next();

      const filePath = join(publicDir, url.replace(/^\//, ""));
      if (!existsSync(filePath)) return next();

      const ext = url.split(".").pop() as string;
      const mime: Record<string, string> = {
        xml: "application/xml; charset=utf-8",
        svg: "image/svg+xml",
      };
      res.setHeader("Content-Type", mime[ext] ?? "application/octet-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.end(readFileSync(filePath));
    });
  }

  return {
    name: "vite-plugin-ssg",

    buildStart() {
      const posts = generate();
      console.log(`\n✦ SSG: wrote rss.xml + sitemap.xml + OG for ${posts.length} posts`);
    },

    configureServer(server) {
      generate();
      return () => serveStatic(server.middlewares);
    },

    configurePreviewServer(server) {
      return () => serveStatic(server.middlewares);
    },
  };
}