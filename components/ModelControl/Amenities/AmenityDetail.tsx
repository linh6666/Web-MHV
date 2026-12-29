"use client";

import { useEffect, useRef } from "react";
import { IconArrowsDiagonal, IconChevronLeft } from "@tabler/icons-react";
import { text } from "../data/projectData";
import {
  shapeKeys,
  type AmenityGroup,
  type AmenityItem,
  type AmenityState,
} from "../data/useAmenities";
import { usePhotos } from "../data/usePhotos";
import PhotoHero, { usePhotoView } from "../PhotoHero";
import PlanPicture from "../PlanPicture";
import shared from "../ItemDetail/ItemDetail.module.css";
import { MOBILE_QUERY } from "../data/media";
import styles from "./Amenities.module.css";

interface AmenityDetailProps {
  projectId: string;
  amenities: AmenityState;
  group: AmenityGroup;
  /** Hạng mục đang xem, hoặc chính nhóm khi nhóm không chia nhỏ */
  detail: AmenityItem;
}

/** Chi tiết tiện ích: ảnh lớn ở trên, tên, mô tả và vị trí ở dưới */
export default function AmenityDetail({ projectId, amenities, group, detail }: AmenityDetailProps) {
  const { groups, item, codes: groupCodes } = amenities;
  const row = detail.rows[0];
  const { photos } = usePhotos(projectId, row);
  const view = usePhotoView(photos);
  const topRef = useRef<HTMLDivElement>(null);
  const codes = item ? shapeKeys(item.rows) : groupCodes ?? shapeKeys(group.rows);
  const description =
    text(photos?.[view.index]?.description_vi) || text(row?.describe_vi) || text(row?.describe);

  // Trên iPad dọc và điện thoại, menu nằm dưới nên phải cuộn lên phần chi tiết
  useEffect(() => {
    if (window.matchMedia(MOBILE_QUERY).matches) {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [detail.label]);

  return (
    <div className={shared.screen}>
      <PhotoHero
        view={view}
        photos={photos}
        loading={photos === null}
        caption={detail.label}
        plan={<PlanPicture projectKey={null} codes={codes} sizes="75vw" />}
        photoLabel="Phối cảnh"
        planTab={false}
      />

      <div ref={topRef} className={shared.nav}>
        <button
          type="button"
          className={shared.navBack}
          onClick={() => (item ? amenities.openItem(null) : amenities.close())}
        >
          <IconChevronLeft size={16} />
          Quay lại
        </button>
        <select
          aria-label="Nhóm tiện ích"
          value={group.label}
          onChange={(event) => {
            const next = groups?.find(({ label }) => label === event.target.value);
            if (next) amenities.open(next);
          }}
        >
          {groups?.map(({ label }) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </select>
        {item && (
          <select
            aria-label="Hạng mục"
            value={item.label}
            onChange={(event) => {
              const next = group.items.find(({ label }) => label === event.target.value);
              if (next) amenities.openItem(next);
            }}
          >
            {group.items.map(({ label }) => (
              <option key={label} value={label}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className={shared.panel}>
        <div className={shared.summary}>
          <p className={shared.path}>Tiện ích{item && ` · ${group.label}`}</p>
          <h2>{detail.label}</h2>
        </div>
        <p className={`${shared.description} ${styles.about}`}>{description || "Chưa có mô tả."}</p>
        <button
          type="button"
          className={`${shared.location} ${styles.minimap}`}
          aria-label="Xem vị trí trên mặt bằng"
          onClick={() => view.setTab("plan")}
        >
          <PlanPicture projectKey={null} codes={codes} sizes="400px" />
          <i className={styles.expand} aria-hidden="true">
            <IconArrowsDiagonal size={16} />
          </i>
          <span>Vị trí trên sa bàn</span>
        </button>
      </div>
    </div>
  );
}
