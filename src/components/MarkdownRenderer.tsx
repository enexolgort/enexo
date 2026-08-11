import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import type { Components } from "react-markdown";
import remarkStripNotes from "../utils/remarkStripNotes";
import remarkPreserveLinkSpaces from "../utils/remarkPreserveLinkSpaces";
import remarkWorkflowEmbed from "../utils/remarkWorkflowEmbed";
import { useState, useRef } from "react";
import type React from "react";
import { Lightbox } from "./Lightbox";
import { WorkflowPreview } from "./WorkflowPreview";

interface MarkdownRendererProps {
  content: string;
}

function CopyButton({ getCode }: { getCode: () => string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(getCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      className={`copy-btn ${copied ? "copy-btn--copied" : ""}`}
      onClick={copy}
      aria-label="Copy code"
      title={copied ? "Copied!" : "Copy code"}
    >
      {copied ? (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
      )}
      <span className="copy-label">{copied ? "ok" : "copy"}</span>
    </button>
  );
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const [lightbox, setLightbox] = useState<{ src: string; alt?: string; caption?: string } | null>(null);

  const components: Components = {
    a({ href, children, ...props }) {
      const isExternal = href?.startsWith("http://") || href?.startsWith("https://");
      return (
        <a
          href={href}
          {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          {...props}
        >
          {children}
        </a>
      );
    },
    table({ children, ...props }) {
      return (
        <div className="table-wrapper">
          <table {...props}>{children}</table>
        </div>
      );
    },
    // Unwrap paragraphs that contain only an image — prevents <figure> inside <p>
    p({ children, ...props }) {
      const arr = Array.isArray(children) ? children : [children];
      const hasOnlyImage = arr.length === 1 && arr[0] && typeof arr[0] === "object" && (arr[0] as React.ReactElement).type === "img";
      if (hasOnlyImage) return <>{children}</>;
      return <p {...props}>{children}</p>;
    },
    img({ src, alt, title }) {
      // Parse "Caption | 400px | center" syntax from title attribute
      let caption = title;
      let width: string | undefined;
      let centered = false;

      if (title?.includes(" | ")) {
        const parts = title.split(" | ");
        caption  = parts[0] || undefined;
        width    = parts[1] || undefined;
        centered = parts[2]?.trim() === "center";
      }

      return (
        <figure
          className="img-figure"
          style={centered ? { textAlign: "center" } : undefined}
        >
          <img
            src={src}
            alt={alt}
            className="img-zoomable"
            style={{
              ...(width ? { width, maxWidth: "100%" } : {}),
              ...(centered ? { margin: "0 auto", display: "block" } : {}),
            }}
            onClick={() => setLightbox({ src: src ?? "", alt, caption })}
            title="Click to enlarge"
          />
          {caption && <figcaption className="img-caption">{caption}</figcaption>}
        </figure>
      );
    },
    pre({ children, ...props }) {
      const ref = useRef<HTMLPreElement>(null);
      return (
        <div className="code-block">
          <CopyButton getCode={() => ref.current?.querySelector("code")?.innerText ?? ""} />
          <pre ref={ref} {...props}>{children}</pre>
        </div>
      );
    },
    // @ts-expect-error -- custom element produced by remarkWorkflowEmbed, not part of react-markdown's built-in tag map
    "workflow-embed": ({ "data-id": workflowId, "data-height": workflowHeight }) => (
      <WorkflowPreview id={workflowId} height={workflowHeight ? Number(workflowHeight) : undefined} />
    ),
  };

  return (
    <>
      <div className="markdown-body">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkStripNotes, remarkPreserveLinkSpaces, remarkWorkflowEmbed]}
          rehypePlugins={[
            rehypeSlug,
            [rehypeAutolinkHeadings, { behavior: "wrap" }],
            rehypeHighlight,
          ]}
          components={components}
        >
          {content}
        </ReactMarkdown>
      </div>

      {lightbox && (
        <Lightbox
          src={lightbox.src}
          alt={lightbox.alt}
          caption={lightbox.caption}
          onClose={() => setLightbox(null)}
        />
      )}
    </>
  );
}
