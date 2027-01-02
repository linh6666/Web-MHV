"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Loader } from "@mantine/core";
import { IconChevronRight } from "@tabler/icons-react";
import { HOTSPOTS, MAP_SPOTS, PERSPECTIVE_IMAGE, type Hotspot } from "../data/hotspots";
import ItemDetail from "../ItemDetail";
import ItemLayer from "../ItemLayer";
import { itemGroupsOf } from "../ItemLayer/itemGroups";
import { buildOverlay, planZoom, PlanFocus, zoomStyle, type Marker } from "../PlanPicture";
import MapTools from "../MapTools";
import { measureFlat, NO_TURN, observeTurn, turnStyle } from "../MapTools/turn";
import ProjectDetail from "../ProjectDetail";
import { innerPoint } from "./innerPoint";
import { placeLabels } from "./placeLabels";
import { errorMessage } from "../data/errorMessage";
import { loadRows } from "../data/loadRows";
import { normalize, projectsOf, type Project } from "../data/projectData";
import type { ProjectTree } from "../data/useProjectTree";
import shared from "../ModelControl.module.css";
import styles from "./FeaturedProjects.module.css";

interface FeaturedProjectsProps {
  projectId: string | null;
  /** Đang tìm mã dự án trên máy chủ */
  connecting: boolean;
  projects: Project[] | null;
  onLoaded: (projects: Project[]) => void;
  /** Công trình, hạng mục, căn đang mở ở menu bên phải */
  tree: ProjectTree;
  onSelect: (project: Project) => void;
  /** Tài khoản chỉ để sửa thông tin, ảnh của căn, không gửi lệnh đèn */
  canEdit: boolean;
}

