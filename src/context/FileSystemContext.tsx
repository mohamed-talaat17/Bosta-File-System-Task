"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import type { FileSystemAction } from "@/lib/fs/types";
import { fileSystemReducer, getInitialFileSystemState } from "@/lib/fs/reducer";
import { loadFileSystemState, saveFileSystemState } from "@/lib/fs/storage";

type FileSystemContextValue = {
  state: ReturnType<typeof getInitialFileSystemState>;
  dispatch: React.Dispatch<FileSystemAction>;
  navigate: (dirId: string) => void;
  select: (id: string | null) => void;
  createFile: (parentId: string, name: string) => void;
  createDirectory: (parentId: string, name: string) => void;
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
  move: (id: string, newParentId: string) => void;
  setFileContent: (id: string, content: string) => void;
  toggleExpanded: (id: string) => void;
  expand: (id: string) => void;
};

const FileSystemContext = createContext<FileSystemContextValue | null>(null);

export function FileSystemProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    fileSystemReducer,
    undefined,
    getInitialFileSystemState,
  );
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    const saved = loadFileSystemState();
    if (saved) dispatch({ type: "HYDRATE", state: saved });
    const t = window.setTimeout(() => setStorageReady(true), 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    saveFileSystemState(state);
  }, [state, storageReady]);

  const navigate = useCallback((dirId: string) => {
    dispatch({ type: "NAVIGATE", dirId });
  }, []);

  const select = useCallback((id: string | null) => {
    dispatch({ type: "SELECT", id });
  }, []);

  const createFile = useCallback((parentId: string, name: string) => {
    dispatch({ type: "CREATE_FILE", parentId, name });
  }, []);

  const createDirectory = useCallback((parentId: string, name: string) => {
    dispatch({ type: "CREATE_DIRECTORY", parentId, name });
  }, []);

  const rename = useCallback((id: string, name: string) => {
    dispatch({ type: "RENAME", id, name });
  }, []);

  const remove = useCallback((id: string) => {
    dispatch({ type: "DELETE", id });
  }, []);

  const move = useCallback((id: string, newParentId: string) => {
    dispatch({ type: "MOVE", id, newParentId });
  }, []);

  const setFileContent = useCallback((id: string, content: string) => {
    dispatch({ type: "SET_FILE_CONTENT", id, content });
  }, []);

  const toggleExpanded = useCallback((id: string) => {
    dispatch({ type: "TOGGLE_EXPANDED", id });
  }, []);

  const expand = useCallback((id: string) => {
    dispatch({ type: "EXPAND", id });
  }, []);

  const value = useMemo(
    () => ({
      state,
      dispatch,
      navigate,
      select,
      createFile,
      createDirectory,
      rename,
      remove,
      move,
      setFileContent,
      toggleExpanded,
      expand,
    }),
    [
      state,
      navigate,
      select,
      createFile,
      createDirectory,
      rename,
      remove,
      move,
      setFileContent,
      toggleExpanded,
      expand,
    ],
  );

  return (
    <FileSystemContext.Provider value={value}>{children}</FileSystemContext.Provider>
  );
}

export function useFileSystem() {
  const ctx = useContext(FileSystemContext);
  if (!ctx) {
    throw new Error("useFileSystem must be used within FileSystemProvider");
  }
  return ctx;
}
