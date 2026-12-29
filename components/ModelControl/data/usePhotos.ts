import { useEffect, useState } from "react";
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

/** Ảnh của căn/hạng mục; null là đang tải */
export function usePhotos(projectId: string, row: Row | undefined) {
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const nodeId = row ? text(row.leaf_id) || text(row.id) : "";

  useEffect(() => {
    let cancelled = false;
    setPhotos(nodeId ? null : []);
    if (!nodeId) return;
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
        if (!cancelled) setPhotos([]);
      });
    return () => {
      cancelled = true;
    };
  }, [nodeId, projectId]);

  return photos;
}