export default function FeaturedProjects({
  projectId,
  connecting,
  projects,
  onLoaded,
  tree,
  onSelect,
  canEdit,
}: FeaturedProjectsProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [mode, setMode] = useState<"plan" | "perspective">("plan");
  const [hovered, setHovered] = useState<string | null>(null);
  const [labelled, setLabelled] = useState(true);
  const [overview, setOverview] = useState(false);
  const [turn, setTurn] = useState(NO_TURN);
  /** Khung bao cả công trình, để phóng bản đồ tới */
  const [markers, setMarkers] = useState<Record<string, Marker>>({});
  /** Tâm từng mảnh; công trình nằm ở nhiều chỗ thì mỗi mảnh một số giống nhau */
  const [pieces, setPieces] = useState<Record<string, { x: number; y: number }[]>>({});
  const itemOpen = tree.item !== null;
  const selected = tree.project?.key ?? null;
  const showingAll = selected === null;
  // Tài khoản sửa có thể mở thẳng một công trình từ trang giới thiệu, khi đó vẫn cần danh sách
  const needsList = showingAll || (canEdit && !projects);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Lệnh lọc này đồng thời bật đèn các công trình trên mô hình, nên khi đóng
  // công trình phải gọi lại để đèn trở về toàn bộ công trình
  useEffect(() => {
    if (!projectId || !needsList) return;
    let cancelled = false;
    setFailed(null);
    loadRows(
      { project_id: projectId, filters: [{ label: "layer1", values: ["ct", "ct;ti"] }] },
      canEdit
    )
      .then((rows) => {
        if (!cancelled) onLoaded(projectsOf(rows));
      })
      .catch((error) => {
        if (!cancelled) setFailed(errorMessage(error, "Không tải được danh sách công trình."));
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, attempt, onLoaded, needsList, canEdit]);

  // Mở thẳng một công trình từ trang giới thiệu thì chưa có danh sách, chỉ vẽ công trình đó
  const overlay = useMemo(() => {
    const keys = projects?.map((project) => project.key) ?? (selected ? [selected] : null);
    return keys && { __html: buildOverlay(keys) };
  }, [projects, selected]);
  // Đặt số thứ tự vào giữa hình của từng công trình (tính theo % nên không
  // phải đo lại khi đổi kích thước màn hình)
  useLayoutEffect(() => {
    const box = overlayRef.current;
    if (!box || !overlay || mode !== "plan") return;
    measureFlat(box, () => {
      const frame = box.getBoundingClientRect();
      if (!frame.width || !frame.height) return;

      const bounds: Record<string, { l: number; t: number; r: number; b: number }> = {};
      const centers: typeof pieces = {};
      box.querySelectorAll("[data-name]").forEach((shape) => {
        if (shape.tagName.toLowerCase() === "g") return;
        const key = normalize(shape.getAttribute("data-name") ?? "");
        const rect = shape.getBoundingClientRect();
        const old = bounds[key];
        const point = innerPoint(shape);
        (centers[key] ??= []).push({
          x: ((point.x - frame.left) / frame.width) * 100,
          y: ((point.y - frame.top) / frame.height) * 100,
        });
        bounds[key] = {
          l: Math.min(old?.l ?? Infinity, rect.left),
          t: Math.min(old?.t ?? Infinity, rect.top),
          r: Math.max(old?.r ?? -Infinity, rect.right),
          b: Math.max(old?.b ?? -Infinity, rect.bottom),
        };
      });
      setPieces(centers);
      setMarkers(
        Object.fromEntries(
          Object.entries(bounds).map(([key, { l, t, r, b }]) => [
            key,
            {
              x: (((l + r) / 2 - frame.left) / frame.width) * 100,
              y: (((t + b) / 2 - frame.top) / frame.height) * 100,
              w: ((r - l) / frame.width) * 100,
              h: ((b - t) / frame.height) * 100,
            },
          ])
        )
      );
    });
  }, [overlay, mode]);

  // Kích thước chữ cố định nên phải xếp lại tên mỗi khi khung bản đồ đổi cỡ
  useLayoutEffect(() => {
    const frame = overlayRef.current?.parentElement;
    if (!frame || mode !== "plan") return;
    const observer = new ResizeObserver(() => placeLabels(frame));
    observer.observe(frame);
    placeLabels(frame);
    document.fonts.ready.then(() => placeLabels(frame));
    const stopTurn = observeTurn(frame, () => placeLabels(frame));
    return () => {
      observer.disconnect();
      stopTurn();
    };
  }, [markers, mode, itemOpen]);

  useEffect(() => {
    setHovered(null);
    setOverview(false);
  }, [selected]);

  const focusMarker = selected ? markers[selected] : undefined;
  // Công trình nằm ở hai chỗ thì hiện cả hai và phóng tới điểm giữa
  const focusSpots = MAP_SPOTS.filter(({ layer2 }) => normalize(layer2) === selected);
  const middle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;
  const focusPoint =
    focusSpots.length > 0
      ? { x: middle(focusSpots.map(({ x }) => x)), y: middle(focusSpots.map(({ y }) => y)) }
      : undefined;

  // Mở công trình thì hiện từng hạng mục bên trong; bản vẽ không có mã thì hiện cả khối
  const groups = useMemo(
    () => (tree.projectRows ? itemGroupsOf(tree.projectRows) : []),
    [tree.projectRows]
  );
  const openItem = (item: string) => {
    if (tree.project) tree.openItem(tree.project, item);
  };
  const itemLayer = groups.length > 0 && <ItemLayer groups={groups} onOpen={openItem} />;

  // Bấm "Xem toàn bộ" thì bỏ phóng nhưng vẫn giữ công trình đang chọn
  const planTarget = overview ? undefined : focusMarker;

  const selectSpot = ({ layer2, label }: Hotspot) => {
    const key = normalize(layer2);
    onSelect(projects?.find((project) => project.key === key) ?? { key, layer2, label, items: [] });
  };

  const handleShapeClick = (event: React.MouseEvent) => {
    const name = (event.target as Element).closest("[data-name]")?.getAttribute("data-name");
    const project = projects?.find((item) => item.key === normalize(name ?? ""));
    if (project) onSelect(project);
  };

  // Xem một hạng mục thì dùng cả khung, không còn bản đồ và danh sách
  if (tree.project && itemOpen && projectId) {
    return (
      <ItemDetail
        projectId={projectId}
        projects={projects ?? []}
        tree={tree}
        onSelectProject={onSelect}
        canEdit={canEdit}
      />
    );
  }

  const unavailable = !projectId && !connecting;

  return (
    <div className={styles.view}>
      <div className={styles.card} data-unlabelled={(mode === "plan" && !labelled) || undefined}>
        {mode === "plan" ? (
          <div className={styles.turn} data-turn style={turnStyle(turn)}>
            <div
              className={`${styles.picture} ${styles.plan}`}
              data-focused={selected ? true : undefined}
              data-zoomed={planTarget ? true : undefined}
              style={zoomStyle(planTarget, planZoom(planTarget, 70, 2.4))}
            >
              <Image src="/HOME_BG.jpg" alt="Mặt bằng tổng thể Ciputra Hanoi" fill sizes={selected ? "170vw" : "75vw"} />
              {overlay && (
                <div
                  ref={overlayRef}
                  className={`${styles.overlay} ${styles.shapes}`}
                  onClick={handleShapeClick}
                  dangerouslySetInnerHTML={overlay}
                />
              )}
              <PlanFocus projectKey={selected} codes={[]} />
              {itemLayer}
              {projects?.flatMap((project, index) => {
                const { key } = project;
                if (itemLayer && key === selected) return [];
                return (pieces[key] ?? []).map((piece, order) => (
                  <button
                    key={`${key}-${order}`}
                    type="button"
                    className={styles.marker}
                    data-selected={selected === key || undefined}
                    data-active={hovered === key || selected === key || undefined}
                    style={{ left: `${piece.x}%`, top: `${piece.y}%` }}
                    aria-label={project.label}
                    onMouseEnter={() => setHovered(key)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => onSelect(project)}
                  >
                    <span className={styles.number} data-number>
                      {index + 1}
                    </span>
                    <span className={styles.tip} data-label>
                      {project.label.replace(/^.* - PHÂN KHU /i, "")}
                    </span>
                  </button>
                ));
              })}
            </div>
          </div>
        ) : (
          <div
            className={`${styles.picture} ${styles.perspective}`}
            data-zoomed={focusPoint ? true : undefined}
            style={zoomStyle(focusPoint, focusMarker ? planZoom(focusMarker, 60, 1.8) : 1.3)}
          >
            <Image src={PERSPECTIVE_IMAGE} alt="Phối cảnh tổng thể Ciputra Hanoi" fill sizes={focusPoint ? "150vw" : "75vw"} />
            <div className={styles.perspectiveFocus}>
              <PlanFocus projectKey={selected} codes={[]} />
              {itemLayer}
            </div>
            {(itemLayer ? [] : selected ? focusSpots : HOTSPOTS).map((spot) => (
              <button
                key={`${spot.layer2}-${spot.x}`}
                type="button"
                className={shared.hotspot}
                data-side={spot.side}
                data-active={selected === normalize(spot.layer2) || undefined}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                onClick={() => selectSpot(spot)}
              >
                <span className={`${shared.hotspotLabel} ${styles.smallLabel}`}>{spot.label}</span>
              </button>
            ))}
          </div>
        )}

        {selected && (
          <ul className={styles.legend}>
            {itemLayer ? (
              groups.map(({ label, color }) => (
                <li key={label}>
                  <i style={{ background: color }} aria-hidden="true" />
                  {label}
                </li>
              ))
            ) : (
              <li>
                <i aria-hidden="true" />
                Công trình đang chọn
              </li>
            )}
          </ul>
        )}

        {/* Chỉ dùng cho mặt bằng; phối cảnh luôn hiện tên và phóng tới mục đang chọn */}
        {mode === "plan" && (
          <MapTools
            labelled={labelled}
            onLabelled={setLabelled}
            overview={overview}
            onOverview={setOverview}
            hasTarget={focusMarker !== undefined}
            turn={turn}
            onTurn={setTurn}
          />
        )}

        <div className={styles.modes}>
          <button type="button" aria-pressed={mode === "plan"} onClick={() => setMode("plan")}>
            Mặt bằng
          </button>
          <button
            type="button"
            aria-pressed={mode === "perspective"}
            onClick={() => setMode("perspective")}
          >
            Phối cảnh
          </button>
        </div>
      </div>

      <div className={styles.panel}>
        {tree.project ? (
          <ProjectDetail
            tree={tree}
            number={(projects?.findIndex(({ key }) => key === selected) ?? -1) + 1}
            marker={markers[tree.project.key]}
          />
        ) : (
          <>
            <p className={styles.badge}>Toàn bộ công trình</p>
            <h2 className={styles.heading}>Tổng quan dự án</h2>
            {unavailable || (failed && !projects) ? (
              <div className={styles.status} role="alert">
                <p>
                  {unavailable
                    ? "Chưa kết nối với mô hình nên chưa tải được danh sách công trình."
                    : failed}
                </p>
                {failed && (
                  <button type="button" onClick={() => setAttempt((value) => value + 1)}>
                    Thử lại
                  </button>
                )}
              </div>
            ) : !projects ? (
              <div className={styles.status}>
                <Loader color="#f3d3c3" size="sm" />
              </div>
            ) : projects.length === 0 ? (
              <p className={styles.status}>Chưa có công trình nào.</p>
            ) : (
              <>
                <p className={styles.note}>
                  {projects.length} công trình. Chạm vào một công trình để xem chi tiết.
                </p>
                <ol className={styles.list}>
                  {projects.map((project, index) => {
                    const { key } = project;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          className={styles.item}
                          data-active={hovered === key || selected === key || undefined}
                          onMouseEnter={() => setHovered(key)}
                          onMouseLeave={() => setHovered(null)}
                          onClick={() => onSelect(project)}
                        >
                          <span className={styles.number}>{index + 1}</span>
                          <span className={styles.text}>
                            <strong>{project.label}</strong>
                            {project.items.length > 0 && <small>{project.items.map((item) => item.label).join(" · ")}</small>}
                          </span>
                          <IconChevronRight size={16} />
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
