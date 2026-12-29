"use client";

import { useEffect, useRef } from "react";
import { IconX } from "@tabler/icons-react";
import { MOBILE_QUERY } from "../data/media";
import styles from "./Film.module.css";

/** Cùng video với trang /Gioi-thieu-du-an, nhưng có tiếng ngay: phim mở bằng
    một cú nhấp nên trình duyệt cho phép tự phát có tiếng */
const FILM_URL = "https://www.youtube.com/embed/mq6pQgVI-Fc?autoplay=1&mute=0";

interface FilmProps {
  /** Hiệu ứng đèn đi kèm phim đã gửi được tới mô hình */
  lit: boolean;
  onClose: () => void;
}

/** Phim dự án: phủ khung bên trái, menu bên phải vẫn dùng được */
export default function Film({ lit, onClose }: FilmProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Trên điện thoại nút xem phim nằm dưới nên phải cuộn lên; đóng phim thì trả
  // con trỏ bàn phím về nút đã mở
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    if (window.matchMedia(MOBILE_QUERY).matches) {
      boxRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return () => opener?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div ref={boxRef} className={styles.film} role="dialog" aria-label="Phim dự án">
      <iframe
        src={FILM_URL}
        title="Video giới thiệu"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
      />
      {lit && (
        <p className={styles.state} role="status">
          Đèn sa bàn: hiệu ứng theo phim
        </p>
      )}
      <button
        ref={closeRef}
        type="button"
        className={styles.close}
        aria-label="Đóng phim"
        onClick={onClose}
      >
        <IconX size={20} />
      </button>
    </div>
  );
}
