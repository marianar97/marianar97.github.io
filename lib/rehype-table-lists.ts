import type { Element, ElementContent, Root } from "hast";
import { visit } from "unist-util-visit";

const element = (
  tagName: string,
  children: ElementContent[] = [],
): Element => ({ type: "element", tagName, properties: {}, children });

const isBreak = (node: ElementContent) =>
  node.type === "element" && node.tagName === "br";

// The lines of a cell, split at its <br> tags.
function cellLines(cell: Element) {
  const lines: ElementContent[][] = [[]];
  for (const child of cell.children) {
    if (isBreak(child)) lines.push([]);
    else lines[lines.length - 1].push(child);
  }
  return lines;
}

// Markdown tables cannot hold lists, so notes write them in a cell as "- item" lines separated by <br>.
// This rehype plugin turns each run of those lines into a real bullet list.
export default function rehypeTableLists() {
  return (tree: Root) =>
    visit(tree, "element", (cell) => {
      if (cell.tagName !== "td") return;
      const content: ElementContent[] = [];
      let list: Element | undefined;
      for (const line of cellLines(cell)) {
        const [first, ...rest] = line;
        if (first?.type === "text" && first.value.startsWith("- ")) {
          if (!list) content.push((list = element("ul")));
          list.children.push(
            element("li", [{ ...first, value: first.value.slice(2) }, ...rest]),
          );
        } else {
          // A list ends its own line, so only a line that follows other text needs its <br> back.
          if (content.length && !list) content.push(element("br"));
          content.push(...line);
          list = undefined;
        }
      }
      cell.children = content;
    });
}
