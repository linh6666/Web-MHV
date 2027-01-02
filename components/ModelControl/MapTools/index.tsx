"use client";

import { IconFocus2, IconMapPin2, IconTagFilled } from "@tabler/icons-react";
import Compass from "./Compass";
import type { Turn } from "./turn";
import styles from "./MapTools.module.css";

interface MapToolsProps {
  labelled: boolean;
  onLabelled: (labelled: boolean) => void;
  /** Đang hiện toàn bộ mặt bằng thay vì phóng tới mục đang chọn */
  overview: boolean;
  onOverview: (overview: boolean) => void;
  /** Có mục đang chọn để phóng tới */
  hasTarget: boolean;
  turn: Turn;
  onTurn: (turn: Turn) => void;
  className?: string;
}

/** Nút ẩn/hiện tên, về vị trí đang chọn, xem toàn bộ và la bàn ở góc bản đồ */
export default function MapTools({
  labelled,
  onLabelled,
  overview,
  onOverview,
  hasTarget,
  turn,
  onTurn,
  className = "",
}: MapToolsProps) {
  const nameLabel = labelled ? "Ẩn tên trên ảnh" : "Hiện tên trên ảnh";

  return (
    <div className={`${styles.tools} ${className}`}>
      <div className={styles.buttons}>
        <button
          type="button"
          aria-pressed={labelled}
          aria-label="Tên trên ảnh"
          title={nameLabel}
          onClick={() => onLabelled(!labelled)}
        >
          <IconTagFilled size={15} />
        </button>
        <button
          type="button"
          aria-pressed={hasTarget && !overview}
          aria-label="Về vị trí đang chọn"
          title="Về vị trí đang chọn"
          disabled={!hasTarget}
          onClick={() => onOverview(false)}
        >
          <IconFocus2 size={15} />
        </button>
        <button
          type="button"
          aria-pressed={!hasTarget || overview}
          aria-label="Xem toàn bộ"
          title="Xem toàn bộ"
          onClick={() => onOverview(true)}
        >
          <IconMapPin2 size={15} />
        </button>
      </div>
      <Compass turn={turn} onTurn={onTurn} />
    </div>
  );
}
