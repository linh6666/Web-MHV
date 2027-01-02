"use client";

import { useState } from "react";
import { Button, Modal, NumberInput, Select, Textarea, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { updateUnit, type UnitUpdates } from "../../../api/apiUnit";
import { NotificationExtension } from "../../../extension/NotificationExtension";
import { text, unitName, type Row } from "../data/projectData";
import { errorMessage } from "../data/errorMessage";
import modal from "../LoginModal/LoginModal.module.css";

export interface Field {
  /** Tên trường trên máy chủ */
  key: string;
  label: string;
  type?: "text" | "long" | "number";
  /** Danh sách chọn, thay cho ô nhập */
  options?: string[];
  hint?: string;
  required?: boolean;
}

const style = { radius: 2, classNames: { label: modal.label, input: modal.input } };

interface FieldsFormProps {
  projectId: string;
  row: Row;
  fields: Field[];
  saving: boolean;
  onSaving: (saving: boolean) => void;
  onClose: () => void;
  onSaved: (leafId: string, updates: UnitUpdates) => void;
}

function FieldsForm({ projectId, row, fields, saving, onSaving, onClose, onSaved }: FieldsFormProps) {
  const [error, setError] = useState<string | null>(null);
  const initial = Object.fromEntries(fields.map(({ key }) => [key, text(row[key])]));

  const form = useForm<Record<string, string | number>>({
    initialValues: initial,
    validate: (values) =>
      Object.fromEntries(
        fields.map(({ key, type, required }) => {
          const value = String(values[key]).trim();
          // Số đã có thì không cho xoá trắng, máy chủ không có giá trị "trống" cho số
          const needed = required || (type === "number" && initial[key] !== "");
          return [key, needed && !value ? "Không được để trống" : null];
        })
      ),
  });

  // Chỉ gửi những trường có thay đổi
  const handleSubmit = async (values: Record<string, string | number>) => {
    const updates: UnitUpdates = {};
    fields.forEach(({ key, type }) => {
      const value = String(values[key]).trim();
      if (type === "number") {
        if (value && Number(value) !== Number(initial[key] || NaN)) updates[key] = Number(value);
      } else if (value !== initial[key]) updates[key] = value;
    });
    if (Object.keys(updates).length === 0) {
      onClose();
      return;
    }
    const leafId = text(row.leaf_id);
    onSaving(true);
    setError(null);
    try {
      await updateUnit(projectId, leafId, updates);
      NotificationExtension.Success("Đã lưu thông tin căn.");
      onSaved(leafId, updates);
    } catch (err) {
      setError(errorMessage(err, "Không lưu được thông tin. Vui lòng thử lại."));
      onSaving(false);
    }
  };

  return (
    <form className={modal.form} onSubmit={form.onSubmit(handleSubmit)} noValidate>
      {fields.map(({ key, label, type, options, hint }) => {
        const props = { label, description: hint, ...style, ...form.getInputProps(key) };
        if (options) {
          // Giá trị đang lưu khác danh sách thì vẫn phải hiện đúng
          const data =
            initial[key] && !options.includes(initial[key]) ? [initial[key], ...options] : options;
          return <Select key={key} data={data} allowDeselect={false} {...props} />;
        }
        if (type === "number") {
          return (
            <NumberInput
              key={key}
              min={0}
              allowNegative={false}
              decimalSeparator=","
              allowedDecimalSeparators={[",", "."]}
              hideControls
              {...props}
            />
          );
        }
        if (type === "long") {
          return <Textarea key={key} autosize minRows={3} maxRows={8} {...props} />;
        }
        return <TextInput key={key} {...props} />;
      })}
      {error && (
        <p className={modal.error} role="alert">
          {error}
        </p>
      )}
      <div className={modal.actions}>
        <Button variant="default" radius={2} disabled={saving} onClick={onClose}>
          Huỷ
        </Button>
        <Button type="submit" color="#294b61" radius={2} loading={saving}>
          Lưu
        </Button>
      </div>
    </form>
  );
}

interface FieldsModalProps {
  title: string;
  projectId: string;
  /** Các căn sửa được; nhiều hơn một thì có ô chọn căn */
  rows: Row[];
  fields: Field[];
  onClose: () => void;
  onSaved: (leafId: string, updates: UnitUpdates) => void;
}

/** Modal sửa các trường của một căn */
export default function FieldsModal({
  title,
  projectId,
  rows,
  fields,
  onClose,
  onSaved,
}: FieldsModalProps) {
  const [leafId, setLeafId] = useState(text(rows[0].leaf_id));
  const [saving, setSaving] = useState(false);
  const row = rows.find((item) => text(item.leaf_id) === leafId) ?? rows[0];
  // Máy chủ chỉ sửa được trường mà dự án có khai báo
  const available = fields.filter(({ key }) => key in row);

  return (
    <Modal
      opened
      onClose={() => !saving && onClose()}
      title={title}
      centered
      size={514}
      radius={2}
      withCloseButton={false}
      overlayProps={{ color: "#10222e", backgroundOpacity: 0.7 }}
      classNames={{ content: modal.content, header: modal.header, title: modal.title, body: modal.body }}
    >
      {rows.length > 1 && (
        <Select
          label="Căn cần sửa"
          data={rows.map((item) => ({
            value: text(item.leaf_id),
            label: unitName(item) || text(item.leaf_id),
          }))}
          value={leafId}
          onChange={(value) => value && setLeafId(value)}
          allowDeselect={false}
          searchable
          disabled={saving}
          {...style}
        />
      )}
      <FieldsForm
        key={leafId}
        projectId={projectId}
        row={row}
        fields={available}
        saving={saving}
        onSaving={setSaving}
        onClose={onClose}
        onSaved={onSaved}
      />
    </Modal>
  );
}
