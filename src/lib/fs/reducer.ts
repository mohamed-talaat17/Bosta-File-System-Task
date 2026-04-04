import type { FileSystemAction, FileSystemState, NodesMap } from "./types";
import {
  collectDescendantIds,
  createId,
  getRootId,
  initialNodes,
  siblingNames,
  validateName,
} from "./helpers";

export function getInitialFileSystemState(): FileSystemState {
  return {
    nodes: initialNodes(),
    currentDirId: getRootId(),
    selectedId: null,
    expandedIds: { [getRootId()]: true },
  };
}

function deleteIds(nodes: NodesMap, ids: string[]): NodesMap {
  const next = { ...nodes };
  for (const id of ids) delete next[id];
  return next;
}

export function fileSystemReducer(
  state: FileSystemState,
  action: FileSystemAction,
): FileSystemState {
  const rootId = getRootId();

  switch (action.type) {
    case "NAVIGATE": {
      const target = state.nodes[action.dirId];
      if (!target || target.type !== "directory") return state;
      return { ...state, currentDirId: action.dirId, selectedId: null };
    }

    case "SELECT":
      return { ...state, selectedId: action.id };

    case "CREATE_FILE": {
      const parent = state.nodes[action.parentId];
      if (!parent || parent.type !== "directory") return state;
      const err = validateName(action.name);
      if (err) return state;
      const taken = siblingNames(state.nodes, action.parentId);
      if (taken.has(action.name.toLowerCase())) return state;
      const id = createId();
      const node = {
        id,
        type: "file" as const,
        name: action.name.trim(),
        parentId: action.parentId,
        content: "",
      };
      return {
        ...state,
        nodes: { ...state.nodes, [id]: node },
        selectedId: id,
        expandedIds: { ...state.expandedIds, [action.parentId]: true },
      };
    }

    case "CREATE_DIRECTORY": {
      const parent = state.nodes[action.parentId];
      if (!parent || parent.type !== "directory") return state;
      const err = validateName(action.name);
      if (err) return state;
      const taken = siblingNames(state.nodes, action.parentId);
      if (taken.has(action.name.toLowerCase())) return state;
      const id = createId();
      const node = {
        id,
        type: "directory" as const,
        name: action.name.trim(),
        parentId: action.parentId,
      };
      return {
        ...state,
        nodes: { ...state.nodes, [id]: node },
        selectedId: id,
        expandedIds: { ...state.expandedIds, [action.parentId]: true, [id]: false },
      };
    }

    case "RENAME": {
      if (action.id === rootId) return state;
      const node = state.nodes[action.id];
      if (!node) return state;
      const err = validateName(action.name);
      if (err) return state;
      const taken = siblingNames(state.nodes, node.parentId, action.id);
      if (taken.has(action.name.toLowerCase())) return state;
      return {
        ...state,
        nodes: {
          ...state.nodes,
          [action.id]: { ...node, name: action.name.trim() },
        },
      };
    }

    case "DELETE": {
      if (action.id === rootId) return state;
      const node = state.nodes[action.id];
      if (!node) return state;
      const ids = collectDescendantIds(state.nodes, action.id);
      const nextNodes = deleteIds(state.nodes, ids);
      let currentDirId = state.currentDirId;
      const deletedSet = new Set(ids);
      if (deletedSet.has(currentDirId)) {
        const fallback =
          node.parentId && nextNodes[node.parentId] ? node.parentId : rootId;
        currentDirId = fallback;
      }
      return {
        ...state,
        nodes: nextNodes,
        currentDirId,
        selectedId:
          state.selectedId && deletedSet.has(state.selectedId)
            ? null
            : state.selectedId,
        expandedIds: Object.fromEntries(
          Object.entries(state.expandedIds).filter(([k]) => !deletedSet.has(k)),
        ),
      };
    }

    case "SET_FILE_CONTENT": {
      const node = state.nodes[action.id];
      if (!node || node.type !== "file") return state;
      return {
        ...state,
        nodes: {
          ...state.nodes,
          [action.id]: { ...node, content: action.content },
        },
      };
    }

    case "TOGGLE_EXPANDED": {
      const n = state.nodes[action.id];
      if (!n || n.type !== "directory") return state;
      const cur = !!state.expandedIds[action.id];
      return {
        ...state,
        expandedIds: { ...state.expandedIds, [action.id]: !cur },
      };
    }

    case "EXPAND": {
      const n = state.nodes[action.id];
      if (!n || n.type !== "directory") return state;
      return {
        ...state,
        expandedIds: { ...state.expandedIds, [action.id]: true },
      };
    }

    case "MOVE": {
      const { id, newParentId } = action;
      if (id === rootId) return state;
      const node = state.nodes[id];
      if (!node) return state;
      const targetDir = state.nodes[newParentId];
      if (!targetDir || targetDir.type !== "directory") return state;
      if (node.parentId === newParentId) return state;
      const subtree = new Set(collectDescendantIds(state.nodes, id));
      if (subtree.has(newParentId)) return state;
      const taken = siblingNames(state.nodes, newParentId, id);
      if (taken.has(node.name.toLowerCase())) return state;
      return {
        ...state,
        nodes: {
          ...state.nodes,
          [id]: { ...node, parentId: newParentId },
        },
        expandedIds: { ...state.expandedIds, [newParentId]: true },
      };
    }

    case "HYDRATE":
      return action.state;

    default:
      return state;
  }
}
