import assert from "node:assert/strict";
import test from "node:test";
import rehypeTableLists from "../lib/rehype-table-lists.ts";

const text = (value) => ({ type: "text", value });
const element = (tagName, ...children) => ({
  type: "element",
  tagName,
  properties: {},
  children,
});
const br = () => element("br");

function transform(...cellChildren) {
  const tree = { type: "root", children: [element("td", ...cellChildren)] };
  rehypeTableLists()(tree);
  return tree.children[0].children;
}

test('turns "- item" lines in a table cell into a bullet list', () => {
  assert.deepEqual(
    transform(
      text("- Read-heavy"),
      br(),
      text("- "),
      element("strong", text("Low")),
      text(" latency"),
      br(),
    ),
    [
      element(
        "ul",
        element("li", text("Read-heavy")),
        element(
          "li",
          text(""),
          element("strong", text("Low")),
          text(" latency"),
        ),
      ),
    ],
  );
});

test("keeps the text and line breaks around a list", () => {
  assert.deepEqual(
    transform(
      text("Intro"),
      br(),
      text("- One"),
      br(),
      br(),
      text("After"),
      br(),
      text("Last"),
    ),
    [
      text("Intro"),
      element("ul", element("li", text("One"))),
      br(),
      text("After"),
      br(),
      text("Last"),
    ],
  );
});

test("leaves cells without list lines unchanged", () => {
  assert.deepEqual(
    transform(text("Plain"), br(), br(), text("non-HTTP - traffic")),
    [text("Plain"), br(), br(), text("non-HTTP - traffic")],
  );
});
