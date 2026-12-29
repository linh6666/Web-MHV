"use client";

import { useState } from "react";
import { Button, Modal, PasswordInput, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { loginUser } from "../../../api/apiLogin";
import { connectSocket } from "../../../services/socket";
import ForgotPasswordModal from "../../Login/ForgotPasswordModal";
import styles from "./LoginModal.module.css";

interface LoginModalProps {
  opened: boolean;
  onClose: () => void;
  /** Chạy sau khi đăng nhập xong, token đã được lưu */
  onSuccess: (token: string) => Promise<void>;
}

export default function LoginModal({ opened, onClose, onSuccess }: LoginModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Đang mở modal khôi phục mật khẩu thay cho modal này; đóng thì quay lại */
  const [forgot, setForgot] = useState(false);

  const form = useForm({
    initialValues: { username: "", password: "" },
    validate: {
      username: (value) =>
        /^\S+@\S+\.\S+$/.test(value) ? null : "Email không hợp lệ",
      password: (value) =>
        value.length >= 5 && value.length <= 100
          ? null
          : "Mật khẩu phải chứa từ 5 đến 100 kí tự",
    },
  });

  const handleClose = () => {
    if (loading) return;
    form.reset();
    setError(null);
    onClose();
  };

  const handleSubmit = async (values: { username: string; password: string }) => {
    setLoading(true);
    setError(null);
    try {
      // loginUser tự lưu access_token vào localStorage
      const { access_token: token } = await loginUser(values.username, values.password);
      if (!token) throw new Error("Không nhận được token hợp lệ");
      connectSocket(token);
      await onSuccess(token);
      form.reset();
    } catch (err) {
      // fetch ném TypeError khi không kết nối được tới máy chủ
      setError(
        err instanceof Error && !(err instanceof TypeError)
          ? err.message
          : "Không kết nối được tới máy chủ. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal
        opened={opened && !forgot}
        onClose={handleClose}
        title="Đăng nhập"
        centered
        size={514}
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
        <p className={styles.note}>
          Bạn cần đăng nhập để sử dụng các chức năng điều khiển mô hình.
        </p>
        <form className={styles.form} onSubmit={form.onSubmit(handleSubmit)} noValidate>
          <TextInput
            label="Email"
            type="email"
            placeholder="admin@email.com"
            autoComplete="username"
            data-autofocus
            radius={2}
            classNames={{ label: styles.label, input: styles.input }}
            {...form.getInputProps("username")}
          />
          <PasswordInput
            label="Mật khẩu"
            placeholder="••••••••"
            autoComplete="current-password"
            radius={2}
            classNames={{ label: styles.label, input: styles.input }}
            {...form.getInputProps("password")}
          />
          <button
            type="button"
            className={`${styles.link} ${styles.forgot}`}
            disabled={loading}
            onClick={() => setForgot(true)}
          >
            Quên mật khẩu?
          </button>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <Button variant="default" radius={2} disabled={loading} onClick={handleClose}>
              Huỷ
            </Button>
            <Button type="submit" color="#294b61" radius={2} loading={loading}>
              Đăng nhập
            </Button>
          </div>
        </form>
      </Modal>
      <ForgotPasswordModal opened={opened && forgot} onClose={() => setForgot(false)} />
    </>
  );
}
