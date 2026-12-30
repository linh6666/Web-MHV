"use client";

import { useMemo, type CSSProperties } from "react";
import Image from "next/image";
import { pathsData } from "../../ZoningSystem/Data";
import { normalize } from "../data/projectData";
import styles from "../FeaturedProjects/FeaturedProjects.module.css";

/** Tâm và kích thước của công trình trên mặt bằng, tính theo % */
export interface Marker {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Phóng ảnh tới một điểm (%); không có điểm thì hiện trọn ảnh */
export const zoomStyle = (point: { x: number; y: number } | undefined, zoom: number) =>
  (point
    ? { "--zoom": zoom, "--cx": point.x / 100, "--cy": point.y / 100 }
    : undefined) as CSSProperties | undefined;

/** Công trình chiếm khoảng 36% khung, nhưng không phóng quá mức làm vỡ ảnh */
export const planZoom = (marker?: Marker) =>
  marker ? Math.min(1.9, Math.max(1.15, 36 / Math.max(marker.w, marker.h))) : 1;

/** Tên của hình. Phần mềm vẽ bỏ data-name khi trùng với id (PARKLANE, TM01) */
const nameOf = (shape: Element) =>
  shape.getAttribute("data-name") ?? (shape.id.includes(".") ? "" : shape.id);

/** Chỉ giữ lại các hình có tên trong danh sách; `colorOf` tô màu riêng cho từng hình */
export const buildOverlay = (keys: string[], colorOf?: (key: string) => string | undefined): string => {
  const names = new Set(keys.map(normalize));
  return pathsData
    .map(({ svg }) => {
      const doc = new DOMParser().parseFromString(svg.trim(), "image/svg+xml");
      doc.querySelectorAll("rect, path, circle").forEach((shape) => {
        const name = nameOf(shape);
        const key = normalize(name);
        const color = colorOf?.(key);
        if (!names.has(key)) {
          shape.remove();
          return;
        }
        shape.setAttribute("data-name", name);
        if (color) shape.setAttribute("style", `fill:${color}`);
      });
      const root = doc.documentElement;
      root.setAttribute("preserveAspectRatio", "none");
      root.setAttribute("width", "100%");
      root.setAttribute("height", "100%");
      return root.outerHTML;
    })
    .join("");
};

/** Các hình được làm nổi: viền công trình và ô của hạng mục/căn đang xem */
export function PlanFocus({ projectKey, codes }: { projectKey: string | null; codes: string[] }) {
  const codeList = codes.join("|");
  const focus = useMemo(
    () => (projectKey ? { __html: buildOverlay([projectKey]) } : null),
    [projectKey]
  );
  const highlight = useMemo(
    () => (codeList ? { __html: buildOverlay(codeList.split("|")) } : null),
    [codeList]
  );
  return (
    <>
      {focus && (
        <div className={`${styles.overlay} ${styles.focus}`} dangerouslySetInnerHTML={focus} />
      )}
      {highlight && (
        <div
          className={`${styles.overlay} ${styles.highlight}`}
          dangerouslySetInnerHTML={highlight}
        />
      )}
    </>
  );
}

interface PlanPictureProps {
  /** Công trình được viền; null thì chỉ tô các mã trong `codes` */
  projectKey: string | null;
  codes: string[];
  sizes: string;
}

/** Mặt bằng hiện trọn, chỉ để xem; phần tử cha phải có container-type: size */
export default function PlanPicture({ projectKey, codes, sizes }: PlanPictureProps) {
  return (
    <div className={`${styles.picture} ${styles.plan}`}>
      <Image src="/HOME_BG.jpg" alt="Mặt bằng tổng thể Ciputra Hanoi" fill sizes={sizes} />
      <PlanFocus projectKey={projectKey} codes={codes} />
    </div>
  );
}
