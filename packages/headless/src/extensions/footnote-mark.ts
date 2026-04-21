import { Mark, mergeAttributes } from "@tiptap/core";

export interface FootnoteMarkOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    footnoteMark: {
      setFootnoteMark: (options: { id: string }) => ReturnType;
      unsetFootnoteMark: () => ReturnType;
    };
  }
}

export const FootnoteMark = Mark.create<FootnoteMarkOptions>({
  name: "footnoteMark",

  priority: 1000,

  keepOnSplit: false,

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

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
        parseHTML: (element) => element.getAttribute("data-footnote-number"),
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
        tag: "sup[data-footnote-id]",
      },
    ];
  },

  renderHTML({ HTMLAttributes, mark }) {
    const number = mark.attrs.number;
    return [
      "sup",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        class: "footnote-mark",
      }),
      `[${number || "?"}]`,
    ];
  },

  addCommands() {
    return {
      setFootnoteMark:
        (options) =>
        ({ commands }) => {
          return commands.setMark(this.name, options);
        },
      unsetFootnoteMark:
        () =>
        ({ commands }) => {
          return commands.unsetMark(this.name);
        },
    };
  },
});
