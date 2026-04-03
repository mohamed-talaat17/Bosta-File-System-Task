"use client";

import { memo, useCallback, useId } from "react";
import { useFileSystem } from "@/context/FileSystemContext";

export const FileEditor = memo(function FileEditor() {
  const { state, setFileContent } = useFileSystem();
  const labelId = useId();
  const selected = state.selectedId ? state.nodes[state.selectedId] : null;
  const isFile = selected?.type === "file";

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (selected?.type === "file") {
        setFileContent(selected.id, e.target.value);
      }
    },
    [selected, setFileContent],
  );

  if (!isFile || !selected) {
    return (
      <section
        aria-labelledby={labelId}
        className="flex min-h-48 flex-col rounded-xl border border-dashed border-zinc-300 p-6 dark:border-zinc-700"
      >
        <h2 id={labelId} className="text-sm font-semibold text-foreground">
          Editor
        </h2>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          Select a file in the list or tree to view and edit its contents. Changes stay in this
          browser session only.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby={labelId}
      className="flex min-h-0 flex-1 flex-col rounded-xl border border-zinc-200 dark:border-zinc-800"
    >
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
        <h2 id={labelId} className="truncate text-sm font-semibold">
          Editing <span className="font-mono text-zinc-700 dark:text-zinc-300">{selected.name}</span>
        </h2>
      </div>
      <label htmlFor={`${labelId}-textarea`} className="sr-only">
        File content for {selected.name}
      </label>
      <textarea
        key={selected.id}
        id={`${labelId}-textarea`}
        className="min-h-64 flex-1 resize-y bg-transparent p-3 font-mono text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground/20 md:min-h-80"
        value={selected.content}
        onChange={onChange}
        spellCheck={false}
        autoComplete="off"
      />
    </section>
  );
});
