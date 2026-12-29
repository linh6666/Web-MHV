"use client";

import { IconMoon, IconSun, IconSunset2 } from "@tabler/icons-react";
import type { LightCommandState } from "../data/useLightCommands";
import NightBoard from "../NightBoard";

const ICONS: Record<string, typeof IconSun> = {
  morning: IconSun,
  afternoon: IconSunset2,
  night: IconMoon,
};

/** Màn hình chế độ chiếu sáng: Sáng, Chiều, Tối */
export default function LightModes({ modes }: { modes: LightCommandState }) {
  const { active, items } = modes;
  return (
    <NightBoard
      title="Chế độ chiếu sáng"
      badge={active ? "Đang áp dụng trên sa bàn" : "Chọn chế độ chiếu sáng"}
      note="3 chế độ chiếu sáng: Sáng tắt toàn bộ đèn, Chiều chạy hiệu ứng buổi chiều, Tối bật toàn bộ đèn."
      state={active ? `Đang áp dụng: ${active.label}` : "Chọn chế độ chiếu sáng"}
      caption="Ảnh minh hoạ, đèn thật thay đổi trên sa bàn"
      tone={active ? String(active.id) : undefined}
      items={items.map((item) => {
        const Icon = ICONS[item.id];
        return { ...item, icon: <Icon size={26} stroke={1.5} /> };
      })}
    />
  );
}
