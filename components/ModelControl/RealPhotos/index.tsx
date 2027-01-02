"use client";

import { useState } from "react";
import PhotoStage from "../PhotoStage";
import styles from "../ItemDetail/ItemDetail.module.css";

interface RealPhotosProps {
  urls: string[];
  caption: string;
}

/** Tab "Ảnh thực tế": ảnh trong public/cong-trinh/anh-thuc-te */
export default function RealPhotos({ urls, caption }: RealPhotosProps) {
  const [index, setIndex] = useState(0);
  if (urls.length === 0) return <p className={styles.empty}>Chưa có ảnh thực tế.</p>;
  return (
    <PhotoStage urls={urls} index={index} onChange={setIndex} caption={`Ảnh thực tế · ${caption}`} />
  );
}
