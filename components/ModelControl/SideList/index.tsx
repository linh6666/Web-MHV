"use client";

import type { BoardItem } from "../NightBoard";
import styles from "../ProjectList/ProjectList.module.css";

interface SideListProps {
  title: string;
  items: Omit<BoardItem, "description">[];
}

/** Danh sách một cấp ở menu bên phải (hiệu ứng ánh sáng, mapping, thư viện) */
export default function SideList({ title, items }: SideListProps) {
  return (
    <section className={styles.section} aria-label={`Danh sách ${title}`}>
      <h2 className={styles.title}>{title}</h2>
      <ul className={styles.list}>
        {items.map(({ id, label, detail, active, onSelect }) => (
          <li key={id} className={styles.group} data-open={active || undefined}>
            <button type="button" className={styles.toggle} aria-pressed={active} onClick={onSelect}>
              <i aria-hidden="true" />
              <span>{label}</span>
              {detail && <small>{detail}</small>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
