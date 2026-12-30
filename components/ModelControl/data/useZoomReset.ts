import { useEffect } from "react";

const CHECK_MS = 250;
/** Đủ để trình duyệt kịp thu lại trước khi bỏ giới hạn, sau đó vẫn phóng tay được */
const HOLD_MS = 400;

const isEditing = () =>
  Boolean(document.activeElement?.matches("input, textarea, select, [contenteditable=true]"));

/** Điện thoại, iPad tự phóng to khi chạm vào ô nhập nhưng không tự thu lại. Nhập xong
    (rời ô nhập, đóng bàn phím hoặc hộp thoại đóng) thì trả về cỡ trước khi chạm */
export function useZoomReset() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport || !window.matchMedia("(pointer: coarse)").matches) return;

    /** Cỡ trước khi chạm vào ô nhập; null là không ở trong ô nào */
    let before: number | null = null;
    let timer: number | undefined;
    let release: (() => void) | undefined;

    const restore = (scale: number) => {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
      if (!meta || viewport.scale <= scale + 0.01) return;
      const original = meta.content;
      // Lệch một chút so với cỡ gốc, vì trùng hẳn thì Chrome coi như không đổi và bỏ qua
      const target = (scale + 0.001).toFixed(4);
      const width = original.replace(/,\s*initial-scale=[^,]*/, "");
      const locked = `${width}, initial-scale=${target}, minimum-scale=${target}, maximum-scale=${target}`;
      meta.content = locked;
      window.scrollTo(0, 0);
      const hold = window.setTimeout(() => release?.(), HOLD_MS);
      release = () => {
        window.clearTimeout(hold);
        release = undefined;
        // Vừa xoay máy thì thẻ đã được đặt lại theo chiều mới, không ghi đè
        if (meta.content === locked) meta.content = original;
      };
    };

    const stop = () => {
      window.clearInterval(timer);
      before = null;
    };

    const onFocus = () => {
      if (before !== null || !isEditing()) return;
      release?.();
      before = viewport.scale;
      // Hộp thoại đóng thì ô nhập biến mất mà không báo rời ô, nên phải tự kiểm tra
      timer = window.setInterval(() => {
        if (before === null || isEditing()) return;
        const scale = before;
        stop();
        restore(scale);
      }, CHECK_MS);
    };

    // Xoay máy thì cỡ cũ không còn đúng
    const landscape = window.matchMedia("(orientation: landscape)");
    document.addEventListener("focusin", onFocus);
    landscape.addEventListener("change", stop);
    return () => {
      document.removeEventListener("focusin", onFocus);
      landscape.removeEventListener("change", stop);
      stop();
      release?.();
    };
  }, []);
}
