import { useCallback, useState } from "react";
import { getCurrentUser } from "../../../api/apiProfile";

const FALLBACK_NAME = "Tài khoản";

/** Tên người đang đăng nhập; null là chưa đăng nhập */
export function useAccount() {
  const [name, setName] = useState<string | null>(null);

  const load = useCallback(async () => {
    setName((current) => current ?? FALLBACK_NAME);
    try {
      const user = await getCurrentUser();
      setName(user?.full_name?.trim() || FALLBACK_NAME);
    } catch (error) {
      console.error("Không tải được thông tin tài khoản:", error);
      const status = (error as { response?: { status?: number } } | null)?.response?.status;
      // Máy chủ không nhận token nữa thì coi như chưa đăng nhập
      if (status === 401 || status === 403) setName(null);
    }
  }, []);

  return { name, load };
}
