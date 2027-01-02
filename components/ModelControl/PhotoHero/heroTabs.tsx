import type { ReactNode } from "react";
import Elevation from "../Elevation";
import FloorPlan from "../FloorPlan";
import RealPhotos from "../RealPhotos";
import type { FolderPhotos } from "../data/useFolderPhotos";
import type { HeroTab } from ".";

interface HeroTabsOptions {
  photos: FolderPhotos;
  caption: string;
  /** Vị trí trên mặt bằng tổng thể, dùng khi chưa có bản vẽ mặt bằng */
  plan: ReactNode;
  /** Mục đang xem; đổi mục thì từng tab về ảnh đầu */
  itemKey: string;
}

/** Các tab sau "Phối cảnh", dùng chung cho chi tiết công trình và tiện ích */
export const heroTabs = ({ photos, caption, plan, itemKey }: HeroTabsOptions): HeroTab[] => {
  const { floorPlans, elevations, realPhotos } = photos;
  return [
    {
      id: "floor",
      label: "Mặt bằng",
      count: floorPlans.length,
      content: <FloorPlan key={itemKey} urls={floorPlans} caption={caption} fallback={plan} />,
    },
    {
      id: "elevation",
      label: "Mặt đứng",
      count: elevations.length,
      content: <Elevation key={itemKey} urls={elevations} caption={caption} />,
    },
    {
      id: "real",
      label: "Ảnh thực tế",
      count: realPhotos.length,
      content: <RealPhotos key={itemKey} urls={realPhotos} caption={caption} />,
    },
    { id: "specs", label: "Thông số căn" },
  ];
};
