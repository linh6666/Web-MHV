import { useCallback, useState } from "react";
import { getCurrentUser } from "../../../api/apiProfile";
import { disconnectSocket } from "../../../services/socket";

const FALLBACK_NAME = "Tài khoản";

/** Tài khoản quản trị (và superuser) chỉ vào để sửa thông tin, ảnh của căn, không
    điều khiển mô hình; các tài khoản khác thì ngược lại. Đây chỉ là phần giao diện,
    máy chủ mới là nơi chặn quyền thật */
const EDITOR_ROLES = ["system admin", "admin"];

/** Tên người đang đăng nhập; null là chưa đăng nhập */
export function useAccount() {
  const [name, setName] = useState<string | null>(null);
  const [canEdit, setCanEdit] = useState(false);
  /** Hiện ở màn hình tài khoản; rỗng là chưa tải được */
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");

  /** Trả về true nếu là tài khoản chỉ để sửa; null nếu máy chủ không còn tài khoản
      này, khi đó phiên đăng nhập cũ đã được xoá */
  const load = useCallback(async (): Promise<boolean | null> => {
    const token = localStorage.getItem("access_token");
    setName((current) => current ?? FALLBACK_NAME);
    setCanEdit(false);
    setEmail("");
    setRole("");
    try {
      const user = await getCurrentUser();
      setName(user?.full_name?.trim() || FALLBACK_NAME);
      const roleName: string = user?.role_system_name?.trim() ?? "";
      setEmail(user?.email ?? "");
      setRole(roleName || (user?.is_superuser === true ? "Superuser" : ""));
      const editor =
        user?.is_superuser === true || EDITOR_ROLES.includes(roleName.toLowerCase());
      setCanEdit(editor);
      return editor;
    } catch (error) {
      const status = (error as { response?: { status?: number } } | null)?.response?.status;
      // Vừa đăng nhập lại trong lúc đợi thì phiên mới không liên quan tới lỗi này
      if (status === 404 && localStorage.getItem("access_token") === token) {
        disconnectSocket();
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        setName(null);
        return null;
      }
      console.error("Không tải được thông tin tài khoản:", error);
      // Máy chủ không nhận token nữa thì coi như chưa đăng nhập
      if (status === 401 || status === 403) setName(null);
      return false;
    }
  }, []);

  return { name, email, role, canEdit, load };
}
