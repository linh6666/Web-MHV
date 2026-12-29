import { useLayoutEffect } from "react";

/** Bề rộng bố cục máy tính được thu nhỏ vào màn hình điện thoại xoay ngang.
    Số lớn hơn thì thấy nhiều hơn nhưng chữ nhỏ hơn. */
const DESKTOP_WIDTH = 1440;
const DEFAULT_VIEWPORT = "width=device-width, initial-scale=1";

/** Điện thoại xoay ngang: hiện trọn bố cục máy tính, trình duyệt tự thu nhỏ cho vừa.
    Rời trang hoặc xoay dọc thì trả lại như cũ. */
export function useLandscapeDesktop() {
  useLayoutEffect(() => {
    // Dùng kích thước thật của máy, vì kích thước trang đổi theo chính thiết lập này
    const isPhone =
      window.matchMedia("(pointer: coarse)").matches &&
      Math.min(window.screen.width, window.screen.height) <= 500;
    if (!isPhone) return;

    const landscape = window.matchMedia("(orientation: landscape)");
    const apply = (content: string) => {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
      if (meta && meta.content !== content) meta.content = content;
    };
    const update = () =>
      apply(landscape.matches ? `width=${DESKTOP_WIDTH}` : DEFAULT_VIEWPORT);

    update();
    landscape.addEventListener("change", update);
    // Next.js tạo lại thẻ viewport mỗi lần chuyển mục nên phải áp dụng lại
    const observer = new MutationObserver(update);
    observer.observe(document.head, { childList: true });
    return () => {
      observer.disconnect();
      landscape.removeEventListener("change", update);
      apply(DEFAULT_VIEWPORT);
    };
  }, []);
}
