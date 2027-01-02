import type { CSSProperties } from "react";

/** Góc xoay bản đồ (độ, theo chiều kim đồng hồ); đang kéo la bàn thì bản đồ bám theo tay ngay */
export interface Turn {
  angle: number;
  dragging: boolean;
}

export const NO_TURN: Turn = { angle: 0, dragging: false };

/** Lệch khỏi hướng Bắc từ mức này (độ) thì mục đang chọn luôn nằm gần giữa khung */
const CENTRED_FROM = 45;

/** Đặt lên khung bọc ảnh, cùng thuộc tính data-turn. --cos, --sin dùng để ảnh vẫn vừa/phủ kín khung */
export const turnStyle = ({ angle, dragging }: Turn) => {
  const radian = (angle * Math.PI) / 180;
  const offNorth = Math.abs(angle - Math.round(angle / 360) * 360);
  return {
    "--turn": `${angle}deg`,
    "--cos": Math.abs(Math.cos(radian)).toFixed(5),
    "--sin": Math.abs(Math.sin(radian)).toFixed(5),
    "--near-north": Math.max(0, 1 - offNorth / CENTRED_FROM).toFixed(5),
    "--turn-time": dragging ? "0s" : "0.5s",
  } as CSSProperties;
};

const turnOf = (node: Element) => node.closest<HTMLElement>("[data-turn]");

/** Đo vị trí như khi bản đồ chưa xoay, vì các vị trí được lưu theo % của ảnh */
export function measureFlat<T>(node: Element, measure: () => T): T {
  const frame = turnOf(node);
  if (!frame) return measure();
  frame.style.transition = "none";
  frame.style.transform = "none";
  const result = measure();
  frame.style.transform = "";
  // Bắt trình duyệt nhận góc cũ trước khi bật lại hiệu ứng, để bản đồ không tự quay
  frame.getBoundingClientRect();
  frame.style.transition = "";
  return result;
}

/** Gọi `run` mỗi khi bản đồ xoay và khi xoay xong */
export function observeTurn(node: Element, run: () => void) {
  const frame = turnOf(node);
  if (!frame) return () => {};
  const observer = new MutationObserver(run);
  const handleEnd = (event: TransitionEvent) => {
    if (event.target === frame) run();
  };
  observer.observe(frame, { attributes: true, attributeFilter: ["style"] });
  frame.addEventListener("transitionend", handleEnd);
  return () => {
    observer.disconnect();
    frame.removeEventListener("transitionend", handleEnd);
  };
}
