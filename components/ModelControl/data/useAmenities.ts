import { useCallback, useEffect, useRef, useState } from "react";
import { createNodeAttribute } from "../../../api/apifiterutilities";
import { NotificationExtension } from "../../../extension/NotificationExtension";
import type { NotifySent } from "../SentNotice";
import { codesOf, normalize, text, type Row } from "./projectData";

export interface AmenityItem {
  label: string;
  rows: Row[];
}

export interface AmenityGroup {
  /** layer2, giữ nguyên chữ như trên máy chủ để gửi lại khi lọc */
  label: string;
  color: string;
  rows: Row[];
  /** Hạng mục bên trong (layer3); rỗng khi nhóm không chia nhỏ */
  items: AmenityItem[];
}

const COLORS = [
  "#e8a07c",
  "#a9d8a8",
  "#f3e6d4",
  "#c9c9c2",
  "#c07a68",
  "#cdb8dc",
  "#f0dc96",
  "#a5b8d6",
  "#7cc4c0",
  "#f0b6c4",
];

const LAYER1 = { label: "layer1", values: ["ti", "ct;ti"] };

/** Mã hình trên bản vẽ của các dòng dữ liệu */
export const shapeKeys = (rows: Row[]) => codesOf(rows).map(normalize);

/** Gom các dòng theo tên; một dòng có thể thuộc nhiều nhóm, cách nhau bằng ";" */
const groupBy = (rows: Row[], field: string) => {
  const groups = new Map<string, Row[]>();
  rows.forEach((row) => {
    const labels = String(row[field] ?? "").split(";").map(text).filter(Boolean);
    new Set(labels).forEach((label) => groups.set(label, [...(groups.get(label) ?? []), row]));
  });
  return Array.from(groups, ([label, group]) => ({ label, rows: group }));
};

const groupsOf = (rows: Row[]): AmenityGroup[] =>
  groupBy(rows, "layer2").map((group, index) => {
    const items = groupBy(group.rows, "layer3");
    return {
      ...group,
      color: COLORS[index % COLORS.length],
      items: items.length > 1 ? items : [],
    };
  });

/**
 * Tiện ích đang xem. Gọi API như trang tiện ích cũ: một lần khi mở màn hình và
 * một lần mỗi khi chọn nhóm (cũng là lệnh bật đèn nhóm đó trên mô hình).
 * Chọn hạng mục bên trong nhóm chỉ đổi hiển thị, không gửi lệnh.
 */
export function useAmenities(projectId: string | null, enabled: boolean, onSent: NotifySent) {
  const [groups, setGroups] = useState<AmenityGroup[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [group, setGroup] = useState<AmenityGroup | null>(null);
  const [item, setItem] = useState<AmenityItem | null>(null);
  /** Mã hình mà máy chủ trả về cho nhóm đang chọn */
  const [codes, setCodes] = useState<string[] | null>(null);
  const requestRef = useRef(0);

  const close = useCallback(() => {
    requestRef.current += 1;
    setGroup(null);
    setItem(null);
    setCodes(null);
  }, []);

  useEffect(() => {
    if (!enabled) {
      close();
      return;
    }
    if (!projectId) return;
    let cancelled = false;
    setFailed(false);
    createNodeAttribute({ project_id: projectId, filters: [LAYER1] })
      .then((response) => {
        if (!Array.isArray(response?.data)) throw new Error("Dữ liệu không hợp lệ");
        if (!cancelled) setGroups(groupsOf(response.data));
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, enabled, attempt, close]);

  const open = async (next: AmenityGroup) => {
    if (!projectId) return;
    close();
    const id = requestRef.current;
    setGroup(next);
    try {
      const response = await createNodeAttribute({
        project_id: projectId,
        filters: [LAYER1, { label: "layer2", values: [next.label] }],
      });
      if (id !== requestRef.current) return;
      if (Array.isArray(response?.data)) setCodes(shapeKeys(response.data));
      onSent(next.label);
    } catch {
      if (id === requestRef.current) {
        NotificationExtension.Fails("Không gửi được lệnh sáng đèn tiện ích tới mô hình.");
      }
    }
  };

  /** Mục xem ở màn hình chi tiết: hạng mục, hoặc nhóm không chia nhỏ */
  const detail = item ?? (group?.items.length === 0 ? group : null);

  const retry = () => setAttempt((value) => value + 1);

  return { groups, failed, group, item, detail, codes, open, close, retry, openItem: setItem };
}

export type AmenityState = ReturnType<typeof useAmenities>;
