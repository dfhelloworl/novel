import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import type { Node, Mark } from "@tiptap/pm/model";
import type { EditorState, Transaction } from "@tiptap/pm/state";

export const FootnotePluginKey = new PluginKey("footnote");

export interface FootnoteOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    footnote: {
      addFootnote: () => ReturnType;
    };
  }
}

function generateFootnoteId(): string {
  return `fn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function collectFootnoteMarks(doc: Node): { id: string; pos: number }[] {
  const marks: { id: string; pos: number }[] = [];
  doc.descendants((node, pos) => {
    node.marks.forEach((mark: Mark) => {
      if (mark.type.name === "footnoteMark" && mark.attrs.id) {
        marks.push({ id: mark.attrs.id as string, pos });
      }
    });
  });
  return marks;
}

function collectFootnoteItems(doc: Node): { id: string; pos: number; node: Node }[] {
  const items: { id: string; pos: number; node: Node }[] = [];
  doc.descendants((node, pos) => {
    if (node.type.name === "footnoteItem" && node.attrs.id) {
      items.push({ id: node.attrs.id as string, pos, node });
    }
  });
  return items;
}

function findFootnoteList(doc: Node): { pos: number; node: Node } | null {
  let result: { pos: number; node: Node } | null = null;
  doc.descendants((node, pos) => {
    if (node.type.name === "footnoteList") {
      result = { pos, node };
      return false;
    }
  });
  return result;
}

export const Footnote = Extension.create<FootnoteOptions>({
  name: "footnote",

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addCommands() {
    return {
      addFootnote:
        () =>
        ({ state, tr, dispatch }) => {
          const { from, to } = state.selection;
          const footnoteId = generateFootnoteId();

          if (dispatch) {
            let transaction = tr;

            if (from !== to) {
              const markType = state.schema.marks.footnoteMark;
              if (markType) {
                const mark = markType.create({ id: footnoteId, number: null });
                transaction = transaction.addMark(from, to, mark);
              }
            } else {
              const markType = state.schema.marks.footnoteMark;
              if (markType) {
                const textNode = state.schema.text(" ", [markType.create({ id: footnoteId, number: null })]);
                transaction = transaction.insert(from, textNode);
              }
            }

            dispatch(transaction);
          }

          return true;
        },
    };
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: FootnotePluginKey,

        appendTransaction: (
          transactions: readonly Transaction[],
          oldState: EditorState,
          newState: EditorState
        ) => {
          let docChanged = false;
          transactions.forEach((tr) => {
            if (tr.docChanged) {
              docChanged = true;
            }
          });

          if (!docChanged) {
            return null;
          }

          const tr = newState.tr;
          const oldDoc = oldState.doc;
          const newDoc = newState.doc;

          const oldFootnoteMarks = collectFootnoteMarks(oldDoc);
          const newFootnoteMarks = collectFootnoteMarks(newDoc);

          const oldIds = new Set(oldFootnoteMarks.map((m) => m.id));
          const newIds = new Set(newFootnoteMarks.map((m) => m.id));

          const addedIds = newFootnoteMarks.filter((m) => !oldIds.has(m.id)).map((m) => m.id);
          const removedIds = oldFootnoteMarks.filter((m) => !newIds.has(m.id)).map((m) => m.id);

          let footnoteList = findFootnoteList(newDoc);

          if (addedIds.length > 0) {
            if (!footnoteList) {
              const endPos = newDoc.content.size - 1;
              const footnoteListType = newState.schema.nodes.footnoteList;
              if (footnoteListType) {
                const footnoteListNode = footnoteListType.createAndFill();
                if (footnoteListNode) {
                  tr.insert(endPos, footnoteListNode);
                  const newDocAfterInsert = tr.doc;
                  footnoteList = findFootnoteList(newDocAfterInsert);
                }
              }
            }

            if (footnoteList) {
              const currentItems = collectFootnoteItems(tr.doc);
              const nextNumber = currentItems.length + 1;

              addedIds.forEach((id, index) => {
                const footnoteItemType = tr.doc.type.schema.nodes.footnoteItem;
                if (footnoteItemType) {
                  const footnoteItemNode = footnoteItemType.createAndFill(
                    { id, number: nextNumber + index },
                    tr.doc.type.schema.text("")
                  );

                  if (footnoteItemNode) {
                    const listNode = footnoteList!.node;
                    const insertPos = footnoteList!.pos + listNode.nodeSize - 1;
                    tr.insert(insertPos, footnoteItemNode);
                  }
                }
              });
            }
          }

          if (removedIds.length > 0) {
            const items = collectFootnoteItems(tr.doc);
            const itemsToRemove = items.filter((item) => removedIds.includes(item.id));

            itemsToRemove.forEach((item) => {
              const start = item.pos;
              const end = item.pos + item.node.nodeSize;
              tr.delete(start, end);
            });
          }

          const currentMarks = collectFootnoteMarks(tr.doc);
          const currentItems = collectFootnoteItems(tr.doc);

          const idToNumber: Map<string, number> = new Map();
          const marksByOrder = currentMarks.sort((a, b) => a.pos - b.pos);
          marksByOrder.forEach((mark, index) => {
            idToNumber.set(mark.id, index + 1);
          });

          let needsRenumbering = false;
          currentItems.forEach((item) => {
            const expectedNumber = idToNumber.get(item.id);
            if (expectedNumber !== undefined && item.node.attrs.number !== expectedNumber) {
              needsRenumbering = true;
            }
          });

          currentMarks.forEach((mark) => {
            const expectedNumber = idToNumber.get(mark.id);
            tr.doc.nodesBetween(mark.pos, mark.pos + 1, (node, nodePos) => {
              node.marks.forEach((m: Mark) => {
                if (m.type.name === "footnoteMark" && m.attrs.id === mark.id) {
                  if (m.attrs.number !== expectedNumber) {
                    needsRenumbering = true;
                  }
                }
              });
            });
          });

          if (needsRenumbering) {
            const newIdToNumber: Map<string, number> = new Map();
            const sortedMarks = collectFootnoteMarks(tr.doc).sort((a, b) => a.pos - b.pos);
            sortedMarks.forEach((mark, index) => {
              newIdToNumber.set(mark.id, index + 1);
            });

            const markPositions: { id: string; from: number; to: number }[] = [];
            tr.doc.descendants((node, pos) => {
              node.marks.forEach((mark: Mark) => {
                if (mark.type.name === "footnoteMark" && mark.attrs.id) {
                  const from = pos;
                  const to = pos + node.nodeSize;
                  markPositions.push({ id: mark.attrs.id as string, from, to });
                }
              });
            });

            const processedRanges: Set<string> = new Set();
            markPositions.forEach(({ id, from, to }) => {
              const rangeKey = `${from}-${to}`;
              if (processedRanges.has(rangeKey)) {
                return;
              }
              processedRanges.add(rangeKey);

              const newNumber = newIdToNumber.get(id);
              if (newNumber !== undefined) {
                const markType = tr.doc.type.schema.marks.footnoteMark;
                if (markType) {
                  const newMark = markType.create({ id, number: newNumber });

                  let hasOldMark = false;
                  tr.doc.nodesBetween(from, to, (node) => {
                    node.marks.forEach((m: Mark) => {
                      if (m.type.name === "footnoteMark" && m.attrs.id === id) {
                        hasOldMark = true;
                      }
                    });
                  });

                  if (hasOldMark) {
                    tr.removeMark(from, to, markType);
                    tr.addMark(from, to, newMark);
                  }
                }
              }
            });

            const itemsAfterRemoval = collectFootnoteItems(tr.doc);
            itemsAfterRemoval.forEach((item) => {
              const newNumber = newIdToNumber.get(item.id);
              if (newNumber !== undefined && item.node.attrs.number !== newNumber) {
                tr.setNodeMarkup(item.pos, undefined, {
                  ...item.node.attrs,
                  number: newNumber,
                });
              }
            });
          }

          if (!tr.steps.length) {
            return null;
          }

          return tr;
        },
      }),
    ];
  },
});
