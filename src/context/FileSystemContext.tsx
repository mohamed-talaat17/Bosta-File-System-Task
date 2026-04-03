"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type { FileSystemAction } from "@/lib/fs/types";
import { fileSystemReducer, getInitialFileSystemState } from "@/lib/fs/reducer";

type FileSystemContextValue = {
  state: ReturnType<typeof getInitialFileSystemState>;
  dispatch: React.Dispatch<FileSystemAction>;
  navigate: (dirId: string) => void;
  select: (id: string | null) => void;
  createFile: (parentId: string, name: string) => void;
  createDirectory: (parentId: string, name: string) => void;
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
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
