---
title: Getting Started with This Blog
date: 2026-04-21
tags: [meta, web]
category: tech
description: How I built this static blog with React, TypeScript and plain Markdown files.
author: Enexo
---

## Why a static blog?

I wanted a place to write without friction. No database, no CMS dashboard, no login.
Just a folder of Markdown files that gets turned into a fast, deployable website.

This blog uses:
- **React** + **TypeScript** for the UI
- **Vite** for blazing-fast builds
- **front-matter** to parse frontmatter
- **react-markdown** + **rehype-highlight** for rendering

## How file-based routing works

Every `.md` file in `pages/blog/` becomes a route. A file named `hello-world.md`
is accessible at `/blog/hello-world`. No configuration needed.

The magic happens in `src/utils/posts.ts` using Vite's `import.meta.glob`:

```ts
const postFiles = import.meta.glob("/pages/blog/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
```

## Writing a new post

Create a file in `pages/blog/` with frontmatter at the top:

```md
---
title: My New Post
date: 2026-08-01
tags: [typescript, react]
description: A short summary.
author: Your Name
---

### Content starts here
```

That's it. Save the file, the dev server hot-reloads, and your post is live.

### Syntax highlighting

Code blocks are automatically highlighted. Here's a TypeScript example:

```typescript
interface Post {
  slug: string;
  frontmatter: PostFrontmatter;
  content: string;
  readingTime: number;
}

function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}
```
### Custom directives

Beyond standard Markdown, this blog supports a couple of custom `::name[...]` directives that get transformed at render time.

**Images** - custom markdow to define an image size in pixel or percentage, you can also center it `![Image Caption](./path/to/image.svg Image caption | 400px | center")`

**Comments** — anything wrapped in `::note[...]` is stripped out entirely and never reaches the page. Handy for TODOs or draft notes:

**Workflow embeds** — `::workflow[id]` renders an interactive node-based preview of an automation workflow, pulled from a JSON file in `public/workflows/`. It understands both a simple hand-written format and raw n8n exports:

Add `|height` to control the preview's height in pixels, e.g. `::workflow[order-processing|520]`.

# What's next

- RSS feed generation
- Pagination for large archives
- OG image generation for social sharing
- Full-text search with Fuse.js
