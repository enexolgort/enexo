export type Category = "tech" | "hidden-worlds";

export interface PostFrontmatter {
  title: string;
  date: string;
  tags?: string[];
  category?: Category;
  description?: string;
  author?: string;
  draft?: boolean;
  coverImage?: string;
}

export interface Post {
  slug: string;
  frontmatter: PostFrontmatter;
  content: string;
  readingTime: number;
  excerpt: string;
}

export interface TocItem {
  id: string;
  text: string;
  level: number;
}