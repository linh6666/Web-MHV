import styles from "./RotateNotice.module.css";

/** Điện thoại, iPad cầm dọc: che toàn bộ giao diện và nhắc xoay ngang. Chỉ dùng CSS
    nên hiện đúng ngay khi mở trang, xoay ngang là tự mất */
export default function RotateNotice() {
  return (
    <div className={styles.notice} role="alert">
      <svg viewBox="0 0 48 44" width="48" height="44" aria-hidden="true">
        <rect x="3" y="15" width="42" height="26" rx="3" />
        <path d="M33 15c0-5-3-7-8-7H15M20 2.5 14.5 8l5.5 5.5" />
      </svg>
      <p>Vui lòng xoay ngang màn hình</p>
    </div>
  );
}
