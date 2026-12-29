"use client";

import type { LightCommandState } from "../data/useLightCommands";
import NightBoard from "../NightBoard";

/** Màn hình hiệu ứng ánh sáng */
export default function LightEffects({ effects }: { effects: LightCommandState }) {
  const { active, items } = effects;
  return (
    <NightBoard
      title="Hiệu ứng ánh sáng"
      badge={active ? "Đang chạy trên sa bàn" : "Chọn hiệu ứng"}
      note={`${items.length} hiệu ứng ánh sáng. Chọn một hiệu ứng để chạy trên sa bàn.`}
      state={active ? `Đang chạy: ${active.label}` : "Chọn hiệu ứng để chạy trên sa bàn"}
      caption="Ảnh minh hoạ, hiệu ứng thật chạy trên sa bàn"
      items={items.map((item) =>
        item.active ? { ...item, description: "Đang chạy trên sa bàn." } : item
      )}
    />
  );
}
