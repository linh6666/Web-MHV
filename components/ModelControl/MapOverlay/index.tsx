import { useLayoutEffect, useRef, useState } from "react";
import { mapSvg } from "../Data";
import { placeNames, type MapLabel } from "./placeNames";
import styles from "./MapOverlay.module.css";

const markup = {
  __html: mapSvg.replace("<svg ", '<svg preserveAspectRatio="none" '),
};

/** Bản vẽ phân khu trong Data.ts, mỗi hình có tên (data-name) nằm ngay trên hình đó */
export default function MapOverlay() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [labels, setLabels] = useState<MapLabel[]>([]);

  // Vị trí và cỡ chữ đều theo tỉ lệ bản vẽ nên chỉ cần tính một lần
  useLayoutEffect(() => {
    const svg = frameRef.current?.querySelector("svg");
    if (svg) setLabels(placeNames(svg));
  }, []);

  return (
    <div ref={frameRef} className={styles.overlay} aria-hidden="true">
      <div className={styles.drawing} dangerouslySetInnerHTML={markup} />
      {labels.map(({ lines, code, x, y, size }, index) => (
        <span
          key={index}
          className={code ? styles.code : styles.name}
          style={{ left: `${x}%`, top: `${y}%`, fontSize: `${size}cqw` }}
          data-label
        >
          {lines.join("\n")}
        </span>
      ))}
    </div>
  );
}
