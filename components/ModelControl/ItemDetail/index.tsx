"use client";

import { useEffect, useRef } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import PhotoHero, { usePhotoView } from "../PhotoHero";
import { heroTabs } from "../PhotoHero/heroTabs";
import PlanPicture from "../PlanPicture";
import UnitEditor from "../UnitEditor";
import PhotosButton from "../UnitEditor/PhotosButton";
import UnitSpecs from "../UnitSpecs";
import type { UnitUpdates } from "../../../api/apiUnit";
import {
  codesOf,
  countLabel,
  directionOf,
  itemRows,
  itemsOf,
  rangeOf,
  text,
  unitName,
  unitsOf,
  type Project,
  type Row,
} from "../data/projectData";
import { useFolderPhotos } from "../data/useFolderPhotos";
import { usePhotos } from "../data/usePhotos";
import type { ProjectTree } from "../data/useProjectTree";
import { MOBILE_QUERY } from "../data/media";
import styles from "./ItemDetail.module.css";

/** Các thông số phụ, hiện thành hàng chữ nhỏ */
const getFacts = (row: Row): [string, string][] => {
  const price = Number(row.price);
  const facts: [string, string][] = [
    ["Loại công trình", text(row.building_type)],
    ["Phòng ngủ", text(row.bedroom)],
    ["Phòng tắm", text(row.bathroom)],
    ["Hướng", directionOf(row)],
    ["Hướng cửa chính", text(row.main_door_direction)],
    ["Hướng ban công", text(row.balcony_direction)],
    ["Cảnh quan", text(row.view)],
    ["Tiện ích", text(row.feature_1)],
    ["Giá", price > 0 ? `${new Intl.NumberFormat("vi-VN").format(price)} VNĐ` : ""],
    ["Trạng thái", text(row.status_unit)],
  ];
  return facts.filter(([, value]) => value);
};

/** Các thông số chính, hiện thành số lớn: [giá trị, đơn vị, nhãn] */
const getStats = (rows: Row[], unitCount: number): [string, string, string][] => {
  const width = rows.length === 1 ? text(rows[0].lot_width) : "";
  const depth = rows.length === 1 ? text(rows[0].lot_depth) : "";
  const stats: [string, string, string][] = [
    [unitCount > 0 ? String(unitCount) : "", "", "Số căn"],
    [rangeOf(rows, "num_floor"), "", "Số tầng"],
    [rangeOf(rows, "construction_area_1"), "m²", "Diện tích xây dựng T1"],
    [rangeOf(rows, "construction_area_2"), "m²", "Diện tích xây dựng T2"],
    [width && depth ? `${width} x ${depth}` : "", "m", "Kích thước"],
  ];
  return stats.filter(([value]) => value);
};

interface ItemDetailProps {
  projectId: string;
  projects: Project[];
  tree: ProjectTree;
  onSelectProject: (project: Project) => void;
  /** Tài khoản được sửa thông tin, ảnh của căn */
  canEdit: boolean;
}

