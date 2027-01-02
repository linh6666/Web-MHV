import { codesOf, itemRows, itemsOf, normalize, type Row } from "../data/projectData";
import { hasShape } from "../PlanPicture";

const COLORS = ["#f5b942", "#5cc8ff", "#ff8266", "#86e08a", "#cf9cff", "#ffe98a", "#4fe0c8", "#ff9fce"];

export interface ItemGroup {
  /** Tên hạng mục; nhiều tên khi các hạng mục dùng chung một mã trên bản vẽ */
  items: string[];
  label: string;
  color: string;
  /** Mã hình trên bản vẽ */
  codes: string[];
}

/** Các hạng mục của công trình có hình trên bản vẽ, mỗi hạng mục một màu */
export const itemGroupsOf = (rows: Row[]): ItemGroup[] => {
  const itemsByCode = new Map<string, string[]>();
  itemsOf(rows).forEach(({ label }) => {
    new Set(codesOf(itemRows(rows, label)).map(normalize)).forEach((code) => {
      if (hasShape(code)) itemsByCode.set(code, [...(itemsByCode.get(code) ?? []), label]);
    });
  });

  const groups = new Map<string, { items: string[]; codes: string[] }>();
  itemsByCode.forEach((items, code) => {
    const label = items.join(" / ");
    const group = groups.get(label) ?? { items, codes: [] };
    group.codes.push(code);
    groups.set(label, group);
  });
  return Array.from(groups, ([label, group]) => ({ label, ...group }))
    .sort((a, b) => a.label.localeCompare(b.label, "vi", { numeric: true }))
    .map((group, index) => ({ ...group, color: COLORS[index % COLORS.length] }));
};
