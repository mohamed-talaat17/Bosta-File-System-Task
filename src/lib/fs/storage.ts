import type { FileSystemState, FSNode, NodesMap } from "./types";
import { getRootId } from "./helpers";

const STORAGE_KEY = "bosta-fs-state";
const STORAGE_VERSION = 1;

type StoredShape = {
  v: number;
  nodes: NodesMap;
  currentDirId: string;
  selectedId: string | null;
  expandedIds: Record<string, boolean>;
};

function isFileNode(n: unknown): n is Extract<FSNode, { type: "file" }> {
  if (!n || typeof n !== "object") return false;
  const o = n as Record<string, unknown>;
  return (
    o.type === "file" &&
    typeof o.id === "string" &&
    typeof o.name === "string" &&
    typeof o.parentId === "string" &&
    typeof o.content === "string"
  );
}

function isDirNode(n: unknown): n is Extract<FSNode, { type: "directory" }> {
  if (!n || typeof n !== "object") return false;
  const o = n as Record<string, unknown>;
  return (
    o.type === "directory" &&
    typeof o.id === "string" &&
    typeof o.name === "string" &&
    typeof o.parentId === "string"
  );
}

function isFSNode(n: unknown): n is FSNode {
  return isFileNode(n) || isDirNode(n);
}

/** Returns null if JSON is missing, invalid, or fails structural checks. */
export function parseStoredFileSystemState(json: string | null): FileSystemState | null {
  if (!json) return null;
  try {
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== "object") return null;
    const o = parsed as Record<string, unknown>;
    if (o.v !== STORAGE_VERSION) return null;
    if (!o.nodes || typeof o.nodes !== "object") return null;
    const nodes: NodesMap = {};
    for (const [key, val] of Object.entries(o.nodes as Record<string, unknown>)) {
      if (!isFSNode(val) || val.id !== key) return null;
      nodes[key] = val;
    }
    const rootId = getRootId();
    const root = nodes[rootId];
    if (!root || root.type !== "directory" || root.parentId !== "") return null;
    if (typeof o.currentDirId !== "string" || !nodes[o.currentDirId]) return null;
    const cur = nodes[o.currentDirId];
    if (cur.type !== "directory") return null;
    const selectedId =
      typeof o.selectedId === "string" && nodes[o.selectedId] ? o.selectedId : null;
    if (!o.expandedIds || typeof o.expandedIds !== "object") return null;
    const expandedIds: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(o.expandedIds as Record<string, unknown>)) {
      if (typeof v === "boolean") expandedIds[k] = v;
    }
    if (!expandedIds[rootId]) expandedIds[rootId] = true;
    for (const n of Object.values(nodes)) {
      if (n.id === rootId) {
        if (n.parentId !== "") return null;
        continue;
      }
      if (!n.parentId || !nodes[n.parentId]) return null;
    }
    return {
      nodes,
      currentDirId: o.currentDirId,
      selectedId,
      expandedIds,
    };
  } catch {
    return null;
  }
}

export function loadFileSystemState(): FileSystemState | null {
  if (typeof window === "undefined") return null;
  try {
    return parseStoredFileSystemState(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveFileSystemState(state: FileSystemState): void {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredShape = {
      v: STORAGE_VERSION,
      nodes: state.nodes,
      currentDirId: state.currentDirId,
      selectedId: state.selectedId,
      expandedIds: state.expandedIds,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* quota / private mode */
  }
}
