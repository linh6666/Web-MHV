"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Loader } from "@mantine/core";
import { IconArrowsDiagonalMinimize2 } from "@tabler/icons-react";
import type { Photo } from "../data/usePhotos";
import PhotoStage from "../PhotoStage";
import styles from "../ItemDetail/ItemDetail.module.css";

/** Ảnh và tab đang xem ("photo", "plan" hoặc id của tab thêm); tự về ảnh đầu khi đổi bộ ảnh */
export function usePhotoView(photos: Photo[] | null) {
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState("photo");

  useEffect(() => {
    setIndex(0);
    setTab("photo");
  }, [photos]);

  return { index, setIndex, tab, setTab };
}

export interface HeroTab {
  id: string;
  label: string;
  /** Số ảnh; 0 hoặc bỏ trống thì không hiện */
  count?: number;
  /** Bỏ trống thì khung ảnh giữ ảnh phối cảnh, nội dung tab hiện ở dải thông tin */
  content?: ReactNode;
}

interface PhotoHeroProps {
  view: ReturnType<typeof usePhotoView>;
  /** null là đang tải */
  photos: Photo[] | null;
  loading: boolean;
  caption: string;
  /** Vị trí trên mặt bằng tổng thể, hiện khi chọn xem vị trí hoặc khi không có ảnh */
  plan: ReactNode;
  photoLabel?: string;
  /** Các tab sau tab ảnh; không có ảnh thì mở tab đầu tiên */
  tabs?: HeroTab[];
}

/** Khung lớn phía trên màn hình chi tiết: ảnh, ảnh nhỏ, xem toàn màn hình và các tab */
export default function PhotoHero({
  view,
  photos,
  loading,
  caption,
  plan,
  photoLabel = "Phối cảnh",
  tabs = [],
}: PhotoHeroProps) {
  const { index, setIndex, tab, setTab } = view;
  const hasPhoto = Boolean(photos?.[index]);
  const current = tab === "photo" && !hasPhoto ? tabs[0]?.id ?? "plan" : tab;
  const extra = tabs.find(({ id }) => id === current);

  return (
    <div className={styles.hero} data-tabs={tabs.length > 0 || undefined}>
      {loading ? (
        <div className={styles.loading}>
          <Loader color="#f3d3c3" />
        </div>
      ) : extra?.content ? (
        extra.content
      ) : current !== "plan" && hasPhoto && photos ? (
        <PhotoStage
          urls={photos.map((file) => file.url ?? "")}
          index={index}
          onChange={setIndex}
          caption={caption}
        />
      ) : (
        plan
      )}

      {!loading && (
        <div className={styles.tabs}>
          {hasPhoto && photos && (
            <button
              type="button"
              aria-pressed={current === "photo"}
              onClick={() => setTab("photo")}
            >
              {photoLabel} <sup>{photos.length}</sup>
            </button>
          )}
          {tabs.map(({ id, label, count }) => (
            <button
              key={id}
              type="button"
              aria-pressed={current === id}
              onClick={() => setTab(id)}
            >
              {label} {count ? <sup>{count}</sup> : null}
            </button>
          ))}
          {tabs.length === 0 && !hasPhoto && (
            <button type="button" aria-pressed onClick={() => setTab("plan")}>
              Mặt bằng
            </button>
          )}
        </div>
      )}

      {!loading && current === "plan" && hasPhoto && (
        <button type="button" className={styles.backToPhoto} onClick={() => setTab("photo")}>
          <IconArrowsDiagonalMinimize2 size={16} />
          Xem lại phối cảnh
        </button>
      )}
    </div>
  );
}
