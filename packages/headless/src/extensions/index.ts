import { InputRule } from "@tiptap/core";
import { Color } from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import HorizontalRule from "@tiptap/extension-horizontal-rule";
import TiptapImage from "@tiptap/extension-image";
import TiptapLink from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import TextStyle from "@tiptap/extension-text-style";
import TiptapUnderline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "tiptap-markdown";
import { Callout } from "./callout";
import CustomKeymap from "./custom-keymap";
import { ImageResizer } from "./image-resizer";
import { Mathematics } from "./mathematics";
import { Toggle } from "./toggle";
import { Twitter } from "./twitter";
import UpdatedImage from "./updated-image";

import CharacterCount from "@tiptap/extension-character-count";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Youtube from "@tiptap/extension-youtube";
import GlobalDragHandle from "tiptap-extension-global-drag-handle";

const PlaceholderExtension = Placeholder.configure({
  placeholder: ({ node, editor, pos }) => {
    if (node.type.name === "heading") {
      return `Heading ${node.attrs.level}`;
    }

    if (node.type.name === "callout" || node.type.name === "toggle") {
      return "";
    }

    if (editor && typeof pos === "number") {
      try {
        const $pos = editor.state.doc.resolve(pos);

        for (let i = $pos.depth; i > 0; i--) {
          const ancestor = $pos.node(i);
          if (ancestor.type.name === "callout" || ancestor.type.name === "toggle") {
            return "";
          }
        }
      } catch (e) {
        // Ignore errors
      }
    }

    return "Press '/' for commands";
  },
  includeChildren: true,
});

const HighlightExtension = Highlight.configure({
  multicolor: true,
});

const MarkdownExtension = Markdown.configure({
  html: false,
  transformCopiedText: true,
});

const Horizontal = HorizontalRule.extend({
  addInputRules() {
    return [
      new InputRule({
        find: /^(?:---|—-|___\s|\*\*\*\s)$/u,
        handler: ({ state, range }) => {
          const attributes = {};

          const { tr } = state;
          const start = range.from;
          const end = range.to;

          tr.insert(start - 1, this.type.create(attributes)).delete(tr.mapping.map(start), tr.mapping.map(end));
        },
      }),
    ];
  },
});

export * from "./ai-highlight";
export * from "./slash-command";
export {
  Callout,
  CodeBlockLowlight,
  Horizontal as HorizontalRule,
  ImageResizer,
  InputRule,
  PlaceholderExtension as Placeholder,
  StarterKit,
  TaskItem,
  TaskList,
  TiptapImage,
  TiptapUnderline,
  Toggle,
  MarkdownExtension,
  TextStyle,
  Color,
  HighlightExtension,
  CustomKeymap,
  TiptapLink,
  UpdatedImage,
  Youtube,
  Twitter,
  Mathematics,
  CharacterCount,
  GlobalDragHandle,
};

export * from "./footnote";
export * from "./footnote-mark";
export * from "./footnote-list";
export * from "./footnote-item";

export type { FootnoteOptions } from "./footnote";
export type { FootnoteMarkOptions } from "./footnote-mark";
export type { FootnoteListOptions } from "./footnote-list";
export type { FootnoteItemOptions } from "./footnote-item";
