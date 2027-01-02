"use client";

import { useState } from "react";
import { Image } from "@mantine/core";
import { IconMaximize } from "@tabler/icons-react";
import Lightbox from "../Lightbox";
import styles from "../ItemDetail/ItemDetail.module.css";

interface PhotoStageProps {
  urls: string[];
  index: number;
  onChange: (index: number) => void;
  caption: string;
}

/** Một ảnh lớn kèm dãy ảnh nhỏ và nút xem toàn màn hình */
export default function PhotoStage({ urls, index, onChange, caption }: PhotoStageProps) {
  const [zoomed, setZoomed] = useState(false);

  return (
    <>
      <Image className={styles.photo} src={urls[index]} alt={`Ảnh ${caption}`} />
      <div className={styles.thumbs}>
        {urls.length > 1 && (
          <div>
            {urls.map((url, position) => (
              <button
                key={`${position}-${url}`}
                type="button"
                aria-label={`Ảnh ${position + 1}`}
                aria-pressed={position === index}
                onClick={() => onChange(position)}
              >
                <Image src={url} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          className={styles.enlarge}
          aria-label="Phóng to ảnh"
          onClick={() => setZoomed(true)}
        >
          <IconMaximize size={18} />
        </button>
      </div>
      {zoomed && (
        <Lightbox
          urls={urls}
          index={index}
          caption={caption}
          onChange={onChange}
          onClose={() => setZoomed(false)}
        />
      )}
    </>
  );
}
