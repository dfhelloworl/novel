import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type ReactNodeViewRendererOptions } from "@tiptap/react";
import React from "react";

export interface FootnoteItemOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    footnoteItem: {
      insertFootnoteItem: (options: { id: string; number?: number }) => ReturnType;
    };
  }
}

const FootnoteItemComponent = ({ node, selected, editor, getPos }: { node: Partial<ReactNodeViewRendererOptions>; selected: boolean; editor: any; getPos: () => number }) => {
  const attrs = node?.attrs as Record<string, any> | undefined;
  const number = attrs?.number;
  const id = attrs?.id;

  return (
    <NodeViewWrapper>
      <div
        data-footnote-item=""
        data-footnote-id={id}
        className={`flex items-start gap-2 ${selected ? "ring-2 ring-primary/30" : ""}`}
      >
        <span className="text-sm font-medium text-muted-foreground mt-0.5 flex-shrink-0">
        [{number || "?"}]
        </span>
        <div className="flex-1 min-w-0">
          <NodeViewContent className="text-sm text-muted-foreground" />
        </div>
      </div>
    </NodeViewWrapper>
  );
};

export const FootnoteItem = Node.create<FootnoteItemOptions>({
  name: "footnoteItem",

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(FootnoteItemComponent, { attrs: this.options.HTMLAttributes });
  },

  group: "block",

  content: "inline*",

  defining: true,

  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-footnote-id"),
        renderHTML: (attributes) => {
          if (!attributes.id) {
            return {};
          }

          return {
            "data-footnote-id": attributes.id,
          };
        },
      },
      number: {
        default: null,
        parseHTML: (element) => {
          const numberAttr = element.getAttribute("data-footnote-number");
          return numberAttr ? parseInt(numberAttr, 10) : null;
        },
        renderHTML: (attributes) => {
          if (!attributes.number) {
            return {};
          }

          return {
            "data-footnote-number": attributes.number,
          };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "div[data-footnote-item]",
      },
    ];
  },

  addCommands() {
    return {
      insertFootnoteItem:
        (options) =>
        ({ chain }) => {
          return chain()
            .insertContent({
              type: this.name,
              attrs: { id: options.id, number: options.number },
              content: [
                {
                  type: "text",
                  text: "",
                },
              ],
            })
            .run();
        },
    };
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes({ "data-footnote-item": "" }, HTMLAttributes), 0];
  },
});
