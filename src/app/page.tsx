import { FileSystemProvider } from "@/context/FileSystemContext";
import { FileExplorer } from "@/components/fs/FileExplorer";

export default function Home() {
  return (
    <FileSystemProvider>
      <div className="flex min-h-[100dvh] flex-col">
        <FileExplorer />
      </div>
    </FileSystemProvider>
  );
}
