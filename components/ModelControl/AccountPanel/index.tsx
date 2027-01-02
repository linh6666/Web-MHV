"use client";

import { IconChevronRight } from "@tabler/icons-react";
import styles from "./AccountPanel.module.css";

interface AccountPanelProps {
  username: string;
  role: string;
  onChangePassword: () => void;
  onLogout: () => void;
}

/** Thông tin tài khoản đang đăng nhập, thay cho danh mục ở menu bên phải */
export default function AccountPanel({
  username,
  role,
  onChangePassword,
  onLogout,
}: AccountPanelProps) {
  return (
    <section className={styles.panel} aria-label="Tài khoản">
      <h2 className={styles.title}>Tài khoản</h2>
      <dl className={styles.fields}>
        <dt>Tên đăng nhập</dt>
        <dd>{username}</dd>
        <dt>Vai trò</dt>
        <dd>{role}</dd>
      </dl>
      <button type="button" className={styles.action} onClick={onChangePassword}>
        Đổi mật khẩu
        <IconChevronRight size={16} />
      </button>
      <button type="button" className={styles.action} onClick={onLogout}>
        Đăng xuất
        <IconChevronRight size={16} />
      </button>
    </section>
  );
}