export default function ItemDetail({
  projectId,
  projects,
  tree,
  onSelectProject,
  canEdit,
}: ItemDetailProps) {
  const { project, projectRows, item, rows, unit, failed } = tree;
  const units = unitsOf(rows ?? []);
  const current = unit ?? (units.length === 0 ? rows?.[0] : undefined);
  const { photos, reload: reloadPhotos } = usePhotos(projectId, current);

  const folderPhotos = useFolderPhotos(project ? [project.label, project.layer2] : [], item);

  const view = usePhotoView(photos);
  const topRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  // Trên iPad dọc và điện thoại, menu nằm dưới nên phải cuộn lên phần chi tiết
  useEffect(() => {
    if (window.matchMedia(MOBILE_QUERY).matches) {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [item, unit]);

  // Danh sách ô dài thì đưa ô đang chọn vào tầm nhìn
  useEffect(() => {
    const cards = cardsRef.current;
    const active = cards?.querySelector("[aria-current]");
    if (!cards || !active) return;
    cards.scrollTop += active.getBoundingClientRect().top - cards.getBoundingClientRect().top;
  }, [item, rows, unit, view.tab]);

  if (!project || !item) return null;

  // Đổi phân khu, loại nhà thì căn sang nhóm khác: về tổng quan để tải lại danh sách
  const handleSaved = (leafId: string, updates: UnitUpdates) => {
    if (updates.layer2 !== undefined || updates.layer3 !== undefined) tree.reset();
    else tree.patchUnit(leafId, { ...updates });
  };

  const loading = !failed && (!rows || (current !== undefined && photos === null));
  const codes = codesOf(unit ? [unit] : rows ?? []);
  const siblings = projectRows ? itemsOf(projectRows) : project.items;
  const shownRows = current ? [current] : rows ?? [];
  const stats = getStats(shownRows, unit ? 0 : units.length);
  const facts = current ? getFacts(current) : [];
  const description =
    text(photos?.[view.index]?.description_vi) ||
    shownRows.map((row) => text(row.describe_vi) || text(row.describe)).find(Boolean);

  const cards =
    units.length > 0
      ? units.map((name) => {
          const unitRows = (rows ?? []).filter((row) => unitName(row) === name);
          return {
            name,
            detail: rangeOf(unitRows, "construction_area_1", "m²") || text(unitRows[0]?.status_unit),
            active: unit !== null && unitName(unit) === name,
            open: () => tree.openUnit(name),
          };
        })
      : siblings.map(({ label, units: names }) => {
          const siblingRows = itemRows(projectRows ?? [], label);
          return {
            name: label,
            detail: [
              names.length > 0 ? countLabel(names) : "",
              rangeOf(siblingRows, "construction_area_1", "m²"),
            ]
              .filter(Boolean)
              .join(" · "),
            active: label === item,
            open: () => tree.openItem(project, label),
          };
        });

  /** Bảng thông số thay cho số liệu và danh sách căn ở dải dưới */
  const showSpecs = view.tab === "specs" && !loading;
  const caption = unit ? `${item} · ${unitName(unit)}` : item;
  const plan = (
    <PlanPicture
      projectKey={project.key}
      codes={codes}
      sizes="200vw"
      maxZoom={2.5}
      label={unit ? unitName(unit) : item}
    />
  );
  const tabs = heroTabs({
    photos: folderPhotos,
    caption,
    plan,
    itemKey: `${project.key}|${item}`,
  });

  return (
    <div className={styles.screen}>
      <PhotoHero
        view={view}
        photos={photos}
        loading={loading}
        caption={caption}
        plan={plan}
        tabs={tabs}
      />

      <div ref={topRef} className={styles.nav}>
        <button
          type="button"
          className={styles.navBack}
          onClick={unit ? tree.closeUnit : () => tree.openProject(project)}
        >
          <IconChevronLeft size={16} />
          Quay lại
        </button>
        <select
          aria-label="Công trình"
          value={project.key}
          onChange={(event) => {
            const next = projects.find(({ key }) => key === event.target.value);
            if (next) onSelectProject(next);
          }}
        >
          {!projects.some(({ key }) => key === project.key) && (
            <option value={project.key}>{project.label}</option>
          )}
          {projects.map(({ key, label }) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Hạng mục"
          value={item}
          onChange={(event) => tree.openItem(project, event.target.value)}
        >
          {!siblings.some(({ label }) => label === item) && <option value={item}>{item}</option>}
          {siblings.map(({ label }) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.panel}>
        <div className={styles.summary}>
          <p className={styles.path}>
            {project.label}
            {unit && ` · ${item}`}
          </p>
          <div className={styles.heading}>
            <h2>{unit ? unitName(unit) : item}</h2>
            {canEdit && (
              <UnitEditor
                kind="info"
                projectId={projectId}
                rows={shownRows}
                item={item}
                onSaved={handleSaved}
              />
            )}
          </div>
          {canEdit && current && (
            <PhotosButton
              key={text(current.leaf_id)}
              projectId={projectId}
              row={current}
              name={unit ? unitName(unit) : item}
              photos={photos}
              onChanged={reloadPhotos}
            />
          )}
          {description && <p className={styles.description}>{description}</p>}
        </div>

        <div className={styles.info}>
          {failed ? (
            <div className={styles.failed} role="alert">
              <p>Không tải được thông tin hạng mục.</p>
              <button type="button" onClick={() => tree.openItem(project, item)}>
                Thử lại
              </button>
            </div>
          ) : showSpecs ? (
            <UnitSpecs
              rows={rows ?? []}
              unit={unit}
              action={
                canEdit && (
                  <UnitEditor
                    kind="specs"
                    projectId={projectId}
                    rows={shownRows}
                    item={item}
                    onSaved={handleSaved}
                  />
                )
              }
            />
          ) : (
            <>
              {stats.length > 0 && (
                <dl className={styles.stats}>
                  {stats.map(([value, suffix, label]) => (
                    <div key={label}>
                      <dd>
                        {value}
                        {suffix && <small>{suffix}</small>}
                      </dd>
                      <dt>{label}</dt>
                    </div>
                  ))}
                </dl>
              )}
              {facts.length > 0 && (
                <dl className={styles.facts}>
                  {facts.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}:</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </>
          )}
          {rows && !showSpecs && (
            <div ref={cardsRef} className={styles.cards}>
              {cards.map(({ name, detail, active, open }) => (
                <button
                  key={name}
                  type="button"
                  aria-current={active || undefined}
                  onClick={() => {
                    if (!active) open();
                  }}
                >
                  <span>
                    <strong>{name}</strong>
                    {detail && <small>{detail}</small>}
                  </span>
                  {!active && <IconChevronRight size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className={styles.location}
          aria-label="Xem vị trí trên mặt bằng"
          onClick={() => view.setTab(folderPhotos.floorPlans.length > 0 ? "plan" : "floor")}
        >
          <PlanPicture projectKey={project.key} codes={codes} sizes="1200px" maxZoom={5} />
          <span>Vị trí trên mô hình</span>
        </button>
      </div>
    </div>
  );
}
