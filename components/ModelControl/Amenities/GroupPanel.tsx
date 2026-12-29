"use client";

import { useEffect, useRef } from "react";
import { getImageProps } from "next/image";
import { IconChevronRight } from "@tabler/icons-react";
import { text } from "../data/projectData";
import type { AmenityGroup, AmenityState } from "../data/useAmenities";
import list from "../FeaturedProjects/FeaturedProjects.module.css";
import project from "../ProjectDetail/ProjectDetail.module.css";
import type { Label } from "./AmenityMap";
import { MOBILE_QUERY } from "../data/media";
import styles from "./Amenities.module.css";

interface GroupPanelProps {
  amenities: AmenityState;
  group: AmenityGroup;
  /** Vị trí các hạng mục trên mặt bằng */
  labels: Label[];
}

const THUMB = { width: 1080, height: 753 };

/** Ảnh nhỏ: cắt mặt bằng đúng chỗ hạng mục nên không phải tải thêm ảnh */
function Thumb({ spot }: { spot?: Label }) {
  if (!spot) return <span className={styles.thumb} aria-hidden="true" />;
  const { props } = getImageProps({ src: "/HOME_BG.jpg", alt: "", ...THUMB });
  const offset = (axis: "w" | "h", size: number, percent: number) =>
    `clamp(100cq${axis} - ${size}px, 50cq${axis} - ${(size * percent) / 100}px, 0px)`;
  return (
    <span className={styles.thumb} aria-hidden="true">
      <span
        style={{
          backgroundImage: `url("${props.src}")`,
          backgroundSize: `${THUMB.width}px ${THUMB.height}px`,
          backgroundPosition: `${offset("w", THUMB.width, spot.x)} ${offset("h", THUMB.height, spot.y)}`,
        }}
      />
    </span>
  );
}

/** Thông tin của nhóm tiện ích và các hạng mục bên trong */
export default function GroupPanel({ amenities, group, labels }: GroupPanelProps) {
  const topRef = useRef<HTMLParagraphElement>(null);
  const row = group.rows[0];
  const description = text(row?.describe_vi) || text(row?.describe);

  // Trên iPad dọc và điện thoại, menu nằm dưới nên phải cuộn lên phần thông tin
  useEffect(() => {
    if (window.matchMedia(MOBILE_QUERY).matches) {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [group.label]);

  return (
    <>
      <p ref={topRef} className={`${project.eyebrow} ${styles.eyebrow}`}>
        Tiện ích
      </p>
      <h2 className={`${list.heading} ${project.title}`}>{group.label}</h2>
      <p className={project.description}>{description || "Chưa có mô tả."}</p>

      <ul className={list.list}>
        {group.items.map((next) => (
          <li key={next.label}>
            <button
              type="button"
              className={`${list.item} ${styles.item}`}
              onClick={() => amenities.openItem(next)}
            >
              <Thumb spot={labels.find(({ name }) => name === next.label)} />
              <span className={list.text}>
                <strong>{next.label}</strong>
              </span>
              <IconChevronRight size={16} />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
