import { useCallback, useEffect, useState } from "react";
import { Getlisthome } from "../../../api/apiGetListHome";
import { text, type Row } from "./projectData";

export interface Photo {
  id: string;
  url?: string;
  file_name?: string;
  file_type?: string;
  description_vi?: string;
}

const IMAGE_FILE = /\.(jpe?g|png|gif|webp)$/i;

/** Ảnh của căn/hạng mục; photos là null khi đang tải. Gọi reload sau khi thêm, sửa, xoá ảnh */
export function usePhotos(projectId: string, row: Row | undefined) {
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [version, setVersion] = useState(0);
  const nodeId = row ? text(row.leaf_id) || text(row.id) : "";

  // Tải lại cùng một căn thì giữ ảnh cũ trên màn hình cho tới khi có danh sách mới
  useEffect(() => setPhotos(nodeId ? null : []), [nodeId, projectId]);

  useEffect(() => {
    if (!nodeId) return;
    let cancelled = false;
    Getlisthome({ node_attribute_id: nodeId, project_id: projectId })
      .then((files: Photo[]) => {
        if (cancelled) return;
        setPhotos(
          files.filter(
            (file) =>
              file.url &&
              (file.file_type?.startsWith("image/") ||
                IMAGE_FILE.test(file.file_name ?? "") ||
                IMAGE_FILE.test(file.url))
          )
        );
      })
      .catch(() => {
        if (!cancelled) setPhotos((current) => current ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [nodeId, projectId, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  return { photos, reload };
}
