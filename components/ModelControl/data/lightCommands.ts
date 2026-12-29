import { createNodeAttribute } from "../../../api/apiLighting";
import { createOFF } from "../../../api/apiOFF";
import { createON } from "../../../api/apiON";
import type { LightCommand } from "./useLightCommands";

const sendEffect = (id: number) => (projectId: string) =>
  createNodeAttribute({ project_id: projectId }, { type_control: "eff", value: 1, rs: 0, id });

/** Hiệu ứng đèn đi kèm phim dự án */
export const sendFilmEffect = sendEffect(7);

/** Muốn đổi tên hoặc mô tả hiệu ứng thì sửa ở đây; số thứ tự là mã gửi tới mô hình */
export const LIGHT_EFFECTS: LightCommand[] = [1, 2, 3, 4, 5].map((id) => ({
  id,
  label: `Hiệu ứng ánh sáng ${id}`,
  description: "Chạm để chạy trên sa bàn.",
  send: sendEffect(id),
}));

/** Ban ngày thì tắt đèn, ban đêm thì bật đèn */
export const LIGHT_MODES: LightCommand[] = [
  {
    id: "morning",
    label: "Sáng",
    description: "Tắt toàn bộ đèn",
    send: (projectId) => createOFF({ project_id: projectId }),
  },
  {
    id: "afternoon",
    label: "Chiều",
    description: "Chạy hiệu ứng buổi chiều",
    send: sendEffect(6),
  },
  {
    id: "night",
    label: "Tối",
    description: "Bật toàn bộ đèn",
    send: (projectId) => createON({ project_id: projectId }),
  },
];
