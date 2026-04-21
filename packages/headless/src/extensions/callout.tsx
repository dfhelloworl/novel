import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type ReactNodeViewRendererOptions } from "@tiptap/react";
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

const InfoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4" />
    <path d="M12 8h.01" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const AlertTriangleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
);

const XCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="m15 9-6 6" />
    <path d="m9 9 6 6" />
  </svg>
);

const CalloutComponent = ({ node, updateAttributes, selected }: { node: Partial<ReactNodeViewRendererOptions>; updateAttributes: (attrs: Record<string, any>) => void; selected: boolean }) => {
  const attrs = node?.attrs as Record<string, any> | undefined;
  const type: CalloutType = (attrs?.type as CalloutType) || "info";

  const icons: Record<CalloutType, React.ReactNode> = {
    info: <InfoIcon />,
    success: <CheckCircleIcon />,
    warning: <AlertTriangleIcon />,
    error: <XCircleIcon />,
  };

  const styles: Record<CalloutType, string> = {
    info: "border-blue-500 bg-blue-50/50 dark:bg-blue-950/30",
    success: "border-green-500 bg-green-50/50 dark:bg-green-950/30",
    warning: "border-yellow-500 bg-yellow-50/50 dark:bg-yellow-950/30",
    error: "border-red-500 bg-red-50/50 dark:bg-red-950/30",
  };

  const iconColors: Record<CalloutType, string> = {
    info: "text-blue-500",
    success: "text-green-500",
    warning: "text-yellow-500",
    error: "text-red-500",
  };

  const handleTypeChange = (newType: CalloutType) => {
    updateAttributes({ type: newType });
  };

  return (
    <NodeViewWrapper>
      <div
        data-callout=""
        data-type={type}
        className={`border-l-4 p-4 my-3 rounded-r-lg ${styles[type]} ${selected ? "ring-2 ring-primary/30" : ""}`}
      >
        <div className="flex items-start gap-3">
          <div className={`flex-shrink-0 mt-0.5 ${iconColors[type]}`}>
            {icons[type]}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <select
                value={type}
                onChange={(e) => handleTypeChange(e.target.value as CalloutType)}
                className="bg-transparent border border-muted rounded px-2 py-1 text-sm font-medium cursor-pointer text-foreground"
              >
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
              </select>
            </div>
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
