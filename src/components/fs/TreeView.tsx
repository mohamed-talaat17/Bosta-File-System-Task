"use client";

import { memo, useCallback, useMemo, useState } from "react";
import { useFileSystem } from "@/context/FileSystemContext";
import { readDragNodeId, setDragNodeId } from "@/lib/fs/dnd";
import { getChildren, getRootId, sortNodesForDisplay } from "@/lib/fs/helpers";
import type { FSNode } from "@/lib/fs/types";

type TreeItemProps = {
  node: FSNode;
  depth: number;
  dropTargetId: string | null;
  setDropTargetId: (id: string | null) => void;
};

const TreeItem = memo(function TreeItem({
  node,
  depth,
  dropTargetId,
  setDropTargetId,
}: TreeItemProps) {
  const { state, navigate, select, toggleExpanded, expand, move } = useFileSystem();

  const isDir = node.type === "directory";
  const expanded = !!state.expandedIds[node.id];
  const isCurrent = state.currentDirId === node.id;
  const isSelected = state.selectedId === node.id;
  const isDropTarget = isDir && dropTargetId === node.id;

  const children = useMemo(() => {
    if (!isDir || !expanded) return [];
    return getChildren(state.nodes, node.id).sort(sortNodesForDisplay);
  }, [state.nodes, node.id, isDir, expanded]);

  const onFolderOpen = useCallback(() => {
    select(node.id);
    expand(node.id);
    navigate(node.id);
  }, [select, expand, navigate, node.id]);

  const onToggle = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      toggleExpanded(node.id);
    },
    [toggleExpanded, node.id],
  );

  const onFileClick = useCallback(() => {
    select(node.id);
  }, [select, node.id]);

  const onDragStart = useCallback(
    (e: React.DragEvent) => {
      setDragNodeId(e.dataTransfer, node.id);
    },
    [node.id],
  );

  const onDragEnd = useCallback(() => {
    setDropTargetId(null);
  }, [setDropTargetId]);

  const onDragOverFolder = useCallback(
    (e: React.DragEvent) => {
      if (!isDir) return;
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = "move";
      setDropTargetId(node.id);
    },
    [isDir, node.id, setDropTargetId],
  );

  const onDragLeaveFolder = useCallback(
    (e: React.DragEvent) => {
      if (!isDir) return;
      const next = e.relatedTarget as Node | null;
      if (e.currentTarget.contains(next)) return;
      setDropTargetId(null);
    },
    [isDir, setDropTargetId],
  );

  const onDropFolder = useCallback(
    (e: React.DragEvent) => {
      if (!isDir) return;
      e.preventDefault();
      e.stopPropagation();
      const draggedId = readDragNodeId(e.dataTransfer);
      setDropTargetId(null);
      if (draggedId && draggedId !== node.id) move(draggedId, node.id);
    },
    [isDir, move, node.id, setDropTargetId],
  );

  const pad = 8 + depth * 12;

  if (isDir) {
    return (
      <li
        role="treeitem"
        aria-expanded={expanded}
        aria-selected={isSelected}
        className="select-none"
      >
        <div
          draggable
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onDragOver={onDragOverFolder}
          onDragLeave={onDragLeaveFolder}
          onDrop={onDropFolder}
          className={`flex w-full items-center rounded-md text-left text-sm outline-none focus-within:ring-2 focus-within:ring-foreground/25 ${
            isCurrent
              ? "bg-zinc-200/80 dark:bg-zinc-800/80"
              : "hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
          } ${isDropTarget ? "bg-sky-100/90 ring-2 ring-sky-500 dark:bg-sky-950/40" : ""}`}
          style={{ paddingLeft: pad }}
        >
          <button
            type="button"
            className="flex h-8 w-6 shrink-0 items-center justify-center rounded text-zinc-500 hover:text-foreground"
            aria-label={expanded ? "Collapse" : "Expand"}
            onClick={onToggle}
            tabIndex={-1}
          >
            <span className="text-xs" aria-hidden>
              {expanded ? "▾" : "▸"}
            </span>
          </button>
          <button
            type="button"
            className="flex min-h-8 flex-1 items-center gap-2 py-1.5 pr-2 text-left"
            onClick={onFolderOpen}
          >
            <span className="text-base" aria-hidden>
              📁
            </span>
            <span className="truncate">{node.name}</span>
          </button>
        </div>
        {expanded && children.length > 0 && (
          <ul role="group" className="pl-0">
            {children.map((c) => (
              <TreeItem
                key={c.id}
                node={c}
                depth={depth + 1}
                dropTargetId={dropTargetId}
                setDropTargetId={setDropTargetId}
              />
            ))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <li role="treeitem" aria-selected={isSelected} className="select-none">
      <button
        type="button"
        draggable
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        className={`flex w-full items-center gap-2 rounded-md py-1.5 pr-2 text-left text-sm hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground dark:hover:bg-zinc-800/60 ${
          isSelected ? "bg-zinc-200/80 dark:bg-zinc-800/80" : ""
        }`}
        style={{ paddingLeft: pad + 24 }}
        onClick={onFileClick}
      >
        <span className="text-base" aria-hidden>
          📄
        </span>
        <span className="truncate">{node.name}</span>
      </button>
    </li>
  );
});

export const TreeView = memo(function TreeView() {
  const { state, toggleExpanded, expand, navigate, select, move } = useFileSystem();
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const rootId = getRootId();
  const root = state.nodes[rootId];
  const rootIsDir = !!root && root.type === "directory";
  const expanded = rootIsDir ? !!state.expandedIds[rootId] : false;
  const rootDrop = dropTargetId === rootId;

  const topChildren = useMemo(() => {
    if (!rootIsDir || !expanded) return [];
    return getChildren(state.nodes, rootId).sort(sortNodesForDisplay);
  }, [state.nodes, rootId, expanded, rootIsDir]);

  const onRootToggle = useCallback(() => {
    toggleExpanded(rootId);
  }, [toggleExpanded, rootId]);

  const onRootOpen = useCallback(() => {
    expand(rootId);
    navigate(rootId);
    select(null);
  }, [expand, navigate, select, rootId]);

  const onDragOverRoot = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = "move";
      setDropTargetId(rootId);
    },
    [rootId],
  );

  const onDragLeaveRoot = useCallback((e: React.DragEvent) => {
    const next = e.relatedTarget as Node | null;
    if (e.currentTarget.contains(next)) return;
    setDropTargetId(null);
  }, []);

  const onDropRoot = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const draggedId = readDragNodeId(e.dataTransfer);
      setDropTargetId(null);
      if (draggedId && draggedId !== rootId) move(draggedId, rootId);
    },
    [move, rootId],
  );

  if (!rootIsDir || !root) return null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        Explorer
      </p>
      <p className="mb-2 text-xs text-zinc-500 dark:text-zinc-600">
        Drag items onto folders (including Root) to move them.
      </p>
      <ul
        role="tree"
        aria-label="File and folder tree"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1"
      >
        <li
          role="treeitem"
          aria-expanded={expanded}
          aria-selected={state.selectedId === rootId}
          className="select-none"
        >
          <div
            onDragOver={onDragOverRoot}
            onDragLeave={onDragLeaveRoot}
            onDrop={onDropRoot}
            className={`flex w-full items-center rounded-md text-sm ${
              state.currentDirId === rootId
                ? "bg-zinc-200/80 dark:bg-zinc-800/80"
                : ""
            } ${rootDrop ? "ring-2 ring-sky-500 ring-offset-2 ring-offset-zinc-50 dark:ring-offset-zinc-950" : ""}`}
          >
            <button
              type="button"
              className="flex h-8 w-6 shrink-0 items-center justify-center rounded text-zinc-500 hover:text-foreground"
              aria-label={expanded ? "Collapse root" : "Expand root"}
              onClick={onRootToggle}
            >
              <span className="text-xs" aria-hidden>
                {expanded ? "▾" : "▸"}
              </span>
            </button>
            <button
              type="button"
              className="flex min-h-8 flex-1 items-center gap-2 py-1.5 pr-2 text-left"
              onClick={onRootOpen}
            >
              <span className="text-base" aria-hidden>
                📁
              </span>
              <span className="truncate font-medium">{root.name}</span>
            </button>
          </div>
          {expanded && topChildren.length > 0 && (
            <ul role="group" className="pl-0">
              {topChildren.map((c) => (
                <TreeItem
                  key={c.id}
                  node={c}
                  depth={1}
                  dropTargetId={dropTargetId}
                  setDropTargetId={setDropTargetId}
                />
              ))}
            </ul>
          )}
        </li>
      </ul>
    </div>
  );
});
