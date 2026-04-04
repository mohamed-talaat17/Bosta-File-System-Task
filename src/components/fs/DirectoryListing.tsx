"use client";

import { memo, useCallback, useMemo, useState } from "react";
import { useFileSystem } from "@/context/FileSystemContext";
import { readDragNodeId, setDragNodeId } from "@/lib/fs/dnd";
import { getChildren, getRootId, sortNodesForDisplay } from "@/lib/fs/helpers";
import type { FSNode } from "@/lib/fs/types";

type RowProps = {
  node: FSNode;
  onActivate: (node: FSNode) => void;
  dropHighlightId: string | null;
  setDropHighlightId: (id: string | null) => void;
};

const Row = memo(function Row({
  node,
  onActivate,
  dropHighlightId,
  setDropHighlightId,
}: RowProps) {
  const { state, select, move } = useFileSystem();
  const isDir = node.type === "directory";
  const selected = state.selectedId === node.id;
  const rootId = getRootId();
  const canDrag = node.id !== rootId;
  const isDropTarget = isDir && dropHighlightId === node.id;

  const onClick = useCallback(() => {
    select(node.id);
  }, [select, node.id]);

  const onDoubleClick = useCallback(() => {
    onActivate(node);
  }, [onActivate, node]);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onActivate(node);
      }
    },
    [onActivate, node],
  );

  const onDragStart = useCallback(
    (e: React.DragEvent) => {
      if (!canDrag) {
        e.preventDefault();
        return;
      }
      setDragNodeId(e.dataTransfer, node.id);
    },
    [canDrag, node.id],
  );

  const onDragEnd = useCallback(() => {
    setDropHighlightId(null);
  }, [setDropHighlightId]);

  const onDragOverFolder = useCallback(
    (e: React.DragEvent) => {
      if (!isDir) return;
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = "move";
      setDropHighlightId(node.id);
    },
    [isDir, node.id, setDropHighlightId],
  );

  const onDragLeaveFolder = useCallback(
    (e: React.DragEvent) => {
      if (!isDir) return;
      const next = e.relatedTarget as Node | null;
      if (e.currentTarget.contains(next)) return;
      setDropHighlightId(null);
    },
    [isDir, setDropHighlightId],
  );

  const onDropFolder = useCallback(
    (e: React.DragEvent) => {
      if (!isDir) return;
      e.preventDefault();
      e.stopPropagation();
      const draggedId = readDragNodeId(e.dataTransfer);
      setDropHighlightId(null);
      if (draggedId && draggedId !== node.id) move(draggedId, node.id);
    },
    [isDir, move, node.id, setDropHighlightId],
  );

  return (
    <tr
      draggable={canDrag}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`border-b border-zinc-200/80 dark:border-zinc-800 ${
        selected ? "bg-zinc-100 dark:bg-zinc-900/80" : ""
      } ${isDropTarget ? "bg-sky-100/90 ring-2 ring-inset ring-sky-500 dark:bg-sky-950/40" : ""}`}
    >
      <td
        className="px-3 py-2"
        onDragOver={isDir ? onDragOverFolder : undefined}
        onDragLeave={isDir ? onDragLeaveFolder : undefined}
        onDrop={isDir ? onDropFolder : undefined}
      >
        <button
          type="button"
          className="flex w-full max-w-md items-center gap-2 rounded text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          onClick={onClick}
          onDoubleClick={onDoubleClick}
          onKeyDown={onKeyDown}
        >
          <span aria-hidden>{isDir ? "📁" : "📄"}</span>
          <span className="truncate font-medium">{node.name}</span>
        </button>
      </td>
      <td className="hidden px-3 py-2 text-sm text-zinc-600 sm:table-cell dark:text-zinc-400">
        {isDir ? "Folder" : "File"}
      </td>
    </tr>
  );
});

function dropListingHandlers(
  currentDirId: string,
  move: (id: string, parent: string) => void,
  setDropHighlightId: (id: string | null) => void,
) {
  return {
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      setDropHighlightId(currentDirId);
    },
    onDragLeave: (e: React.DragEvent) => {
      const next = e.relatedTarget as Node | null;
      if (e.currentTarget.contains(next)) return;
      setDropHighlightId(null);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      const draggedId = readDragNodeId(e.dataTransfer);
      setDropHighlightId(null);
      if (draggedId) move(draggedId, currentDirId);
    },
  };
}

export const DirectoryListing = memo(function DirectoryListing() {
  const { state, navigate, select, move } = useFileSystem();
  const [dropHighlightId, setDropHighlightId] = useState<string | null>(null);

  const entries = useMemo(
    () => getChildren(state.nodes, state.currentDirId).sort(sortNodesForDisplay),
    [state.nodes, state.currentDirId],
  );

  const onActivate = useCallback(
    (node: FSNode) => {
      if (node.type === "directory") {
        navigate(node.id);
        select(null);
        return;
      }
      select(node.id);
    },
    [navigate, select],
  );

  const listingDrop = useMemo(
    () => dropListingHandlers(state.currentDirId, move, setDropHighlightId),
    [state.currentDirId, move],
  );

  const listingHighlighted = dropHighlightId === state.currentDirId;

  if (entries.length === 0) {
    return (
      <div
        role="status"
        {...listingDrop}
        className={`rounded-xl border border-dashed p-8 text-center text-sm transition-colors ${
          listingHighlighted
            ? "border-sky-500 bg-sky-50 dark:border-sky-600 dark:bg-sky-950/30"
            : "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
        }`}
      >
        <p className="font-medium text-foreground">This folder is empty</p>
        <p className="mt-1">Create items from the toolbar, or drop files and folders here to move them.</p>
      </div>
    );
  }

  return (
    <div
      {...listingDrop}
      className={`overflow-x-auto rounded-xl border transition-colors ${
        listingHighlighted
          ? "border-sky-500 ring-2 ring-sky-500/30 dark:border-sky-600"
          : "border-zinc-200 dark:border-zinc-800"
      }`}
    >
      <table className="w-full min-w-[280px] border-collapse text-left text-sm">
        <caption className="sr-only">
          Files and folders in the current directory. Drag rows onto folders or the list edge to move.
        </caption>
        <thead className="bg-zinc-50 text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:bg-zinc-900/50 dark:text-zinc-400">
          <tr>
            <th scope="col" className="px-3 py-2">
              Name
            </th>
            <th scope="col" className="hidden px-3 py-2 sm:table-cell">
              Type
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((node) => (
            <Row
              key={node.id}
              node={node}
              onActivate={onActivate}
              dropHighlightId={dropHighlightId}
              setDropHighlightId={setDropHighlightId}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
});
