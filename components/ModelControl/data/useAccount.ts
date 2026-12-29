import { useCallback, useState } from "react";
import { getCurrentUser } from "../../../api/apiProfile";

const FALLBACK_NAME = "Tài khoản";

/** Tài khoản quản trị (và superuser) chỉ vào để sửa thông tin, ảnh của căn, không
    điều khiển mô hình; các tài khoản khác thì ngược lại. Đây chỉ là phần giao diện,
    máy chủ mới là nơi chặn quyền thật */
const EDITOR_ROLES = ["system admin", "admin"];

/** Tên người đang đăng nhập; null là chưa đăng nhập */
export function useAccount() {
  const [name, setName] = useState<string | null>(null);
  const [canEdit, setCanEdit] = useState(false);

  /** Trả về true nếu là tài khoản chỉ để sửa */
  const load = useCallback(async (): Promise<boolean> => {
    setName((current) => current ?? FALLBACK_NAME);
    setCanEdit(false);
    try {
      const user = await getCurrentUser();
      setName(user?.full_name?.trim() || FALLBACK_NAME);
      const role = user?.role_system_name?.trim().toLowerCase() ?? "";
      const editor = user?.is_superuser === true || EDITOR_ROLES.includes(role);
      setCanEdit(editor);
      return editor;
    } catch (error) {
      console.error("Không tải được thông tin tài khoản:", error);
      const status = (error as { response?: { status?: number } } | null)?.response?.status;
      // Máy chủ không nhận token nữa thì coi như chưa đăng nhập
      if (status === 401 || status === 403) setName(null);
      return false;
    }
  }, []);

  return { name, canEdit, load };
}
