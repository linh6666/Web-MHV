"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "./SentNotice.module.css";

const VISIBLE_MS = 3000;

/** Báo lệnh đã gửi xong; các phần nối bằng dấu "·", ví dụ hạng mục rồi công trình */
export type NotifySent = (...parts: string[]) => void;

export interface Notice {
  id: number;
  text: string;
  /** Câu loa đọc: chỉ tên mục vừa chọn (phần đầu tiên), không đọc cấp cha */
  speech: string;
}

export function useSentNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);

  const show = useCallback((prefix: string, parts: string[]) => {
    setNotice((current) => ({
      id: (current?.id ?? 0) + 1,
      text: [prefix, ...parts].join(" · "),
      speech: parts[0],
    }));
  }, []);
  const notify = useCallback<NotifySent>(
    (...parts) => show("Đã gửi lệnh tới sa bàn", parts),
    [show]
  );
  /** Chọn mục ở menu: chỉ mở màn hình nên không ghi là đã gửi lệnh */
  const notifyOpened = useCallback(
    (label: string) => show("Đã mở", [label]),
    [show]
  );

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  return { notice, notify, notifyOpened };
}

/** Thông báo ở góc dưới cột menu, ngay trên hàng nút ON/OFF */
export default function SentNotice({ notice }: { notice: Notice | null }) {
  return (
    <div className={styles.area} role="status">
      {notice && (
        <p key={notice.id} className={styles.notice}>
          <i aria-hidden="true" />
          {notice.text}
        </p>
      )}
    </div>
  );
}
