"use client";

import { useCallback, useMemo, useState } from "react";
import { useFileSystem } from "@/context/FileSystemContext";
import { getRootId, siblingNames, validateName } from "@/lib/fs/helpers";
import type { NodesMap } from "@/lib/fs/types";
import { BreadcrumbNav } from "./BreadcrumbNav";
import { DirectoryListing } from "./DirectoryListing";
import { FileEditor } from "./FileEditor";
import { NameDialog } from "./NameDialog";
import { TreeView } from "./TreeView";

type DialogState =
  | { kind: "closed" }
  | { kind: "new-file" }
  | { kind: "new-folder" }
  | { kind: "rename"; nodeId: string };

function resolveDialog(dialog: DialogState, nodes: NodesMap): DialogState {
  if (dialog.kind === "rename" && !nodes[dialog.nodeId]) {
    return { kind: "closed" };
  }
  return dialog;
}

export function FileExplorer() {
  const { state, createFile, createDirectory, rename, remove } = useFileSystem();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogState>({ kind: "closed" });
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeDialog = resolveDialog(dialog, state.nodes);

  const selected = state.selectedId ? state.nodes[state.selectedId] : null;
  const rootId = getRootId();

  const renameNode =
    activeDialog.kind === "rename" ? state.nodes[activeDialog.nodeId] : null;

  const dialogProps = useMemo(() => {
    if (activeDialog.kind === "new-file") {
      return {
        open: true,
        title: "New file",
        initialValue: "",
        confirmLabel: "Create",
      } as const;
    }
    if (activeDialog.kind === "new-folder") {
      return {
        open: true,
        title: "New folder",
        initialValue: "",
        confirmLabel: "Create",
      } as const;
    }
    if (activeDialog.kind === "rename" && renameNode) {
      return {
        open: true,
        title: "Rename",
        initialValue: renameNode.name,
        confirmLabel: "Save",
      } as const;
    }
    return {
      open: false,
      title: "",
      initialValue: "",
      confirmLabel: "OK",
    } as const;
  }, [activeDialog, renameNode]);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 4000);
  }, []);

  const onConfirmName = useCallback(
    (name: string) => {
      const err = validateName(name);
      if (err) {
        showFeedback(err);
        return;
      }
      const parentId = state.currentDirId;
      if (activeDialog.kind === "new-file") {
        const taken = siblingNames(state.nodes, parentId);
        if (taken.has(name.toLowerCase())) {
          showFeedback("A file or folder with that name already exists here.");
          return;
        }
        createFile(parentId, name);
        return;
      }
      if (activeDialog.kind === "new-folder") {
        const taken = siblingNames(state.nodes, parentId);
        if (taken.has(name.toLowerCase())) {
          showFeedback("A file or folder with that name already exists here.");
          return;
        }
        createDirectory(parentId, name);
        return;
      }
      if (activeDialog.kind === "rename") {
        const node = state.nodes[activeDialog.nodeId];
        if (!node) return;
        const taken = siblingNames(state.nodes, node.parentId, node.id);
        if (taken.has(name.toLowerCase())) {
          showFeedback("That name is already used in this folder.");
          return;
        }
        rename(node.id, name);
      }
    },
    [activeDialog, createDirectory, createFile, rename, showFeedback, state.currentDirId, state.nodes],
  );

  const canRenameOrDelete =
    selected && selected.id !== rootId && activeDialog.kind === "closed";

  const closeDialog = useCallback(() => setDialog({ kind: "closed" }), []);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-foreground focus:px-3 focus:py-2 focus:text-background"
      >
        Skip to main content
      </a>

      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800 md:px-6">
        <div>
          <h1 className="text-lg font-semibold tracking-tight md:text-xl">File System</h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 md:text-sm">
            In-browser folders and text files (memory only)
          </p>
        </div>
        <button
          type="button"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100 md:hidden dark:border-zinc-600 dark:hover:bg-zinc-800"
          aria-expanded={sidebarOpen}
          aria-controls="fs-sidebar"
          onClick={() => setSidebarOpen((o) => !o)}
        >
          {sidebarOpen ? "Hide tree" : "Show tree"}
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside
          id="fs-sidebar"
          className={`${
            sidebarOpen ? "flex" : "hidden"
          } max-h-[40vh] shrink-0 border-b border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/40 md:flex md:max-h-none md:w-64 md:flex-col md:border-b-0 md:border-r lg:w-72`}
        >
          <TreeView />
        </aside>

        <div
          id="main-content"
          className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 p-4 md:p-6"
          tabIndex={-1}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <BreadcrumbNav />
            <div
              className="flex flex-wrap gap-2"
              role="toolbar"
              aria-label="File actions"
            >
              <button
                type="button"
                className="rounded-lg bg-foreground px-3 py-2 text-sm font-medium text-background hover:opacity-90"
                onClick={() => setDialog({ kind: "new-file" })}
              >
                New file
              </button>
              <button
                type="button"
                className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800"
                onClick={() => setDialog({ kind: "new-folder" })}
              >
                New folder
              </button>
              <button
                type="button"
                className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
                disabled={!canRenameOrDelete}
                onClick={() => {
                  if (!selected || selected.id === rootId) return;
                  setDialog({ kind: "rename", nodeId: selected.id });
                }}
              >
                Rename
              </button>
              <button
                type="button"
                className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/50"
                disabled={!canRenameOrDelete}
                onClick={() => {
                  if (!selected || selected.id === rootId) return;
                  const ok =
                    typeof window !== "undefined"
                      ? window.confirm(
                          `Delete “${selected.name}”${
                            selected.type === "directory"
                              ? " and everything inside it"
                              : ""
                          }?`,
                        )
                      : true;
                  if (ok) remove(selected.id);
                }}
              >
                Delete
              </button>
            </div>
          </div>

          {feedback && (
            <p
              className="rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100"
              role="status"
              aria-live="polite"
            >
              {feedback}
            </p>
          )}

          <div className="grid min-h-0 flex-1 gap-6 lg:grid-cols-2 lg:items-start">
            <div className="min-h-0 min-w-0">
              <DirectoryListing />
            </div>
            <div className="min-h-0 min-w-0 lg:sticky lg:top-4">
              <FileEditor />
            </div>
          </div>
        </div>
      </div>

      <NameDialog
        open={dialogProps.open}
        fieldKey={
          activeDialog.kind === "closed"
            ? "closed"
            : activeDialog.kind === "rename"
              ? `rename-${activeDialog.nodeId}`
              : activeDialog.kind
        }
        title={dialogProps.title}
        initialValue={dialogProps.initialValue}
        confirmLabel={dialogProps.confirmLabel}
        onClose={closeDialog}
        onConfirm={onConfirmName}
      />
    </div>
  );
}
