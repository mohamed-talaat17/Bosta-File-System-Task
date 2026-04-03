import type { FSNode, NodesMap } from "./types";

const ROOT_ID = "root";

export function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getRootId(): string {
  return ROOT_ID;
}

export function initialNodes(): NodesMap {
  const welcomeId = createId();
  const docsId = createId();
  return {
    [ROOT_ID]: { id: ROOT_ID, type: "directory", name: "Root", parentId: "" },
    [docsId]: {
      id: docsId,
      type: "directory",
      name: "Documents",
      parentId: ROOT_ID,
    },
    [welcomeId]: {
      id: welcomeId,
      type: "file",
      name: "welcome.txt",
      parentId: ROOT_ID,
      content:
        "Welcome to the browser file system.\n\nCreate folders, add files, and edit text — all in memory.",
    },
  };
}

export function getChildren(nodes: NodesMap, parentId: string): FSNode[] {
  return Object.values(nodes).filter((n) => n.parentId === parentId);
}

export function siblingNames(nodes: NodesMap, parentId: string, excludeId?: string): Set<string> {
  const set = new Set<string>();
  for (const n of getChildren(nodes, parentId)) {
    if (excludeId && n.id === excludeId) continue;
    set.add(n.name.toLowerCase());
  }
  return set;
}

export function normalizeEntryName(raw: string): string {
  return raw.trim().replace(/\\/g, "/").split("/").filter(Boolean).join("/");
}

export function validateName(name: string): string | null {
  const n = name.trim();
  if (!n) return "Name is required.";
  if (n.includes("/") || n.includes("\\")) return "Name cannot contain path separators.";
  if (n === "." || n === "..") return "Invalid name.";
  return null;
}

export function collectDescendantIds(nodes: NodesMap, id: string): string[] {
  const out: string[] = [];
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop()!;
    out.push(cur);
    for (const child of getChildren(nodes, cur)) {
      if (child.type === "directory") stack.push(child.id);
      else out.push(child.id);
    }
  }
  return out;
}

export function getAncestorChain(nodes: NodesMap, dirId: string): FSNode[] {
  const chain: FSNode[] = [];
  let cur: string | undefined = dirId;
  const seen = new Set<string>();
  while (cur && nodes[cur] && !seen.has(cur)) {
    seen.add(cur);
    chain.push(nodes[cur]);
    if (cur === getRootId()) break;
    cur = nodes[cur].parentId || undefined;
  }
  return chain.reverse();
}

export function sortNodesForDisplay(a: FSNode, b: FSNode): number {
  if (a.type !== b.type) return a.type === "directory" ? -1 : 1;
  return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
}
