"use client";

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { mapSvg } from "../Data";
import { MAP_SPOTS } from "../data/hotspots";
import { normalize } from "../data/projectData";
import MapTools from "../MapTools";
import { measureFlat, NO_TURN, turnStyle } from "../MapTools/turn";
import styles from "../FeaturedProjects/FeaturedProjects.module.css";
import own from "./PlanPicture.module.css";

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

/** Công trình chiếm khoảng `fill`% khung, nhưng không phóng quá mức làm vỡ ảnh */
export const planZoom = (marker?: Marker, fill = 36, max = 1.9) =>
  marker ? Math.min(max, Math.max(1.15, fill / Math.max(marker.w, marker.h))) : 1;

/** Tên của hình. Phần mềm vẽ bỏ data-name khi trùng với id (PARKLANE, TM01) */
const nameOf = (shape: Element) =>
  shape.getAttribute("data-name") ?? (shape.id.includes(".") ? "" : shape.id);

/** Công trình có tên trong bản vẽ khác với tên trên máy chủ */
const SHAPE_NAMES = new Map(
  MAP_SPOTS.flatMap(({ layer2, shape }) =>
    shape ? [[normalize(shape), normalize(layer2)] as const] : []
  )
);

/** Mã trong bản vẽ có chỗ viết "17. 10", nên bỏ khoảng trắng của mã trước khi so */
const shapeKey = (name: string) => {
  const key = normalize(name);
  return SHAPE_NAMES.get(key) ?? key.replace(/^(\d+)\.\s+(\d+)$/, "$1.$2");
};

let shapeKeys: Set<string> | null = null;

/** Bản vẽ có hình mang mã này không */
export const hasShape = (code: string) => {
  if (!shapeKeys) {
    const doc = new DOMParser().parseFromString(mapSvg, "image/svg+xml");
    shapeKeys = new Set(
      Array.from(doc.querySelectorAll("rect, path, circle"), (shape) => shapeKey(nameOf(shape)))
    );
  }
  return shapeKeys.has(shapeKey(code));
};

/** Chỉ giữ lại các hình có tên trong danh sách; `colorOf` tô màu riêng cho từng hình */
export const buildOverlay = (keys: string[], colorOf?: (key: string) => string | undefined): string => {
  const names = new Map(keys.map((key) => [shapeKey(key), normalize(key)]));
  const doc = new DOMParser().parseFromString(mapSvg, "image/svg+xml");
  doc.querySelectorAll("rect, path, circle").forEach((shape) => {
    const key = names.get(shapeKey(nameOf(shape)));
    if (key === undefined) {
      shape.remove();
      return;
    }
    const color = colorOf?.(key);
    shape.setAttribute("data-name", key);
    if (color) shape.setAttribute("style", `fill:${color}`);
  });
  const root = doc.documentElement;
  root.setAttribute("preserveAspectRatio", "none");
  root.setAttribute("width", "100%");
  root.setAttribute("height", "100%");
  return root.outerHTML;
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

/** Khung bao các ô đang tô; không có ô nào thì lấy viền công trình */
const measure = (frame: HTMLElement): Marker | undefined => {
  const box = frame.getBoundingClientRect();
  if (!box.width || !box.height) return undefined;
  const rectsOf = (layer: string) =>
    Array.from(frame.querySelectorAll(`.${layer} [data-name]:not(g)`), (shape) =>
      shape.getBoundingClientRect()
    );
  const highlighted = rectsOf(styles.highlight);
  const rects = highlighted.length > 0 ? highlighted : rectsOf(styles.focus);
  if (rects.length === 0) return undefined;
  const left = Math.min(...rects.map((rect) => rect.left));
  const right = Math.max(...rects.map((rect) => rect.right));
  const top = Math.min(...rects.map((rect) => rect.top));
  const bottom = Math.max(...rects.map((rect) => rect.bottom));
  return {
    x: (((left + right) / 2 - box.left) / box.width) * 100,
    y: (((top + bottom) / 2 - box.top) / box.height) * 100,
    w: ((right - left) / box.width) * 100,
    h: ((bottom - top) / box.height) * 100,
  };
};

interface PlanPictureProps {
  /** Công trình được viền; null thì chỉ tô các mã trong `codes` */
  projectKey: string | null;
  codes: string[];
  sizes: string;
  /** Phóng tới phần đang tô, nhiều nhất bấy nhiêu lần để ảnh không vỡ */
  maxZoom: number;
  /** Tên mục đang tô; có thì hiện tên trên ảnh và các nút bản đồ */
  label?: string;
}

/** Mặt bằng chỉ để xem; phần tử cha phải có container-type: size */
export default function PlanPicture({ projectKey, codes, sizes, maxZoom, label }: PlanPictureProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [marker, setMarker] = useState<Marker>();
  const [labelled, setLabelled] = useState(true);
  const [overview, setOverview] = useState(false);
  const [turn, setTurn] = useState(NO_TURN);
  const codeList = codes.join("|");
  const target = overview ? undefined : marker;

  // Đo theo % nên mỗi lần đổi mục chỉ cần đo một lần; khung đang ẩn thì đợi tới khi hiện
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    setMarker(undefined);
    setOverview(false);
    const observer = new ResizeObserver(() => {
      const next = measureFlat(frame, () => measure(frame));
      if (!next) return;
      setMarker(next);
      observer.disconnect();
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [projectKey, codeList]);

  return (
    <>
      <div className={styles.turn} data-turn style={turnStyle(turn)}>
        <div
          ref={frameRef}
          className={`${styles.picture} ${styles.plan}`}
          data-zoomed={target ? true : undefined}
          style={zoomStyle(target, planZoom(target, 60, maxZoom))}
        >
          <Image src="/HOME_BG.jpg" alt="Mặt bằng tổng thể Ciputra Hanoi" fill sizes={sizes} />
          <PlanFocus projectKey={projectKey} codes={codes} />
          {label && labelled && marker && (
            <span
              className={own.label}
              style={
                {
                  left: `${marker.x}%`,
                  top: `${marker.y}%`,
                  "--half-w": marker.w / 200,
                  "--half-h": marker.h / 200,
                } as CSSProperties
              }
            >
              {label}
            </span>
          )}
        </div>
      </div>
      {label && (
        <MapTools
          className={own.tools}
          labelled={labelled}
          onLabelled={setLabelled}
          overview={overview}
          onOverview={setOverview}
          hasTarget={marker !== undefined}
          turn={turn}
          onTurn={setTurn}
        />
      )}
    </>
  );
}
