"use client";

import { memo, useMemo } from "react";
import { useFileSystem } from "@/context/FileSystemContext";
import { getAncestorChain } from "@/lib/fs/helpers";

export const BreadcrumbNav = memo(function BreadcrumbNav() {
  const { state, navigate } = useFileSystem();

  const chain = useMemo(
    () => getAncestorChain(state.nodes, state.currentDirId),
    [state.nodes, state.currentDirId],
  );

  return (
    <nav aria-label="Current folder path" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-zinc-600 dark:text-zinc-400">
        {chain.map((node, i) => {
          const isLast = i === chain.length - 1;
          return (
            <li key={node.id} className="flex items-center gap-1">
              {i > 0 && (
                <span className="text-zinc-400 dark:text-zinc-600" aria-hidden>
                  /
                </span>
              )}
              {isLast ? (
                <span
                  className="max-w-[12rem] truncate font-medium text-foreground md:max-w-md"
                  aria-current="page"
                >
                  {node.name}
                </span>
              ) : (
                <button
                  type="button"
                  className="max-w-[10rem] truncate rounded px-1 py-0.5 text-left underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground md:max-w-xs"
                  onClick={() => navigate(node.id)}
                >
                  {node.name}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
