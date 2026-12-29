import axios from "axios";

/** Câu báo lỗi cho người dùng, ưu tiên lý do máy chủ trả về */
export const errorMessage = (error: unknown, fallback: string): string => {
  if (!axios.isAxiosError(error)) return fallback;
  if (!error.response) return "Không kết nối được tới máy chủ. Vui lòng thử lại.";
  const detail = error.response.data?.detail;
  if (typeof detail === "string" && detail) return `${fallback} Lý do: ${detail}`;
  if (error.response.status === 403) return `${fallback} Tài khoản không có quyền.`;
  return fallback;
};
