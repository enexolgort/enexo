import { Link, useParams } from "react-router-dom";
import { getAllPosts, getAllTags } from "../utils/posts";
import { PostCard } from "../components/PostCard";

export function TagsIndexPage() {
  const allPosts = getAllPosts();
  const tags = getAllTags();

  const tagCounts = tags.reduce<Record<string, number>>((acc, tag) => {
    acc[tag] = allPosts.filter((p) => p.frontmatter.tags?.includes(tag)).length;
    return acc;
  }, {});

  return (
    <main className="tags-page">
      <h1 className="page-title">Topics</h1>
      <p className="page-subtitle">{tags.length} tag{tags.length !== 1 ? "s" : ""}</p>
      <div className="tags-cloud">
        {tags.map((tag) => (
          <Link key={tag} to={`/tags/${tag}`} className="tag-cloud-item">
            <span className="tag-name">{tag}</span>
            <span className="tag-count">{tagCounts[tag]}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}

export function TagPage() {
  const { tag } = useParams<{ tag: string }>();
  const posts = getAllPosts().filter((p) => p.frontmatter.tags?.includes(tag ?? ""));

  return (
    <main className="blog-page">
      <div className="blog-header">
        <Link to="/tags" className="back-link">← All tags</Link>
        <h1 className="page-title">
          <span className="tag">{tag}</span>
        </h1>
        <p className="page-subtitle">
          {posts.length} post{posts.length !== 1 ? "s" : ""}
        </p>
      </div>
      <div className="posts-list">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </main>
  );
}
