"use client";

import { useEffect, useRef } from "react";
import { IconChevronDown } from "@tabler/icons-react";
import type { AmenityState } from "../data/useAmenities";
import styles from "../ProjectList/ProjectList.module.css";

/** Danh sách tiện ích ở menu bên phải */
export default function AmenityList({ amenities }: { amenities: AmenityState }) {
  const { groups, group: selected, item: selectedItem } = amenities;
  const listRef = useRef<HTMLUListElement>(null);

  // Đưa nhóm vừa mở vào tầm nhìn để thấy được các hạng mục bên trong
  useEffect(() => {
    const list = listRef.current;
    const group = list?.querySelector("[data-open]");
    if (!list || !group) return;
    list.scrollTop += group.getBoundingClientRect().top - list.getBoundingClientRect().top;
  }, [selected]);

  return (
    <section className={styles.section} aria-label="Danh sách tiện ích">
      <h2 className={styles.title}>Tiện ích</h2>
      <ul ref={listRef} className={styles.list}>
        {groups?.map((group) => {
          const open = selected?.label === group.label;
          const nested = group.items.length > 0;
          return (
            <li key={group.label} className={styles.group} data-open={open || undefined}>
              <button
                type="button"
                className={styles.toggle}
                aria-expanded={nested ? open : undefined}
                aria-pressed={nested ? undefined : open}
                onClick={() => (open ? amenities.close() : amenities.open(group))}
              >
                <i aria-hidden="true" />
                <span>{group.label}</span>
                {nested && <IconChevronDown size={14} />}
              </button>
              {open && nested && (
                <div className={styles.items}>
                  {group.items.map((item) => {
                    const active = selectedItem?.label === item.label;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        data-active={active || undefined}
                        aria-pressed={active}
                        onClick={() => amenities.openItem(active ? null : item)}
                      >
                        <i aria-hidden="true" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
