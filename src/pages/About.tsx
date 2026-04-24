import { loadPage, extractToc } from "../utils/posts";
import { MarkdownRenderer } from "../components/MarkdownRenderer";
import { TableOfContents } from "../components/TableOfContents";

export default function AboutPage() {
  const page = loadPage("about");
  if (!page) return <p style={{ padding: "4rem" }}>About page not found.</p>;

  const toc = extractToc(page.content);

  return (
    <div className="about-layout">
      {toc.length > 1 && (
        <aside className="about-sidebar">
          <TableOfContents items={toc} />
        </aside>
      )}
      <main className="about-main">
        <MarkdownRenderer content={page.content} />
      </main>
    </div>
  );
}