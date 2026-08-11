import type { CategoryKey } from "../site.config";

export interface PostFrontmatter {
  title: string;
  date: string;
  tags?: string[];
  category?: CategoryKey;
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

export type WorkflowNodeType = "trigger" | "action" | "condition" | "transform" | "output";

export interface WorkflowNode {
  id: string;
  type: WorkflowNodeType;
  label: string;
  subtitle?: string;
  x: number;
  y: number;
  details?: string;
}

export interface WorkflowConnection {
  from: string;
  to: string;
  label?: string;
  kind?: "main" | "ai";
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
}
