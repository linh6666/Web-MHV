import { MAP_SPOTS } from "./hotspots";

/** Một dòng dữ liệu trả về từ API node_attribute/filter */
export type Row = Record<string, string | number | null | undefined>;

export interface ProjectItem {
  label: string;
  /** Tên các căn/tầng bên trong hạng mục */
  units: string[];
}

export interface Project {
  /** layer2 viết hoa, dùng để so khớp với bản vẽ */
  key: string;
  layer2: string;
  label: string;
  /** Các hạng mục (layer3) thuộc công trình */
  items: ProjectItem[];
}

export const normalize = (value: string) => value.trim().toUpperCase();

/** Bỏ khoảng trắng; giá trị "skip" coi như trống */
export const text = (value: Row[string]): string => {
  const result = String(value ?? "").trim();
  return result.toLowerCase() === "skip" ? "" : result;
};

const DIRECTIONS: Record<string, string> = {
  B: "Bắc",
  ĐB: "Đông Bắc",
  Đ: "Đông",
  ĐN: "Đông Nam",
  N: "Nam",
  TN: "Tây Nam",
  T: "Tây",
  TB: "Tây Bắc",
};

/** Hướng nhà viết đầy đủ, ví dụ "ĐN" thành "Đông Nam" */
export const directionOf = (row: Row) => {
  const value = text(row.feature_2);
  return DIRECTIONS[value.toUpperCase()] ?? value;
};

// layer4 là "skip" nghĩa là hạng mục không chia căn, khi đó không lấy unit_code thay thế
export const unitName = (row: Row) => text(row.layer4 || row.unit_code);

export const codesOf = (rows: Row[]) => rows.map((row) => text(row.unit_code)).filter(Boolean);

const compare = (a: string, b: string) => a.localeCompare(b, "vi", { numeric: true });

/** Danh sách căn (layer4) không trùng tên */
export const unitsOf = (rows: Row[]) =>
  Array.from(new Set(rows.map(unitName).filter(Boolean))).sort(compare);

export const countLabel = (units: string[]) =>
  `${units.length} ${units.every((unit) => /tầng/i.test(unit)) ? "tầng" : "căn"}`;

/** Khoảng nhỏ nhất – lớn nhất, ví dụ "102 – 162 m²"; rỗng khi không có số liệu */
export const rangeOf = (rows: Row[], field: string, unit = "") => {
  const values = rows.map((row) => Number(text(row[field]))).filter((value) => value > 0);
  if (values.length === 0) return "";
  const format = (value: number) => value.toLocaleString("vi-VN");
  const min = Math.min(...values);
  const max = Math.max(...values);
  return `${format(min)}${min === max ? "" : ` – ${format(max)}`} ${unit}`.trim();
};

/** Các dòng dữ liệu của một hạng mục */
export const itemRows = (rows: Row[], label: string) =>
  rows.filter((row) => text(row.layer3) === label && row.group !== "ct;ti");

/** Danh sách hạng mục (layer3), cùng quy tắc với trang chi tiết cũ */
export const itemsOf = (rows: Row[]): ProjectItem[] => {
  const groups = new Map<string, Row[]>();
  rows.forEach((row) => {
    const label = text(row.layer3);
    if (!label || label.includes(";") || row.group === "ct;ti") return;
    groups.set(label, [...(groups.get(label) ?? []), row]);
  });
  return Array.from(groups, ([label, group]) => ({ label, units: unitsOf(group) })).sort((a, b) =>
    compare(a.label, b.label)
  );
};

const LABELS = new Map(MAP_SPOTS.map((spot) => [normalize(spot.layer2), spot.label]));

/** Danh sách công trình (layer2) */
export const projectsOf = (rows: Row[]): Project[] => {
  const groups = new Map<string, { layer2: string; rows: Row[] }>();
  rows.forEach((row) => {
    String(row.layer2 ?? "")
      .split(";")
      .map(text)
      .filter(Boolean)
      .forEach((layer2) => {
        const key = normalize(layer2);
        const group = groups.get(key) ?? { layer2, rows: [] };
        group.rows.push(row);
        groups.set(key, group);
      });
  });
  return Array.from(groups, ([key, group]) => ({
    key,
    layer2: group.layer2,
    label: LABELS.get(key) ?? group.layer2,
    items: itemsOf(group.rows),
  })).sort((a, b) => compare(a.label, b.label));
};
