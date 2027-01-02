"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { normalize } from "../data/projectData";
import { shapeKeys, type AmenityState } from "../data/useAmenities";
import { buildOverlay } from "../PlanPicture";
import plan from "../FeaturedProjects/FeaturedProjects.module.css";
import styles from "./Amenities.module.css";

export interface Label {
  name: string;
  /** Tâm của hình lớn nhất mang tên này, tính theo % */
  x: number;
  y: number;
}

/** Ẩn bớt các tên đè lên nhau; tên đứng trước được ưu tiên */
const hideOverlaps = (frame: HTMLElement) => {
  const shown: DOMRect[] = [];
  frame.querySelectorAll<HTMLElement>("[data-label]").forEach((label) => {
    const box = label.getBoundingClientRect();
    const covered = shown.some(
      (other) =>
        box.left < other.right + 2 &&
        box.right > other.left - 2 &&
        box.top < other.bottom + 2 &&
        box.bottom > other.top - 2
    );
    label.style.visibility = covered ? "hidden" : "";
    if (!covered) shown.push(box);
  });
};

interface AmenityMapProps {
  amenities: AmenityState;
  labels: Label[];
  onLabels: (labels: Label[]) => void;
}

/** Mặt bằng tô màu theo nhóm tiện ích; đang chọn nhóm nào thì chỉ hiện nhóm đó */
export default function AmenityMap({ amenities, labels, onLabels }: AmenityMapProps) {
  const { groups, group, codes } = amenities;
  const frameRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const overlay = useMemo(() => {
    const colors = new Map<string, string>();
    if (group) {
      const keys = codes ?? shapeKeys(group.rows);
      keys.forEach((key) => colors.set(key, group.color));
    } else {
      groups?.forEach(({ rows, color }) =>
        shapeKeys(rows).forEach((key) => {
          if (!colors.has(key)) colors.set(key, color);
        })
      );
    }
    return { __html: buildOverlay(Array.from(colors.keys()), (key) => colors.get(key)) };
  }, [groups, group, codes]);

  useLayoutEffect(() => {
    const box = overlayRef.current;
    const frame = box?.getBoundingClientRect();
    if (!box || !frame?.width || !frame.height) return;

    const named = group ? group.items : (groups ?? []).flatMap(({ items }) => items);
    const names = new Map<string, string>();
    named.forEach(({ label, rows }) => shapeKeys(rows).forEach((key) => names.set(key, label)));

    const largest = new Map<string, { area: number; x: number; y: number }>();
    box.querySelectorAll("rect, path, circle").forEach((shape) => {
      const name = names.get(normalize(shape.getAttribute("data-name") ?? ""));
      if (!name) return;
      const rect = shape.getBoundingClientRect();
      const area = rect.width * rect.height;
      if (area <= (largest.get(name)?.area ?? 0)) return;
      largest.set(name, {
        area,
        x: ((rect.left + rect.width / 2 - frame.left) / frame.width) * 100,
        y: ((rect.top + rect.height / 2 - frame.top) / frame.height) * 100,
      });
    });
    onLabels(
      Array.from(largest, ([name, spot]) => ({ name, ...spot })).sort((a, b) => b.area - a.area)
    );
  }, [overlay, groups, group, onLabels]);

  // Cỡ chữ cố định nên khung đổi kích thước thì phải xét lại các tên bị đè
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(() => hideOverlaps(frame));
    observer.observe(frame);
    hideOverlaps(frame);
    document.fonts.ready.then(() => hideOverlaps(frame));
    return () => observer.disconnect();
  }, [labels]);

  const handleClick = (event: React.MouseEvent) => {
    const name = (event.target as Element).closest("[data-name]")?.getAttribute("data-name");
    if (!name) return;
    const key = normalize(name);
    const has = ({ rows }: { rows: Parameters<typeof shapeKeys>[0] }) =>
      shapeKeys(rows).includes(key);
    if (group) {
      const next = group.items.find(has);
      if (next) amenities.openItem(next);
    } else {
      const next = groups?.find(has);
      if (next) amenities.open(next);
    }
  };

  return (
    <div className={plan.card}>
      <div
        ref={frameRef}
        className={`${plan.picture} ${plan.plan} ${styles.map}`}
        data-selected={group ? true : undefined}
      >
        <Image src="/HOME_BG.jpg" alt="Mặt bằng tổng thể Ciputra Hanoi" fill sizes="75vw" />
        <div
          ref={overlayRef}
          className={`${plan.overlay} ${styles.shapes}`}
          onClick={handleClick}
          dangerouslySetInnerHTML={overlay}
        />
        {labels.map(({ name, x, y }) => (
          <span
            key={name}
            className={styles.label}
            style={{ left: `${x}%`, top: `${y}%` }}
            data-label
          >
            {name}
          </span>
        ))}
      </div>
      {group && (
        <ul className={plan.legend}>
          <li>
            <i aria-hidden="true" style={{ background: group.color }} />
            Đang sáng trên sa bàn
          </li>
        </ul>
      )}
    </div>
  );
}
