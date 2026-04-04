/** Root uses empty parentId; all other nodes reference their parent folder id. */
export type FSNode =
  | {
      id: string;
      type: "file";
      name: string;
      parentId: string;
      content: string;
    }
  | {
      id: string;
      type: "directory";
      name: string;
      parentId: string;
    };

export type NodesMap = Record<string, FSNode>;

export type FileSystemState = {
  nodes: NodesMap;
  currentDirId: string;
  selectedId: string | null;
  expandedIds: Record<string, boolean>;
};

export type FileSystemAction =
  | { type: "NAVIGATE"; dirId: string }
  | { type: "SELECT"; id: string | null }
  | { type: "CREATE_FILE"; parentId: string; name: string }
  | { type: "CREATE_DIRECTORY"; parentId: string; name: string }
  | { type: "RENAME"; id: string; name: string }
  | { type: "DELETE"; id: string }
  | { type: "SET_FILE_CONTENT"; id: string; content: string }
  | { type: "TOGGLE_EXPANDED"; id: string }
  | { type: "EXPAND"; id: string }
  | { type: "MOVE"; id: string; newParentId: string }
  | { type: "HYDRATE"; state: FileSystemState };
