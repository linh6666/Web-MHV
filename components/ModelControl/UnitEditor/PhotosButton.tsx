"use client";

import { useState } from "react";
import { IconPhotoEdit } from "@tabler/icons-react";
import { text, type Row } from "../data/projectData";
import type { Photo } from "../data/usePhotos";
import PhotosModal from "./PhotosModal";
import styles from "./UnitEditor.module.css";

interface PhotosButtonProps {
  projectId: string;
  /** Căn đang xem */
  row: Row;
  name: string;
  photos: Photo[] | null;
  onChanged: () => void;
}

/** Nút thêm, sửa ảnh phối cảnh của căn, chỉ hiện với tài khoản có quyền */
export default function PhotosButton({ projectId, row, name, photos, onChanged }: PhotosButtonProps) {
  const [open, setOpen] = useState(false);
  const leafId = text(row.leaf_id);
  if (!leafId) return null;

  return (
    <div className={styles.buttons}>
      <button type="button" onClick={() => setOpen(true)}>
        <IconPhotoEdit size={16} />
        Thêm, sửa ảnh
      </button>
      {open && (
        <PhotosModal
          projectId={projectId}
          leafId={leafId}
          name={name}
          photos={photos}
          onClose={() => setOpen(false)}
          onChanged={onChanged}
        />
      )}
    </div>
  );
}
