import { useCallback, useEffect, useState } from "react";
import { getListMapping } from "../../../api/apigetlimapping";
import type { BoardItem } from "../NightBoard";

interface MappingRow {
  id: number | string;
  button_label_vi: string;
}

interface Mapping {
  id: string;
  label: string;
}

/** Danh sách mapping, tải như trang mapping cũ (bỏ mục "CONTROL") */
export function useMappings(projectId: string | null, enabled: boolean) {
  const [mappings, setMappings] = useState<Mapping[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Giữ mục đã chọn khi đóng modal để nội dung không đổi giữa lúc modal ẩn dần
  const [selected, setSelected] = useState<Mapping | null>(null);
  const [opened, setOpened] = useState(false);

  const close = useCallback(() => setOpened(false), []);

  useEffect(() => {
    if (!enabled) {
      setOpened(false);
      return;
    }
    if (!projectId) return;
    let cancelled = false;
    setFailed(false);
    getListMapping({ token: "", project_id: projectId })
      .then(({ data }: { data: MappingRow[] }) => {
        const next = data
          .filter((row) => row.button_label_vi !== "CONTROL")
          .map((row) => ({ id: String(row.id), label: row.button_label_vi }));
        if (!cancelled) setMappings(next);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, enabled, attempt]);

  const items = (mappings ?? []).map(
    (mapping): BoardItem => ({
      ...mapping,
      description: "Chạm để mở bảng trình chiếu.",
      active: opened && selected?.id === mapping.id,
      onSelect: () => {
        setSelected(mapping);
        setOpened(true);
      },
    })
  );
  const retry = () => setAttempt((value) => value + 1);

  return { items, loaded: mappings !== null, failed, selected, opened, close, retry };
}

export type MappingState = ReturnType<typeof useMappings>;
