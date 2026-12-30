"use client";

import { useEffect } from "react";
import { NotificationExtension } from "../../extension/NotificationExtension";

const KEY = "just_logged_out";

/** Đăng xuất xong thì tải lại về trang đầu nên phải ghi lại để trang đầu báo */
export const markLoggedOut = () => sessionStorage.setItem(KEY, "1");

export default function LogoutNotice() {
  useEffect(() => {
    if (!sessionStorage.getItem(KEY)) return;
    sessionStorage.removeItem(KEY);
    NotificationExtension.Success("Đăng xuất thành công!", 3000);
  }, []);
  return null;
}
