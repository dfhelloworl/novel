import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type ReactNodeViewRendererOptions } from "@tiptap/react";
import React, { useState } from "react";

export interface ToggleOptions {
  HTMLAttributes: Record<string, any>;
}

type SetToggleOptions = { title?: string; open?: boolean };

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    toggle: {
      setToggle: (options?: SetToggleOptions) => ReturnType;
    };
  }
}

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const ToggleComponent = ({ node, updateAttributes, selected }: { node: Partial<ReactNodeViewRendererOptions>; updateAttributes: (attrs: Record<string, any>) => void; selected: boolean }) => {
  const attrs = node?.attrs as Record<string, any> | undefined;
  const [isOpen, setIsOpen] = useState(attrs?.open ?? false);
  const [title, setTitle] = useState(attrs?.title || "Toggle");

  const handleToggle = () => {
    const newOpen = !isOpen;
    setIsOpen(newOpen);
    updateAttributes({ open: newOpen });
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    updateAttributes({ title: newTitle });
  };

  return (
    <NodeViewWrapper>
      <div
        data-toggle=""
        className={`border border-muted rounded-lg my-3 overflow-hidden ${selected ? "ring-2 ring-primary/30" : ""}`}
      >
        <button
          type="button"
          onClick={handleToggle}
          className="w-full flex items-center gap-2 px-4 py-3 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
        >
          <span className="text-muted-foreground">
            {isOpen ? <ChevronDownIcon /> : <ChevronRightIcon />}
          </span>
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 bg-transparent border-none outline-none font-medium text-foreground placeholder:text-muted-foreground"
            placeholder="Enter toggle title..."
          />
        </button>
        {isOpen && (
          <div className="px-4 py-3 border-t border-muted">
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
};

export const Toggle = Node.create<ToggleOptions>({
  name: "toggle",

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(ToggleComponent, { attrs: this.options.HTMLAttributes });
  },

  group: "block",

  content: "block+",

  defining: true,

  isolating: true,

  addAttributes() {
    return {
      title: {
        default: "Toggle",
        parseHTML: (element) => element.getAttribute("data-title") || "Toggle",
        renderHTML: (attributes) => {
          return {
            "data-title": attributes.title,
          };
        },
      },
      open: {
        default: false,
        parseHTML: (element) => element.getAttribute("data-open") === "true",
        renderHTML: (attributes) => {
          return {
            "data-open": attributes.open ? "true" : "false",
          };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "div[data-toggle]",
      },
    ];
  },

  addCommands() {
    return {
      setToggle:
        (options = {}) =>
        ({ chain }) => {
          return chain()
            .insertContent({
              type: this.name,
              attrs: {
                title: options.title || "Toggle",
                open: options.open ?? false,
              },
              content: [
                {
                  type: "paragraph",
                  content: [],
                },
              ],
            })
            .run();
        },
    };
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes({ "data-toggle": "" }, HTMLAttributes), 0];
  },
});
