"use client";

import { useState } from "react";
import { Button, FileInput, Image, Loader, Modal, Textarea } from "@mantine/core";
import { IconPhotoPlus } from "@tabler/icons-react";
import { createImg } from "../../../api/apiCreateImg";
import { deletePhoto, updatePhotoDescription } from "../../../api/apiUnit";
import { NotificationExtension } from "../../../extension/NotificationExtension";
import type { Photo } from "../data/usePhotos";
import modal from "../LoginModal/LoginModal.module.css";
import { errorMessage } from "../data/errorMessage";
import styles from "./UnitEditor.module.css";

const field = { radius: 2, classNames: { label: modal.label, input: modal.input } };

interface PhotoCardProps {
  projectId: string;
  photo: Photo;
  onChanged: () => void;
}

/** Một ảnh đã có: sửa mô tả hoặc xoá */
function PhotoCard({ projectId, photo, onChanged }: PhotoCardProps) {
  const [saved, setSaved] = useState(photo.description_vi ?? "");
  const [description, setDescription] = useState(saved);
  const [busy, setBusy] = useState<"save" | "delete" | null>(null);
  const [confirming, setConfirming] = useState(false);

  const save = async () => {
    const next = description.trim();
    setBusy("save");
    try {
      await updatePhotoDescription(projectId, photo.id, next);
      setSaved(next);
      setDescription(next);
      NotificationExtension.Success("Đã lưu mô tả ảnh.");
      onChanged();
    } catch (error) {
      NotificationExtension.Fails(errorMessage(error, "Không lưu được mô tả ảnh."));
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    setBusy("delete");
    try {
      await deletePhoto(projectId, photo.id);
      NotificationExtension.Success("Đã xoá ảnh.");
      onChanged();
    } catch (error) {
      NotificationExtension.Fails(errorMessage(error, "Không xoá được ảnh."));
      setBusy(null);
      setConfirming(false);
    }
  };

  return (
    <li className={styles.card}>
      <Image src={photo.url} alt={saved || "Ảnh của căn"} loading="lazy" />
      <Textarea
        aria-label="Mô tả ảnh"
        placeholder="Mô tả ảnh"
        autosize
        minRows={2}
        maxRows={4}
        value={description}
        onChange={(event) => setDescription(event.currentTarget.value)}
        {...field}
      />
      <div className={styles.cardActions}>
        {confirming ? (
          <>
            <Button size="xs" radius={2} variant="default" disabled={busy !== null} onClick={() => setConfirming(false)}>
              Không xoá
            </Button>
            <Button size="xs" radius={2} color="red" loading={busy === "delete"} onClick={remove}>
              Xoá hẳn
            </Button>
          </>
        ) : (
          <>
            <Button size="xs" radius={2} variant="subtle" color="red" disabled={busy !== null} onClick={() => setConfirming(true)}>
              Xoá ảnh
            </Button>
            <Button
              size="xs"
              radius={2}
              color="#294b61"
              loading={busy === "save"}
              disabled={description.trim() === saved}
              onClick={save}
            >
              Lưu mô tả
            </Button>
          </>
        )}
      </div>
    </li>
  );
}

interface PhotosModalProps {
  projectId: string;
  leafId: string;
  name: string;
  /** null là đang tải */
  photos: Photo[] | null;
  onClose: () => void;
  onChanged: () => void;
}

export default function PhotosModal({ projectId, leafId, name, photos, onClose, onChanged }: PhotosModalProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (!uploading) onClose();
  };

  const upload = async () => {
    setUploading(true);
    setError(null);
    try {
      await createImg(projectId, leafId, { files, description_vi: description.trim() });
      NotificationExtension.Success(`Đã thêm ${files.length} ảnh.`);
      setFiles([]);
      setDescription("");
      onChanged();
    } catch (err) {
      setError(errorMessage(err, "Không thêm được ảnh. Vui lòng thử lại."));
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal
      opened
      onClose={handleClose}
      title={`Ảnh · ${name}`}
      centered
      size={860}
      radius={2}
      closeButtonProps={{ "aria-label": "Đóng" }}
      overlayProps={{ color: "#10222e", backgroundOpacity: 0.7 }}
      classNames={{ content: modal.content, header: modal.header, title: modal.title, body: modal.body }}
    >
      <div className={styles.upload}>
        <FileInput
          label="Thêm ảnh"
          placeholder="Chọn một hoặc nhiều ảnh"
          leftSection={<IconPhotoPlus size={16} />}
          accept="image/*"
          multiple
          clearable
          disabled={uploading}
          value={files}
          onChange={setFiles}
          {...field}
        />
        <Textarea
          label="Mô tả (dùng chung cho các ảnh vừa chọn)"
          autosize
          minRows={1}
          maxRows={4}
          disabled={uploading}
          value={description}
          onChange={(event) => setDescription(event.currentTarget.value)}
          {...field}
        />
        <Button color="#294b61" radius={2} loading={uploading} disabled={files.length === 0} onClick={upload}>
          Tải lên
        </Button>
      </div>
      {error && (
        <p className={modal.error} role="alert">
          {error}
        </p>
      )}

      {!photos ? (
        <p className={styles.empty}>
          <Loader color="#294b61" size="sm" />
        </p>
      ) : photos.length === 0 ? (
        <p className={styles.empty}>Căn này chưa có ảnh.</p>
      ) : (
        <ul className={styles.grid}>
          {photos.map((photo) => (
            <PhotoCard key={photo.id} projectId={projectId} photo={photo} onChanged={onChanged} />
          ))}
        </ul>
      )}
    </Modal>
  );
}
