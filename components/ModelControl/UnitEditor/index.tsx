"use client";

import { useState } from "react";
import { IconPencil } from "@tabler/icons-react";
import { text, unitName, type Row } from "../data/projectData";
import type { UnitUpdates } from "../../../api/apiUnit";
import FieldsModal, { type Field } from "./FieldsModal";
import styles from "./UnitEditor.module.css";

const infoFields = (row: Row): Field[] => [
  { key: "layer2", label: "Phân khu/tòa", required: true },
  { key: "layer3", label: "Loại tòa nhà", required: true },
  { key: "status_unit", label: "Trạng thái", options: ["ĐANG BÁN", "ĐÃ BÁN", "ĐÃ ĐẶT CỌC"] },
  // Trang hiện describe_vi trước, không có mới tới describe
  { key: "describe_vi" in row ? "describe_vi" : "describe", label: "Mô tả", type: "long" },
];

const SPEC_FIELDS: Field[] = [
  {
    key: "building_type",
    label: "Loại công trình",
    hint: 'Có chữ "căn góc" thì số liệu nằm ở cột Căn góc',
  },
  { key: "lot_width", label: "Chiều rộng lô (m)", type: "number" },
  { key: "lot_depth", label: "Chiều dài lô (m)", type: "number" },
  { key: "construction_area_1", label: "Diện tích xây dựng T1 (m²)", type: "number" },
  { key: "construction_area_2", label: "Diện tích xây dựng T2 (m²)", type: "number" },
  { key: "num_floor", label: "Số tầng", type: "number" },
];

interface UnitEditorProps {
  kind: "info" | "specs";
  projectId: string;
  /** Căn đang xem, hoặc mọi căn của hạng mục */
  rows: Row[];
  /** Tên hạng mục */
  item: string;
  onSaved: (leafId: string, updates: UnitUpdates) => void;
}

/** Nút bút mở modal sửa, chỉ hiện với tài khoản có quyền */
export default function UnitEditor({ kind, projectId, rows, item, onSaved }: UnitEditorProps) {
  const [open, setOpen] = useState(false);
  const editable = rows
    .filter((row) => text(row.leaf_id))
    .sort((a, b) => unitName(a).localeCompare(unitName(b), "vi", { numeric: true }));
  if (editable.length === 0) return null;

  const label = kind === "info" ? "Sửa thông tin" : "Sửa thông số";
  const name = (editable.length === 1 && unitName(editable[0])) || item;

  return (
    <>
      <button
        type="button"
        className={styles.pencil}
        aria-label={label}
        title={label}
        onClick={() => setOpen(true)}
      >
        <IconPencil size={18} />
      </button>
      {open && (
        <FieldsModal
          title={`${label} · ${name}`}
          projectId={projectId}
          rows={editable}
          fields={kind === "info" ? infoFields(editable[0]) : SPEC_FIELDS}
          onClose={() => setOpen(false)}
          onSaved={(leafId, updates) => {
            setOpen(false);
            onSaved(leafId, updates);
          }}
        />
      )}
    </>
  );
}
