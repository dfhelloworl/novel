import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type ReactNodeViewRendererOptions } from "@tiptap/react";
import React from "react";

export interface FootnoteListOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    footnoteList: {
      insertFootnoteList: () => ReturnType;
    };
  }
}

const FootnoteListComponent = ({ node, selected, editor, getPos }: { node: Partial<ReactNodeViewRendererOptions>; selected: boolean; editor: any; getPos: () => number }) => {
  return (
    <NodeViewWrapper className="my-4">
      <div
        data-footnote-list=""
        className={`border-t border-muted pt-4 ${selected ? "ring-2 ring-primary/30" : ""}`}
      >
        <h4 className="text-sm font-medium text-muted-foreground mb-2">脚注</h4>
        <NodeViewContent className="space-y-2" />
      </div>
    </NodeViewWrapper>
  );
};

export const FootnoteList = Node.create<FootnoteListOptions>({
  name: "footnoteList",

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(FootnoteListComponent, { attrs: this.options.HTMLAttributes });
  },

  group: "block",

  content: "footnoteItem*",

  defining: true,

  isolating: true,

  parseHTML() {
    return [
      {
        tag: "div[data-footnote-list]",
      },
    ];
  },

  addCommands() {
    return {
      insertFootnoteList:
        () =>
        ({ chain }) => {
          return chain()
            .insertContent({
              type: this.name,
              content: [],
            })
            .run();
        },
    };
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes({ "data-footnote-list": "" }, HTMLAttributes), 0];
  },
});
