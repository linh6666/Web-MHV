"use client";

import { useEffect, useRef } from "react";
import { Image } from "@mantine/core";
import { IconChevronLeft, IconChevronRight, IconX } from "@tabler/icons-react";
import styles from "./Lightbox.module.css";

interface LightboxProps {
  urls: string[];
  index: number;
  caption: string;
  onChange: (index: number) => void;
  onClose: () => void;
}

/** Vuốt ngắn hơn khoảng này (px) thì coi như chạm */
const SWIPE = 50;

/** Xem ảnh lớn: phủ khung bên trái, menu bên phải vẫn dùng được */
export default function Lightbox({ urls, index, caption, onChange, onClose }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchRef = useRef<number | null>(null);
  const many = urls.length > 1;

  const move = (step: number) => {
    if (many) onChange((index + step + urls.length) % urls.length);
  };

  // Đóng xong thì trả con trỏ bàn phím về nút đã mở ảnh
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => opener?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowLeft") move(-1);
      else if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div
      className={styles.lightbox}
      role="dialog"
      aria-label={`Ảnh ${caption}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onTouchStart={(event) => {
        touchRef.current = event.touches.length === 1 ? event.touches[0].clientX : null;
      }}
      onTouchEnd={(event) => {
        if (touchRef.current === null) return;
        const distance = event.changedTouches[0].clientX - touchRef.current;
        touchRef.current = null;
        if (Math.abs(distance) > SWIPE) move(distance > 0 ? -1 : 1);
      }}
    >
      <Image src={urls[index]} alt={`${caption}, ảnh ${index + 1}`} />

      <p className={styles.caption} aria-live="polite">
        {String(index + 1).padStart(2, "0")} / {urls.length} · {caption}
      </p>

      <button
        ref={closeRef}
        type="button"
        className={styles.close}
        aria-label="Đóng ảnh"
        onClick={onClose}
      >
        <IconX size={20} />
      </button>
      {many && (
        <>
          <button
            type="button"
            className={styles.previous}
            aria-label="Ảnh trước"
            onClick={() => move(-1)}
          >
            <IconChevronLeft size={20} />
          </button>
          <button
            type="button"
            className={styles.next}
            aria-label="Ảnh sau"
            onClick={() => move(1)}
          >
            <IconChevronRight size={20} />
          </button>
        </>
      )}
    </div>
  );
}
