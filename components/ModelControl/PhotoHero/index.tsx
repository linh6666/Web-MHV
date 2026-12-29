"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Image, Loader } from "@mantine/core";
import { IconArrowsDiagonalMinimize2, IconMaximize } from "@tabler/icons-react";
import type { Photo } from "../data/usePhotos";
import Lightbox from "../Lightbox";
import styles from "../ItemDetail/ItemDetail.module.css";

/** Ảnh đang xem và chế độ ảnh/mặt bằng; tự về ảnh đầu khi đổi bộ ảnh */
export function usePhotoView(photos: Photo[] | null) {
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<"photo" | "plan">("photo");

  useEffect(() => {
    setIndex(0);
    setTab("photo");
  }, [photos]);

  return { index, setIndex, tab, setTab };
}

interface PhotoHeroProps {
  view: ReturnType<typeof usePhotoView>;
  /** null là đang tải */
  photos: Photo[] | null;
  loading: boolean;
  caption: string;
  /** Mặt bằng, hiện khi chọn xem vị trí hoặc khi không có ảnh */
  plan: ReactNode;
  photoLabel?: string;
  /** Có ảnh rồi thì có cần thêm tab "Mặt bằng" không */
  planTab?: boolean;
}

/** Khung lớn phía trên màn hình chi tiết: ảnh, ảnh nhỏ, xem toàn màn hình */
export default function PhotoHero({
  view,
  photos,
  loading,
  caption,
  plan,
  photoLabel = "Hình ảnh",
  planTab = true,
}: PhotoHeroProps) {
  const { index, setIndex, tab, setTab } = view;
  const [zoomed, setZoomed] = useState(false);
  const photo = photos?.[index];
  const showPlan = tab === "plan" || !photo;

  useEffect(() => setZoomed(false), [photos]);

  return (
    <>
      <div className={styles.hero}>
        {loading ? (
          <div className={styles.loading}>
            <Loader color="#f3d3c3" />
          </div>
        ) : showPlan ? (
          plan
        ) : (
          <Image src={photo.url} alt={`Ảnh ${caption}`} />
        )}

        {!loading && (
          <div className={styles.tabs}>
            {photos && photos.length > 0 && (
              <button type="button" aria-pressed={!showPlan} onClick={() => setTab("photo")}>
                {photoLabel} <sup>{photos.length}</sup>
              </button>
            )}
            {(planTab || !photo) && (
              <button type="button" aria-pressed={showPlan} onClick={() => setTab("plan")}>
                Mặt bằng
              </button>
            )}
          </div>
        )}

        {!loading && showPlan && photo && (
          <button type="button" className={styles.backToPhoto} onClick={() => setTab("photo")}>
            <IconArrowsDiagonalMinimize2 size={16} />
            Xem lại phối cảnh
          </button>
        )}

        {!loading && !showPlan && photos && (
          <div className={styles.thumbs}>
            {photos.length > 1 && (
              <div>
                {photos.map((file, position) => (
                  <button
                    key={file.id}
                    type="button"
                    aria-label={`Ảnh ${position + 1}`}
                    aria-pressed={position === index}
                    onClick={() => setIndex(position)}
                  >
                    <Image src={file.url} alt="" loading="lazy" />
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
        )}
      </div>

      {zoomed && photos && photo && (
        <Lightbox
          urls={photos.map((file) => file.url ?? "")}
          index={index}
          caption={caption}
          onChange={setIndex}
          onClose={() => setZoomed(false)}
        />
      )}
    </>
  );
}
