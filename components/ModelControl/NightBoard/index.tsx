"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { Loader } from "@mantine/core";
import { IconChevronRight } from "@tabler/icons-react";
import list from "../FeaturedProjects/FeaturedProjects.module.css";
import styles from "./NightBoard.module.css";

export interface BoardItem {
  id: string | number;
  label: string;
  description: string;
  /** Chữ nhỏ bên phải ở menu, ví dụ số ảnh */
  detail?: string;
  /** Biểu tượng thay cho số thứ tự; khi đó tên và mô tả nằm cùng hàng */
  icon?: ReactNode;
  active: boolean;
  pending?: boolean;
  onSelect: () => void;
}

interface NightBoardProps {
  title: string;
  badge: string;
  note: string;
  /** Dòng trạng thái ở góc bản đồ */
  state: string;
  caption: string;
  /** Sắc độ bản đồ khi đang chạy: morning, afternoon, night */
  tone?: string;
  items: BoardItem[];
  /** Hiện thay cho danh sách khi đang tải, bị lỗi hoặc chưa có dữ liệu */
  placeholder?: ReactNode;
}

/** Mặt bằng ban đêm và danh sách đánh số (hiệu ứng ánh sáng, mapping, chế độ chiếu sáng) */
export default function NightBoard({
  title,
  badge,
  note,
  state,
  caption,
  tone,
  items,
  placeholder,
}: NightBoardProps) {
  const running = items.some(({ active }) => active) || undefined;

  return (
    <div className={list.view}>
      <div className={`${list.card} ${styles.card}`}>
        <div
          className={`${list.picture} ${list.plan} ${styles.plan}`}
          data-running={running}
          data-tone={tone}
        >
          <Image src="/HOME_BG.jpg" alt="Mặt bằng tổng thể Ciputra Hanoi" fill sizes="75vw" />
        </div>
        <p className={styles.state} data-running={running} role="status">
          <i aria-hidden="true" />
          {state}
        </p>
        <p className={styles.caption}>{caption}</p>
      </div>

      <div className={list.panel}>
        <p className={list.badge}>{badge}</p>
        <h2 className={list.heading}>{title}</h2>
        {placeholder ? (
          <div className={list.status}>{placeholder}</div>
        ) : (
          <>
            <p className={list.note}>{note}</p>
            <ol className={list.list}>
              {items.map(({ id, label, description, icon, active, pending, onSelect }, index) => (
                <li key={id}>
                  <button
                    type="button"
                    className={`${list.item} ${styles.item}`}
                    data-inline={icon ? true : undefined}
                    data-active={active || undefined}
                    aria-pressed={active}
                    onClick={onSelect}
                  >
                    {icon ? (
                      <span className={styles.icon}>{icon}</span>
                    ) : (
                      <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
                    )}
                    <span className={list.text}>
                      <strong>{label}</strong>
                      <small>{description}</small>
                    </span>
                    {pending ? (
                      <Loader color="#f3d3c3" size={16} />
                    ) : (
                      !icon && <IconChevronRight size={16} />
                    )}
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}
