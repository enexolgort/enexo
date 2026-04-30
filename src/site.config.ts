export const SITE = {
  // ── Identity ────────────────────────────────────────────────────────────
  title:       "Enexo",
  description: "Hacking systems, mapping obscure territories. Some signals are not meant to be decoded.",
  url:         "https://yoursite.com",   // ← change this before deploying
  author:      "Enexo",
  language:    "en-US",

  // ── Socials ─────────────────────────────────────────────────────────────
  socials: {
    github:  "https://github.com",
    twitter: "", // leave empty to hide
  },

  // ── Categories ──────────────────────────────────────────────────────────
  categories: {
    tech: {
      label:       "Tech",
      description: "Code, tools, TypeScript, CSS and things I'm building.",
    },
    "hidden-worlds": {
      label:       "Hidden Worlds",
      description: "Explorations beyond the screen — astronomy, nature, curiosity.",
    },
  },
} as const;

export type CategoryKey = keyof typeof SITE.categories;