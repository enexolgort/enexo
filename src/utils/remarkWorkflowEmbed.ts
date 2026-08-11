import type { Plugin } from "unified";
import type { Root, Paragraph, Text } from "mdast";
import { visit, SKIP, CONTINUE } from "unist-util-visit";

/**
 * Remark plugin: turns a line like
 *
 *   ::workflow[order-processing]
 *
 * into a <workflow-embed data-id="order-processing"> element, which
 * MarkdownRenderer maps to the <WorkflowPreview> component.
 *
 * Optionally set a custom preview height (px) with a pipe:
 *
 *   ::workflow[order-processing|520]
 *
 * The id must match an entry's `id` in src/data/workflows.ts.
 */
const WORKFLOW_RE = /^::workflow\[([\s\S]*?)\]$/;

const remarkWorkflowEmbed: Plugin<[], Root> = () => {
  return (tree: Root) => {
    visit(tree, "paragraph", (node: Paragraph, index, parent) => {
      if (!parent || index === undefined) return CONTINUE;

      const raw = node.children
        .map((c) => (c.type === "text" ? (c as Text).value : ""))
        .join("")
        .trim();

      const match = raw.match(WORKFLOW_RE);
      if (!match) return CONTINUE;

      const [rawId, rawHeight] = match[1].split("|").map((s) => s.trim());

      node.children = [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (node as any).data = {
        hName: "workflow-embed",
        hProperties: {
          "data-id": rawId,
          ...(rawHeight ? { "data-height": rawHeight } : {}),
        },
      };

      return SKIP;
    });
  };
};

export default remarkWorkflowEmbed;
