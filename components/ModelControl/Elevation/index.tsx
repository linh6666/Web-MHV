"use client";

import { useState } from "react";
import PhotoStage from "../PhotoStage";
import styles from "../ItemDetail/ItemDetail.module.css";

interface ElevationProps {
  urls: string[];
  caption: string;
}

/** Tab "Mặt đứng": ảnh trong public/cong-trinh/mat-dung */
export default function Elevation({ urls, caption }: ElevationProps) {
  const [index, setIndex] = useState(0);
  if (urls.length === 0) return <p className={styles.empty}>Chưa có ảnh mặt đứng.</p>;
  return (
    <PhotoStage urls={urls} index={index} onChange={setIndex} caption={`Mặt đứng · ${caption}`} />
  );
}
