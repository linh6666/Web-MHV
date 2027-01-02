"use client";

import type { ReactNode } from "react";
import { rangeOf, text, unitsOf, type Row } from "../data/projectData";
import styles from "./UnitSpecs.module.css";

const CORNER = /(căn|lô|nhà|biệt thự)\s+góc|^góc$/i;

/** Dữ liệu không có trường riêng cho căn góc nên nhận theo chữ trong loại, đặc điểm của căn */
const isCorner = (row: Row) =>
  [row.building_type, row.feature_1].some((value) => CORNER.test(text(value).normalize("NFC")));

const sizeOf = (rows: Row[]) => {
  const width = rangeOf(rows, "lot_width", "m");
  const depth = rangeOf(rows, "lot_depth", "m");
  return width && depth ? `${width} × ${depth}` : "";
};

/** Dòng chưa có dữ liệu thì để trống */
const SPECS: [string, (rows: Row[]) => string][] = [
  // Máy chủ chưa có trường diện tích đất, tổng diện tích sàn; có thì đọc bằng rangeOf
  ["Diện tích đất", () => ""],
  ["Kích thước lô", sizeOf],
  ["Diện tích xây dựng", (rows) => rangeOf(rows, "construction_area_1", "m²")],
  ["Tổng diện tích sàn", () => ""],
  ["Số tầng", (rows) => rangeOf(rows, "num_floor")],
];

interface UnitSpecsProps {
  /** Mọi căn của hạng mục */
  rows: Row[];
  /** Căn đang xem; null là xem cả hạng mục */
  unit: Row | null;
  /** Nút cạnh tiêu đề bảng */
  action?: ReactNode;
}

/** Tab "Thông số căn": bảng ở dải thông tin phía dưới */
export default function UnitSpecs({ rows, unit, action }: UnitSpecsProps) {
  const shown = unit ? [unit] : rows;
  // Căn không ghi là căn góc thì tính là căn tiêu chuẩn
  const columns: [string, Row[]][] = [
    ["Căn góc", shown.filter(isCorner)],
    ["Căn tiêu chuẩn", shown.filter((row) => !isCorner(row))],
  ];

  return (
    <section className={styles.specs} aria-label="Thông số kỹ thuật">
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col" className={styles.title}>
              <span className={styles.heading}>
                Thông số kỹ thuật
                {action}
              </span>
            </th>
            {columns.map(([name]) => (
              <th key={name} scope="col" className={styles.column}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SPECS.map(([label, valueOf]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {columns.map(([name, group]) => (
                <td key={name}>{valueOf(group)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.total}>Tổng số lô: {unitsOf(rows).length || ""}</p>
    </section>
  );
}
