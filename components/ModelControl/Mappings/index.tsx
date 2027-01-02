"use client";

import { Loader } from "@mantine/core";
import ProjectionModal from "../../Control/Menu/ProjectionModal";
import type { MappingState } from "../data/useMappings";
import NightBoard from "../NightBoard";

interface MappingsProps {
  projectId: string | null;
  /** Đang tìm mã dự án trên máy chủ */
  connecting: boolean;
  mappings: MappingState;
}

/** Màn hình mapping; chọn một mục thì mở modal trình chiếu có sẵn */
export default function Mappings({ projectId, connecting, mappings }: MappingsProps) {
  const { items, loaded, failed, selected, opened, close, retry } = mappings;

  let placeholder = null;
  if (!projectId && !connecting) {
    placeholder = <p role="alert">Chưa kết nối với mô hình nên chưa tải được danh sách mapping.</p>;
  } else if (failed && !loaded) {
    placeholder = (
      <>
        <p role="alert">Không tải được danh sách mapping.</p>
        <button type="button" onClick={retry}>
          Thử lại
        </button>
      </>
    );
  } else if (!loaded) {
    placeholder = <Loader color="#f3d3c3" size="sm" />;
  } else if (items.length === 0) {
    placeholder = <p>Chưa có mapping nào.</p>;
  }

  return (
    <>
      <NightBoard
        title="Project Mapping"
        badge="Chọn mapping"
        note={`${items.length} mapping. Chọn một mục để mở bảng điều khiển trình chiếu.`}
        state={opened && selected ? `Đang chọn: ${selected.label}` : "Chọn mapping để trình chiếu trên sa bàn"}
        caption="Ảnh minh hoạ, mapping chiếu trực tiếp trên sa bàn"
        items={items}
        placeholder={placeholder}
      />
      <ProjectionModal
        opened={opened}
        onClose={close}
        project_id={projectId}
        mappingId={selected?.id ?? null}
      />
    </>
  );
}
