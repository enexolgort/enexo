import type { Plugin } from "unified";
import type { Root, Paragraph, Text } from "mdast";
import { visit, SKIP, CONTINUE } from "unist-util-visit";

/**
 * Remark plugin: strips ::note[...] from the rendered output.
 *
 * Supported syntaxes:
 *
 *   Inline (on its own line or inline):
 *     ::note[This won't show up]
 *
 *   Multi-line (uses a fenced block):
 *     ::note[
 *     Line one
 *     Line two
 *     ]
 */
const remarkStripNotes: Plugin<[], Root> = () => {
  return (tree: Root) => {
    // 1. Remove paragraph nodes whose entire text content is a note
    visit(tree, "paragraph", (node: Paragraph, index, parent) => {
      if (!parent || index === undefined) return CONTINUE;

      const raw = node.children
        .map((c) => (c.type === "text" ? (c as Text).value : ""))
        .join("")
        .trim();

      if (isNote(raw)) {
        parent.children.splice(index, 1);
        return [SKIP, index];
      }

      // Also strip inline ::note[...] occurrences within a paragraph
      node.children = node.children.filter((child) => {
        if (child.type !== "text") return true;
        const stripped = (child as Text).value.replace(/::note\[[\s\S]*?\]/g, "").trim();
        if (stripped === "") return false;
        (child as Text).value = stripped;
        return true;
      });

      // Remove paragraph entirely if now empty
      if (node.children.length === 0) {
        parent.children.splice(index, 1);
        return [SKIP, index];
      }
    });
  };
};

function isNote(text: string): boolean {
  return /^::note\[[\s\S]*?\]$/.test(text);
}

export default remarkStripNotes;