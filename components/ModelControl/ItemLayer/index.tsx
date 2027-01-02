"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { normalize } from "../data/projectData";
import { placeLabels } from "../FeaturedProjects/placeLabels";
import { measureFlat, observeTurn } from "../MapTools/turn";
import { buildOverlay } from "../PlanPicture";
import map from "../FeaturedProjects/FeaturedProjects.module.css";
import type { ItemGroup } from "./itemGroups";
import styles from "./ItemLayer.module.css";

interface Point {
  x: number;
  y: number;
}

/** Hai hình cách nhau dưới mức này (% khung bản vẽ) thì dùng chung một nhãn */
const NEAR = 5;

/** Gom các hình đứng gần nhau thành cụm */
const clustersOf = (points: Point[]) => {
  const rest = [...points];
  const clusters: Point[][] = [];
  while (rest.length > 0) {
    const cluster = [rest.pop()!];
    for (let i = 0; i < cluster.length; i += 1) {
      for (let j = rest.length - 1; j >= 0; j -= 1) {
        if (Math.hypot(rest[j].x - cluster[i].x, rest[j].y - cluster[i].y) < NEAR) {
          cluster.push(...rest.splice(j, 1));
        }
      }
    }
    clusters.push(cluster);
  }
  return clusters;
};

/** Hình gần giữa cụm nhất, để nhãn luôn nằm trên một căn có thật */
const centerOf = (points: Point[]) => {
  const x = points.reduce((sum, point) => sum + point.x, 0) / points.length;
  const y = points.reduce((sum, point) => sum + point.y, 0) / points.length;
  const far = (point: Point) => Math.hypot(point.x - x, point.y - y);
  return points.reduce((best, point) => (far(point) < far(best) ? point : best));
};

interface ItemLayerProps {
  groups: ItemGroup[];
  onOpen: (item: string) => void;
}

/** Từng hạng mục của công trình trên ảnh: mỗi loại một màu, có tên, bấm để mở */
export default function ItemLayer({ groups, onOpen }: ItemLayerProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [labels, setLabels] = useState<(Point & { group: ItemGroup })[]>([]);

  const groupOf = useMemo(
    () => new Map(groups.flatMap((group) => group.codes.map((code) => [code, group] as const))),
    [groups]
  );
  const markup = useMemo(
    () => ({
      __html: buildOverlay(Array.from(groupOf.keys()), (key) => groupOf.get(key)?.color),
    }),
    [groupOf]
  );

  // Vị trí tính theo % nên không phải đo lại khi phóng ảnh
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    measureFlat(frame, () => {
      const box = frame.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const points = new Map<ItemGroup, Point[]>();
      frame.querySelectorAll("[data-name]:not(g)").forEach((shape) => {
        const group = groupOf.get(normalize(shape.getAttribute("data-name") ?? ""));
        if (!group) return;
        const rect = shape.getBoundingClientRect();
        const point = {
          x: ((rect.left + rect.width / 2 - box.left) / box.width) * 100,
          y: ((rect.top + rect.height / 2 - box.top) / box.height) * 100,
        };
        points.set(group, [...(points.get(group) ?? []), point]);
      });
      setLabels(
        Array.from(points).flatMap(([group, list]) =>
          clustersOf(list).map((cluster) => ({ ...centerOf(cluster), group }))
        )
      );
    });
  }, [markup, groupOf]);

  // Chữ có cỡ cố định nên khung đổi cỡ thì xếp lại cho khỏi đè nhau
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(() => placeLabels(frame));
    observer.observe(frame);
    const stopTurn = observeTurn(frame, () => placeLabels(frame));
    placeLabels(frame);
    return () => {
      observer.disconnect();
      stopTurn();
    };
  }, [labels]);

  const handleClick = (event: React.MouseEvent) => {
    const name = (event.target as Element).closest("[data-name]")?.getAttribute("data-name");
    const group = groupOf.get(normalize(name ?? ""));
    if (group) onOpen(group.items[0]);
  };

  return (
    <div ref={frameRef} className={styles.layer}>
      <div
        className={`${map.overlay} ${styles.shapes}`}
        onClick={handleClick}
        dangerouslySetInnerHTML={markup}
      />
      {labels.map(({ group, x, y }, index) => (
        <button
          key={index}
          type="button"
          className={styles.marker}
          style={{ left: `${x}%`, top: `${y}%` }}
          onClick={() => onOpen(group.items[0])}
        >
          <i data-number style={{ background: group.color }} aria-hidden="true" />
          <span data-label style={{ borderColor: group.color }}>
            {group.label}
          </span>
        </button>
      ))}
    </div>
  );
}
