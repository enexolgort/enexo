import { useMemo, useState } from "react";
import Fuse, { type IFuseOptions } from "fuse.js";
import type { Post } from "../types";

const FUSE_OPTIONS: IFuseOptions<Post> = {
  keys: [
    { name: "frontmatter.title", weight: 0.5 },
    { name: "frontmatter.description", weight: 0.3 },
    { name: "frontmatter.tags", weight: 0.2 },
    { name: "content", weight: 0.1 },
  ],
  threshold: 0.35,
  includeScore: true,
  minMatchCharLength: 2,
};

export function useSearch(posts: Post[]) {
  const [query, setQuery] = useState("");

  const fuse = useMemo(() => new Fuse(posts, FUSE_OPTIONS), [posts]);

  const results = useMemo(() => {
    if (!query.trim()) return posts;
    return fuse.search(query).map((r) => r.item);
  }, [query, fuse, posts]);

  return { query, setQuery, results };
}
