"use client";

import { useEffect, useRef } from "react";
import { getImageProps } from "next/image";
import { Loader } from "@mantine/core";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { MAP_SPOTS, PERSPECTIVE_IMAGE } from "../data/hotspots";
import { countLabel, itemRows, itemsOf, normalize, rangeOf, text } from "../data/projectData";
import type { ProjectTree } from "../data/useProjectTree";
import list from "../FeaturedProjects/FeaturedProjects.module.css";
import shared from "../ItemDetail/ItemDetail.module.css";
import { MOBILE_QUERY } from "../data/media";
import styles from "./ProjectDetail.module.css";

interface Point {
  x: number;
  y: number;
}

interface ProjectDetailProps {
  tree: ProjectTree;
  /** Số thứ tự trên bản đồ; 0 nếu không có trong danh sách */
  number: number;
  /** Vị trí trên mặt bằng, tính theo % */
  marker?: Point;
}

/** Phóng ảnh tổng thể tới đúng vị trí công trình */
function Location({ projectKey, label, marker }: { projectKey: string; label: string; marker?: Point }) {
  const spot = MAP_SPOTS.find(({ layer2 }) => normalize(layer2) === projectKey);
  const point = spot ?? marker;
  if (!point) return null;

  const width = spot ? 1720 : 1616;
  const height = spot ? 1032 : 1126;
  const { props } = getImageProps({
    src: spot ? PERSPECTIVE_IMAGE : "/HOME_BG.jpg",
    alt: "",
    width,
    height,
  });
  const offset = (axis: "w" | "h", size: number, percent: number) =>
    `clamp(100cq${axis} - ${size}px, 50cq${axis} - ${(size * percent) / 100}px, 0px)`;

  return (
    <figure className={styles.location}>
      <div
        role="img"
        aria-label={`Vị trí ${label}`}
        style={{
          backgroundImage: `url("${props.src}")`,
          backgroundSize: `${width}px ${height}px`,
          backgroundPosition: `${offset("w", width, point.x)} ${offset("h", height, point.y)}`,
        }}
      />
      <figcaption>
        {label} · {spot ? "Phối cảnh" : "Mặt bằng"}
      </figcaption>
    </figure>
  );
}

export default function ProjectDetail({ tree, number, marker }: ProjectDetailProps) {
  const { project, projectRows, failed } = tree;
  const topRef = useRef<HTMLDivElement>(null);

  // Trên iPad dọc và điện thoại, menu nằm dưới nên phải cuộn lên phần thông tin
  useEffect(() => {
    if (window.matchMedia(MOBILE_QUERY).matches) {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [project?.key]);

  if (!project) return null;

  const items = itemsOf(projectRows ?? []);
  const description = (projectRows ?? [])
    .map((row) => text(row.describe_vi) || text(row.describe))
    .find(Boolean);

  return (
    <>
      <div ref={topRef} className={shared.top}>
        <button type="button" className={shared.back} onClick={tree.reset}>
          <IconChevronLeft size={14} />
          Toàn bộ công trình
        </button>
      </div>
      <p className={styles.eyebrow}>
        Công trình{number > 0 && ` ${String(number).padStart(2, "0")}`}
      </p>
      <h2 className={`${list.heading} ${styles.title}`}>{project.label}</h2>

      {failed ? (
        <div className={list.status} role="alert">
          <p>Không tải được thông tin công trình.</p>
          <button type="button" onClick={() => tree.openProject(project)}>
            Thử lại
          </button>
        </div>
      ) : !projectRows ? (
        <div className={list.status}>
          <Loader color="#f3d3c3" size="sm" />
        </div>
      ) : (
        <>
          {description && <p className={styles.description}>{description}</p>}
          <h3 className={styles.subtitle}>Hạng mục trong công trình</h3>
          {items.length === 0 ? (
            <p className={list.status}>Chưa có hạng mục nào.</p>
          ) : (
            <ul className={`${list.list} ${styles.items}`}>
              {items.map((item) => {
                const rows = itemRows(projectRows, item.label);
                const facts = [
                  item.units.length > 0 ? countLabel(item.units) : text(rows[0]?.building_type),
                  rangeOf(rows, "construction_area_1", "m²"),
                  rangeOf(rows, "num_floor", "tầng"),
                ].filter(Boolean);
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      className={`${list.item} ${styles.item}`}
                      onClick={() => tree.openItem(project, item.label)}
                    >
                      <span className={list.text}>
                        <strong>{item.label}</strong>
                        {facts.length > 0 && <small>{facts.join(" · ")}</small>}
                      </span>
                      <IconChevronRight size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
      <Location projectKey={project.key} label={project.label} marker={marker} />
    </>
  );
}
