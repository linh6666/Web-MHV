"use client";

import { useState } from "react";
import { IconEdit, IconPhotoEdit } from "@tabler/icons-react";
import { text, type Row } from "../data/projectData";
import type { Photo } from "../data/usePhotos";
import type { UnitUpdates } from "../../../api/apiUnit";
import InfoModal from "./InfoModal";
import PhotosModal from "./PhotosModal";
import styles from "./UnitEditor.module.css";

interface UnitEditorProps {
  projectId: string;
  /** Căn đang xem */
  row: Row;
  name: string;
  photos: Photo[] | null;
  onSaved: (leafId: string, updates: UnitUpdates) => void;
  onPhotosChanged: () => void;
}

/** Nút sửa thông tin và ảnh của căn, chỉ hiện với tài khoản có quyền */
export default function UnitEditor({
  projectId,
  row,
  name,
  photos,
  onSaved,
  onPhotosChanged,
}: UnitEditorProps) {
  const [open, setOpen] = useState<"info" | "photos" | null>(null);
  const leafId = text(row.leaf_id);
  if (!leafId) return null;

  const close = () => setOpen(null);

  return (
    <div className={styles.buttons}>
      <button type="button" onClick={() => setOpen("info")}>
        <IconEdit size={16} />
        Sửa thông tin
      </button>
      <button type="button" onClick={() => setOpen("photos")}>
        <IconPhotoEdit size={16} />
        Thêm, sửa ảnh
      </button>

      {open === "info" && (
        <InfoModal
          projectId={projectId}
          leafId={leafId}
          row={row}
          name={name}
          onClose={close}
          onSaved={(updates) => {
            close();
            onSaved(leafId, updates);
          }}
        />
      )}
      {open === "photos" && (
        <PhotosModal
          projectId={projectId}
          leafId={leafId}
          name={name}
          photos={photos}
          onClose={close}
          onChanged={onPhotosChanged}
        />
      )}
    </div>
  );
}
