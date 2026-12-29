"use client";

import { useEffect, useRef } from "react";
import { IconChevronDown } from "@tabler/icons-react";
import { countLabel, type Project } from "../data/projectData";
import type { ProjectTree } from "../data/useProjectTree";
import styles from "./ProjectList.module.css";

interface ProjectListProps {
  projects: Project[];
  tree: ProjectTree;
  onSelect: (project: Project) => void;
}

export default function ProjectList({ projects, tree, onSelect }: ProjectListProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const expanded = tree.project?.key ?? null;

  // Đưa công trình vừa mở lên đầu danh sách để thấy được các hạng mục
  useEffect(() => {
    const list = listRef.current;
    const group = list?.querySelector("[data-open]");
    if (!list || !group) return;
    list.scrollTop += group.getBoundingClientRect().top - list.getBoundingClientRect().top;
  }, [expanded]);

  const renderItems = (project: Project) => {
    if (project.items.length === 0) {
      return <p className={styles.note}>Chưa có hạng mục nào.</p>;
    }
    return project.items.map((item) => {
      const active = tree.item === item.label;
      return (
        <button
          key={item.label}
          type="button"
          data-active={active || undefined}
          onClick={() => {
            if (!active) tree.openItem(project, item.label);
          }}
        >
          <i aria-hidden="true" />
          <span>{item.label}</span>
          {item.units.length > 0 && <small>{countLabel(item.units)}</small>}
        </button>
      );
    });
  };

  return (
    <section className={styles.section} aria-label="Danh sách công trình">
      <h2 className={styles.title}>Công trình</h2>
      <ul ref={listRef} className={styles.list}>
        {projects.map((project) => {
          const open = expanded === project.key;
          return (
            <li key={project.key} className={styles.group} data-open={open || undefined}>
              <button
                type="button"
                className={styles.toggle}
                aria-expanded={open}
                onClick={() => (open ? tree.reset() : onSelect(project))}
              >
                <i aria-hidden="true" />
                <span>{project.label}</span>
                <IconChevronDown size={14} />
              </button>
              {open && <div className={styles.items}>{renderItems(project)}</div>}
            </li>
          );
        })}
      </ul>
      <p className={styles.note}>Chọn một công trình để xem các hạng mục.</p>
    </section>
  );
}
