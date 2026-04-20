import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type ReactNodeViewRendererOptions } from "@tiptap/react";
import { Info, CheckCircle, AlertTriangle, XCircle, type LucideIcon } from "lucide-react";
import React from "react";

export type CalloutType = "info" | "success" | "warning" | "error";

export interface CalloutOptions {
  HTMLAttributes: Record<string, any>;
}

type SetCalloutOptions = { type?: CalloutType };

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    callout: {
      setCallout: (options?: SetCalloutOptions) => ReturnType;
    };
  }
}

const iconMap: Record<CalloutType, LucideIcon> = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: XCircle,
};

const typeStyles: Record<CalloutType, { container: string; icon: string; iconColor: string }> = {
  info: {
    container: "border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/30",
    icon: "text-blue-500",
    iconColor: "#3b82f6",
  },
  success: {
    container: "border-l-green-500 bg-green-50/50 dark:bg-green-950/30",
    icon: "text-green-500",
    iconColor: "#22c55e",
  },
  warning: {
    container: "border-l-yellow-500 bg-yellow-50/50 dark:bg-yellow-950/30",
    icon: "text-yellow-500",
    iconColor: "#eab308",
  },
  error: {
    container: "border-l-red-500 bg-red-50/50 dark:bg-red-950/30",
    icon: "text-red-500",
    iconColor: "#ef4444",
  },
};

const CalloutComponent = ({ node, updateAttributes, selected, editor, getPos }: { node: Partial<ReactNodeViewRendererOptions>; updateAttributes: (attrs: Record<string, any>) => void; selected: boolean; editor: any; getPos: () => number }) => {
  const attrs = node?.attrs as Record<string, any> | undefined;
  const type: CalloutType = (attrs?.type as CalloutType) || "info";
  const IconComponent = iconMap[type];
  const styles = typeStyles[type];

  const handleTypeChange = (newType: CalloutType) => {
    updateAttributes({ type: newType });
  };

  return (
    <NodeViewWrapper className="my-2">
      <div
        data-callout=""
        data-type={type}
        className={`border-l-4 p-4 rounded-r-lg ${styles.container} ${selected ? "ring-2 ring-primary/30" : ""}`}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-1">
            <IconComponent size={20} color={styles.iconColor} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <select
                value={type}
                onChange={(e) => handleTypeChange(e.target.value as CalloutType)}
                className="bg-transparent border border-muted/50 rounded px-2 py-1.5 text-sm font-medium cursor-pointer text-foreground"
              >
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
              </select>
            </div>
            <NodeViewContent className="min-h-[1.5em]" />
          </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
};

export const Callout = Node.create<CalloutOptions>({
  name: "callout",

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(CalloutComponent, { attrs: this.options.HTMLAttributes });
  },

  group: "block",

  content: "block+",

  defining: true,

  isolating: true,

  addAttributes() {
    return {
      type: {
        default: "info" as CalloutType,
        parseHTML: (element) => (element.getAttribute("data-type") as CalloutType) || "info",
        renderHTML: (attributes) => {
          return {
            "data-type": attributes.type,
          };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "div[data-callout]",
      },
    ];
  },

  addCommands() {
    return {
      setCallout:
        (options = {}) =>
        ({ chain }) => {
          return chain()
            .insertContent({
              type: this.name,
              attrs: { type: options.type || "info" },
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
    return ["div", mergeAttributes({ "data-callout": "" }, HTMLAttributes), 0];
  },
});
