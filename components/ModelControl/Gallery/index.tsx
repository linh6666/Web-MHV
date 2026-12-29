"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FOLDERS } from "../../ListImage/folders";
import Lightbox from "../Lightbox";
import styles from "./Gallery.module.css";

interface GalleryProps {
  /** Thư mục đang mở; null thì hiện danh sách thư mục */
  folder: string | null;
  onOpen: (folder: string) => void;
}

/** Thư viện ảnh: danh sách thư mục, rồi lưới ảnh của thư mục đang mở */
export default function Gallery({ folder, onOpen }: GalleryProps) {
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => setIndex(null), [folder]);

  if (!folder) {
    return (
      <div className={`${styles.view} ${styles.folders}`}>
        {Object.entries(FOLDERS).map(([name, files]) => (
          <button key={name} type="button" className={styles.tile} onClick={() => onOpen(name)}>
            <Image src={files[0]} alt="" fill sizes="(max-width: 900px) 100vw, 42vw" />
            <span>
              <strong>{name}</strong>
              {files.length} ảnh
            </span>
          </button>
        ))}
      </div>
    );
  }

  const files = FOLDERS[folder];
  return (
    <>
      {/* key: mở thư mục khác thì cuộn lại từ đầu */}
      <div key={folder} className={`${styles.view} ${styles.photos}`}>
        {files.map((src, position) => (
          <button
            key={src}
            type="button"
            className={styles.tile}
            aria-label={`${folder}, ảnh ${position + 1}`}
            onClick={() => setIndex(position)}
          >
            <Image
              src={src}
              alt=""
              fill
              sizes={position === 0 ? "(max-width: 900px) 100vw, 42vw" : "(max-width: 900px) 50vw, 21vw"}
            />
            <span>
              {position === 0 && <strong>{folder}</strong>}
              {String(position + 1).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>
      {index !== null && files[index] && (
        <Lightbox
          urls={files}
          index={index}
          caption={folder}
          onChange={setIndex}
          onClose={() => setIndex(null)}
        />
      )}
    </>
  );
}
