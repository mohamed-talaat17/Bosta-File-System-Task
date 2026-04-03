"use client";

import { memo, useCallback, useMemo } from "react";
import { useFileSystem } from "@/context/FileSystemContext";
import { getChildren, sortNodesForDisplay } from "@/lib/fs/helpers";
import type { FSNode } from "@/lib/fs/types";

type RowProps = {
  node: FSNode;
  onActivate: (node: FSNode) => void;
};

const Row = memo(function Row({ node, onActivate }: RowProps) {
  const { state, select } = useFileSystem();
  const isDir = node.type === "directory";
  const selected = state.selectedId === node.id;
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

  return (
    <tr
      className={`border-b border-zinc-200/80 dark:border-zinc-800 ${
        selected ? "bg-zinc-100 dark:bg-zinc-900/80" : ""
      }`}
    >
      <td className="px-3 py-2">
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

export const DirectoryListing = memo(function DirectoryListing() {
  const { state, navigate, select } = useFileSystem();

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

  if (entries.length === 0) {
    return (
      <div
        className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
        role="status"
      >
        <p className="font-medium text-foreground">This folder is empty</p>
        <p className="mt-1">Create a file or folder using the toolbar.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
      <table className="w-full min-w-[280px] border-collapse text-left text-sm">
        <caption className="sr-only">Files and folders in the current directory</caption>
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
            <Row key={node.id} node={node} onActivate={onActivate} />
          ))}
        </tbody>
      </table>
    </div>
  );
});
