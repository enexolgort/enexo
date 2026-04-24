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
date: 2026-04-21
tags: [typescript, react]
description: A short summary.
author: Your Name
---

# Content starts here
```

That's it. Save the file, the dev server hot-reloads, and your post is live.

## Syntax highlighting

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

## What's next

- RSS feed generation
- Pagination for large archives
- OG image generation for social sharing
- Full-text search with Fuse.js
