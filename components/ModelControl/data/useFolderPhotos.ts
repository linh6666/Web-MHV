import { useEffect, useMemo, useState } from "react";

/** Tên thư mục trong public/cong-trinh, mỗi tab ảnh một thư mục */
export type PhotoFolder = "mat-bang" | "mat-dung" | "anh-thuc-te";

/** So tên thư mục với tên công trình, bỏ qua dấu, chữ hoa và ký tự đặc biệt */
const slug = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const photosOf = (files: string[], folder: PhotoFolder, parents: string[], item: string) => {
  const own: string[] = [];
  const shared: string[] = [];
  files.forEach((file) => {
    const parts = file.split("/");
    if (parts[0] !== folder || !parents.includes(slug(parts[1]))) return;
    const url = `/cong-trinh/${parts.map(encodeURIComponent).join("/")}`;
    if (parts.length === 3) shared.push(url);
    else if (parts.length === 4 && slug(parts[2]) === slug(item)) own.push(url);
  });
  return own.length > 0 ? own : shared;
};

export interface FolderPhotos {
  floorPlans: string[];
  elevations: string[];
  realPhotos: string[];
}

/**
 * Ảnh mặt bằng, mặt đứng, thực tế của hạng mục; chưa có ảnh riêng thì dùng ảnh chung.
 * `names` là các tên có thể đặt cho thư mục công trình hoặc nhóm tiện ích
 */
export function useFolderPhotos(names: string[], item: string | null): FolderPhotos {
  const parentKey = names.map(slug).join("|");
  const [files, setFiles] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/model-control/anh")
      .then((response) => (response.ok ? response.json() : []))
      .then((list: string[]) => {
        if (!cancelled) setFiles(list);
      })
      .catch(() => {}); // không có danh sách thì các tab báo chưa có ảnh
    return () => {
      cancelled = true;
    };
  }, []);

  return useMemo(() => {
    const parents = parentKey.split("|").filter(Boolean);
    const of = (folder: PhotoFolder) => photosOf(files, folder, parents, item ?? "");
    return { floorPlans: of("mat-bang"), elevations: of("mat-dung"), realPhotos: of("anh-thuc-te") };
  }, [files, parentKey, item]);
}
