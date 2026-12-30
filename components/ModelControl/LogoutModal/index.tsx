"use client";

import { Button, Modal } from "@mantine/core";
import { disconnectSocket } from "../../../services/socket";
import { markLoggedOut } from "../../Landing/LogoutNotice";
import styles from "./LogoutModal.module.css";

interface LogoutModalProps {
  opened: boolean;
  onClose: () => void;
}

export default function LogoutModal({ opened, onClose }: LogoutModalProps) {
  // Cùng các bước đăng xuất với trang tài khoản
  const handleLogout = () => {
    disconnectSocket();
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    markLoggedOut();
    window.location.href = "/";
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Đăng xuất"
      centered
      size={420}
      radius={2}
      withCloseButton={false}
      overlayProps={{ color: "#10222e", backgroundOpacity: 0.7 }}
      classNames={{
        content: styles.content,
        header: styles.header,
        title: styles.title,
        body: styles.body,
      }}
    >
      <p className={styles.question}>Bạn có muốn đăng xuất hay không?</p>
      <div className={styles.actions}>
        <Button variant="default" radius={2} data-autofocus onClick={onClose}>
          Không
        </Button>
        <Button color="#294b61" radius={2} onClick={handleLogout}>
          Đăng xuất
        </Button>
      </div>
    </Modal>
  );
}
