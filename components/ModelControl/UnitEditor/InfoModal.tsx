"use client";

import { useState } from "react";
import { Button, Modal, Select, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { updateUnit, type UnitUpdates } from "../../../api/apiUnit";
import { NotificationExtension } from "../../../extension/NotificationExtension";
import { text, type Row } from "../data/projectData";
import modal from "../LoginModal/LoginModal.module.css";
import { errorMessage } from "../data/errorMessage";

const STATUSES = ["ĐANG BÁN", "ĐÃ BÁN", "ĐÃ ĐẶT CỌC"];

const required = (value: string) => (value.trim() ? null : "Không được để trống");

interface InfoModalProps {
  projectId: string;
  leafId: string;
  row: Row;
  name: string;
  onClose: () => void;
  onSaved: (updates: UnitUpdates) => void;
}

export default function InfoModal({ projectId, leafId, row, name, onClose, onSaved }: InfoModalProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initial = {
    layer2: text(row.layer2),
    layer3: text(row.layer3),
    status_unit: text(row.status_unit),
  };
  const form = useForm({
    initialValues: initial,
    validate: { layer2: required, layer3: required },
  });
  // Căn đang có trạng thái khác danh sách thì vẫn phải hiện đúng
  const statuses =
    initial.status_unit && !STATUSES.includes(initial.status_unit)
      ? [initial.status_unit, ...STATUSES]
      : STATUSES;

  const handleClose = () => {
    if (!saving) onClose();
  };

  const handleSubmit = async (values: typeof initial) => {
    const updates: UnitUpdates = {};
    (Object.keys(initial) as (keyof typeof initial)[]).forEach((key) => {
      const value = values[key].trim();
      if (value !== initial[key]) updates[key] = value;
    });
    if (Object.keys(updates).length === 0) {
      onClose();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await updateUnit(projectId, leafId, updates);
      NotificationExtension.Success("Đã lưu thông tin căn.");
      onSaved(updates);
    } catch (err) {
      setError(errorMessage(err, "Không lưu được thông tin. Vui lòng thử lại."));
      setSaving(false);
    }
  };

  const field = { radius: 2, classNames: { label: modal.label, input: modal.input } };

  return (
    <Modal
      opened
      onClose={handleClose}
      title={`Sửa thông tin · ${name}`}
      centered
      size={514}
      radius={2}
      withCloseButton={false}
      overlayProps={{ color: "#10222e", backgroundOpacity: 0.7 }}
      classNames={{ content: modal.content, header: modal.header, title: modal.title, body: modal.body }}
    >
      <form className={modal.form} onSubmit={form.onSubmit(handleSubmit)} noValidate>
        <TextInput label="Phân khu/tòa" {...field} {...form.getInputProps("layer2")} />
        <TextInput label="Loại tòa nhà" {...field} {...form.getInputProps("layer3")} />
        <Select
          label="Trạng thái"
          placeholder="Chọn trạng thái"
          data={statuses}
          allowDeselect={false}
          {...field}
          {...form.getInputProps("status_unit")}
        />
        {error && (
          <p className={modal.error} role="alert">
            {error}
          </p>
        )}
        <div className={modal.actions}>
          <Button variant="default" radius={2} disabled={saving} onClick={handleClose}>
            Huỷ
          </Button>
          <Button type="submit" color="#294b61" radius={2} loading={saving}>
            Lưu
          </Button>
        </div>
      </form>
    </Modal>
  );
}
