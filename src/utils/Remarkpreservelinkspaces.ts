import type { Plugin } from "unified";
import type { Root, Paragraph, Text, Link, PhrasingContent } from "mdast";
import { visit } from "unist-util-visit";

/**
 * Ensures whitespace text nodes exist around inline links so browsers
 * don't collapse the space between surrounding text and the <a> tag.
 */
const remarkPreserveLinkSpaces: Plugin<[], Root> = () => {
  return (tree: Root) => {
    visit(tree, "paragraph", (node: Paragraph) => {
      const newChildren: PhrasingContent[] = [];

      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        const prev  = node.children[i - 1];
        const next  = node.children[i + 1];

        if (child.type === "link") {
          // Add space before link if previous sibling is text not ending with space
          if (prev && prev.type === "text" && !(prev as Text).value.endsWith(" ")) {
            (newChildren[newChildren.length - 1] as Text).value += " ";
          }

          newChildren.push(child as Link);

          // Add space after link if next sibling is text not starting with space
          if (next && next.type === "text" && !(next as Text).value.startsWith(" ")) {
            newChildren.push({ type: "text", value: " " } as Text);
          }
        } else {
          newChildren.push(child);
        }
      }

      node.children = newChildren;
    });
  };
};

export default remarkPreserveLinkSpaces;