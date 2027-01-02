"use client";

import { useState } from "react";
import { Button, Modal, PasswordInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { NotificationExtension } from "../../../extension/NotificationExtension";
import { api } from "../../../libray/axios";
import { errorMessage } from "../data/errorMessage";
import styles from "../LoginModal/LoginModal.module.css";

interface PasswordModalProps {
  opened: boolean;
  onClose: () => void;
}

/** Máy chủ chỉ nhận mật khẩu từ 8 đến 40 kí tự */
const checkLength = (value: string) =>
  value.length >= 8 && value.length <= 40 ? null : "Mật khẩu phải chứa từ 8 đến 40 kí tự";

export default function PasswordModal({ opened, onClose }: PasswordModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm({
    initialValues: { current: "", next: "", confirm: "" },
    validate: {
      current: checkLength,
      next: checkLength,
      confirm: (value, values) =>
        value === values.next ? null : "Mật khẩu nhập lại không khớp",
    },
  });

  const close = () => {
    form.reset();
    setError(null);
    onClose();
  };

  const handleSubmit = async ({ current, next }: { current: string; next: string }) => {
    setLoading(true);
    setError(null);
    try {
      await api.patch("/api/v1/users/me/password", {
        current_password: current,
        new_password: next,
      });
      NotificationExtension.Success("Đổi mật khẩu thành công!", 3000);
      close();
    } catch (err) {
      setError(errorMessage(err, "Không đổi được mật khẩu."));
    } finally {
      setLoading(false);
    }
  };

  const inputProps = {
    radius: 2,
    classNames: { label: styles.label, input: styles.input },
  };

  return (
    <Modal
      opened={opened}
      onClose={() => !loading && close()}
      title="Đổi mật khẩu"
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
      <form className={styles.form} onSubmit={form.onSubmit(handleSubmit)} noValidate>
        <PasswordInput
          label="Mật khẩu hiện tại"
          autoComplete="current-password"
          data-autofocus
          {...inputProps}
          {...form.getInputProps("current")}
        />
        <PasswordInput
          label="Mật khẩu mới"
          autoComplete="new-password"
          {...inputProps}
          {...form.getInputProps("next")}
        />
        <PasswordInput
          label="Nhập lại mật khẩu mới"
          autoComplete="new-password"
          {...inputProps}
          {...form.getInputProps("confirm")}
        />
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <Button variant="default" radius={2} disabled={loading} onClick={close}>
            Huỷ
          </Button>
          <Button type="submit" color="#294b61" radius={2} loading={loading}>
            Đổi mật khẩu
          </Button>
        </div>
      </form>
    </Modal>
  );
}
