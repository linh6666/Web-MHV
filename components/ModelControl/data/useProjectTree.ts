import { useCallback, useRef, useState } from "react";
import { NotificationExtension } from "../../../extension/NotificationExtension";
import type { NotifySent } from "../SentNotice";
import { loadRows } from "./loadRows";
import type { Project, Row } from "./projectData";

interface TreeState {
  project: Project | null;
  /** Dữ liệu của công trình đang xem; null là đang tải */
  projectRows: Row[] | null;
  item: string | null;
  /** Dữ liệu của hạng mục đang xem; null là đang tải */
  rows: Row[] | null;
  unit: Row | null;
  failed: boolean;
}

const EMPTY: TreeState = {
  project: null,
  projectRows: null,
  item: null,
  rows: null,
  unit: null,
  failed: false,
};

/**
 * Công trình (layer2), hạng mục (layer3) và căn (layer4) đang xem ở khung giữa.
 * Mỗi lần mở là một lần gọi API như các trang cũ: vừa lấy dữ liệu, vừa bật đèn
 * phần đang chọn trên mô hình (trừ khi readOnly).
 */
export function useProjectTree(projectId: string | null, onSent: NotifySent, readOnly: boolean) {
  const [tree, setTree] = useState<TreeState>(EMPTY);
  const requestRef = useRef(0);

  /** Trả về null khi người dùng đã chọn mục khác trong lúc chờ */
  const request = async (...names: string[]): Promise<Row[] | null> => {
    requestRef.current += 1;
    const id = requestRef.current;
    const layer = `layer${names.length + 1}`;
    try {
      const rows = await loadRows(
        {
          project_id: projectId ?? "",
          filters: [
            { label: "layer1", values: ["ct", "ct;ti"] },
            ...names.map((name, index) => ({ label: `layer${index + 2}`, values: [name] })),
          ],
          mapping: [{ label: layer, key: names[names.length - 1] }],
        },
        readOnly
      );
      return id === requestRef.current ? rows : null;
    } catch (error) {
      if (id !== requestRef.current) return null;
      throw error;
    }
  };

  const reset = useCallback(() => {
    requestRef.current += 1;
    setTree(EMPTY);
  }, []);

  const openProject = async (project: Project) => {
    setTree({ ...EMPTY, project });
    try {
      const projectRows = await request(project.layer2);
      if (!projectRows) return;
      setTree({ ...EMPTY, project, projectRows });
      onSent(project.label);
    } catch {
      setTree({ ...EMPTY, project, failed: true });
    }
  };

  const openItem = async (project: Project, item: string) => {
    const projectRows = tree.project?.key === project.key ? tree.projectRows : null;
    const next = { ...EMPTY, project, projectRows, item };
    setTree(next);
    try {
      const rows = await request(project.layer2, item);
      if (!rows) return;
      setTree({ ...next, rows });
      onSent(item, project.label);
    } catch {
      setTree({ ...next, failed: true });
    }
  };

  const openUnit = async (name: string) => {
    const { project, item } = tree;
    if (!project || !item) return;
    try {
      const rows = await request(project.layer2, item, name);
      if (!rows) return;
      onSent(name, item, project.label);
      if (rows.length === 0) NotificationExtension.Info("Chưa có thông tin cho mục này.");
      else setTree((current) => ({ ...current, unit: rows[0] }));
    } catch {
      NotificationExtension.Fails("Không tải được thông tin của mục này.");
    }
  };

  const closeUnit = () => setTree((current) => ({ ...current, unit: null }));

  /** Cập nhật căn vừa sửa ngay trên màn hình, không gọi API để khỏi gửi lại lệnh đèn */
  const patchUnit = (leafId: string, updates: Row) => {
    const patch = (row: Row): Row =>
      String(row.leaf_id ?? "") === leafId ? { ...row, ...updates } : row;
    setTree((current) => ({
      ...current,
      projectRows: current.projectRows?.map(patch) ?? null,
      rows: current.rows?.map(patch) ?? null,
      unit: current.unit && patch(current.unit),
    }));
  };

  return { ...tree, reset, openProject, openItem, openUnit, closeUnit, patchUnit };
}

export type ProjectTree = ReturnType<typeof useProjectTree>;
