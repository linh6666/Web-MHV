"use client";

import { useState } from "react";
import { Loader } from "@mantine/core";
import { IconChevronRight } from "@tabler/icons-react";
import type { AmenityState } from "../data/useAmenities";
import list from "../FeaturedProjects/FeaturedProjects.module.css";
import AmenityDetail from "./AmenityDetail";
import AmenityMap, { type Label } from "./AmenityMap";
import GroupPanel from "./GroupPanel";
import styles from "./Amenities.module.css";

interface AmenitiesProps {
  projectId: string | null;
  /** Đang tìm mã dự án trên máy chủ */
  connecting: boolean;
  amenities: AmenityState;
}

export default function Amenities({ projectId, connecting, amenities }: AmenitiesProps) {
  const { groups, failed, group, detail } = amenities;
  const [labels, setLabels] = useState<Label[]>([]);
  const unavailable = !projectId && !connecting;
  const nested = groups?.filter(({ items }) => items.length > 0).map(({ label }) => label) ?? [];

  // Chi tiết dùng cả khung, không còn bản đồ và danh sách
  if (group && detail && projectId) {
    return (
      <AmenityDetail projectId={projectId} amenities={amenities} group={group} detail={detail} />
    );
  }

  const overview = (
    <>
      <p className={list.badge}>Toàn bộ tiện ích</p>
      <h2 className={list.heading}>Tổng quan tiện ích</h2>
      {unavailable || (failed && !groups) ? (
        <div className={list.status} role="alert">
          <p>
            {unavailable
              ? "Chưa kết nối với mô hình nên chưa tải được danh sách tiện ích."
              : "Không tải được danh sách tiện ích."}
          </p>
          {failed && (
            <button type="button" onClick={amenities.retry}>
              Thử lại
            </button>
          )}
        </div>
      ) : !groups ? (
        <div className={list.status}>
          <Loader color="#f3d3c3" size="sm" />
        </div>
      ) : groups.length === 0 ? (
        <p className={list.status}>Chưa có tiện ích nào.</p>
      ) : (
        <>
          <p className={list.note}>
            Chọn một nhóm để sáng trên sa bàn.
            {nested.length > 0 && " Một số nhóm có thêm từng hạng mục bên trong."}
          </p>
          <ul className={list.list}>
            {groups.map((next) => (
              <li key={next.label}>
                <button
                  type="button"
                  className={`${list.item} ${styles.item}`}
                  onClick={() => amenities.open(next)}
                >
                  <i className={styles.swatch} style={{ background: next.color }} aria-hidden="true" />
                  <span className={list.text}>
                    <strong>{next.label}</strong>
                    {next.items.length > 0 && (
                      <small>{next.items.map(({ label }) => label).join(" · ")}</small>
                    )}
                  </span>
                  <IconChevronRight size={16} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );

  return (
    <div className={list.view}>
      <AmenityMap amenities={amenities} labels={labels} onLabels={setLabels} />
      <div className={list.panel}>
        {group ? <GroupPanel amenities={amenities} group={group} labels={labels} /> : overview}
      </div>
    </div>
  );
}
