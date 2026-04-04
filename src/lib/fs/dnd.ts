/** Custom MIME type for internal drag-and-drop of file-system node ids. */
export const FS_DRAG_MIME = "application/x-bosta-fs-node-id";

export function setDragNodeId(dt: DataTransfer, id: string): void {
  dt.setData(FS_DRAG_MIME, id);
  dt.setData("text/plain", id);
  dt.effectAllowed = "move";
}

export function readDragNodeId(dt: DataTransfer): string | null {
  const raw = dt.getData(FS_DRAG_MIME) || dt.getData("text/plain");
  const id = raw?.trim();
  return id || null;
}
