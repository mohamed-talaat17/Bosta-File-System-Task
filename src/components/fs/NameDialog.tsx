"use client";

import { useEffect, useId, useRef } from "react";

type NameDialogProps = {
  open: boolean;
  /** Remounts the text field when the dialog context changes */
  fieldKey?: string;
  title: string;
  initialValue?: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: (name: string) => void;
};

export function NameDialog({
  open,
  fieldKey = "default",
  title,
  initialValue = "",
  confirmLabel,
  onClose,
  onConfirm,
}: NameDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open) {
      el.showModal();
      queueMicrotask(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    } else {
      el.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="w-[min(100%,24rem)] rounded-xl border border-zinc-200 bg-background p-0 text-foreground shadow-xl backdrop:bg-black/40 dark:border-zinc-700"
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <form
        className="flex flex-col gap-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const name = String(fd.get("name") ?? "").trim();
          if (name) onConfirm(name);
          dialogRef.current?.close();
          onClose();
        }}
      >
        <h2 id={titleId} className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">Name</span>
          <input
            key={fieldKey}
            ref={inputRef}
            name="name"
            type="text"
            defaultValue={initialValue}
            autoComplete="off"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base outline-none ring-foreground/20 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900"
            aria-required="true"
          />
        </label>
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800"
            onClick={() => {
              dialogRef.current?.close();
              onClose();
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-foreground px-3 py-2 text-sm font-medium text-background hover:opacity-90"
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
