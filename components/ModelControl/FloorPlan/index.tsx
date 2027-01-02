"use client";

import { useState, type ReactNode } from "react";
import PhotoStage from "../PhotoStage";

interface FloorPlanProps {
  urls: string[];
  caption: string;
  /** Vị trí trên mặt bằng tổng thể, hiện khi chưa có bản vẽ riêng */
  fallback: ReactNode;
}

/** Tab "Mặt bằng": bản vẽ trong public/cong-trinh/mat-bang */
export default function FloorPlan({ urls, caption, fallback }: FloorPlanProps) {
  const [index, setIndex] = useState(0);
  if (urls.length === 0) return fallback;
  return (
    <PhotoStage urls={urls} index={index} onChange={setIndex} caption={`Mặt bằng · ${caption}`} />
  );
}
