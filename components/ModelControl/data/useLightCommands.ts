import { useCallback, useEffect, useRef, useState } from "react";
import { NotificationExtension } from "../../../extension/NotificationExtension";
import type { BoardItem } from "../NightBoard";
import type { NotifySent } from "../SentNotice";
import { errorMessage } from "./errorMessage";

export interface LightCommand {
  id: number | string;
  label: string;
  description: string;
  /** Lệnh API gửi tới mô hình */
  send: (projectId: string) => Promise<unknown>;
}

interface Options {
  projectId: string | null;
  /** Rời màn hình thì bỏ trạng thái đang chạy */
  enabled: boolean;
  /** Nhấp lại mục đang chạy thì chỉ bỏ chọn, không gửi lệnh */
  toggle?: boolean;
  onSent: NotifySent;
}

/** Danh sách lệnh đèn, mỗi lúc chỉ một lệnh đang chạy (hiệu ứng, chế độ chiếu sáng) */
export function useLightCommands(commands: LightCommand[], { projectId, enabled, toggle, onSent }: Options) {
  const [active, setActive] = useState<LightCommand | null>(null);
  const [pendingId, setPendingId] = useState<LightCommand["id"] | null>(null);
  const requestRef = useRef(0);

  const clear = useCallback(() => {
    requestRef.current += 1;
    setActive(null);
    setPendingId(null);
  }, []);

  useEffect(() => {
    if (!enabled) clear();
  }, [enabled, clear]);

  const run = async (command: LightCommand) => {
    if (!projectId) {
      NotificationExtension.Fails("Chưa kết nối với mô hình nên chưa dùng được chức năng này.");
      return;
    }
    if (toggle && active?.id === command.id) {
      clear();
      return;
    }
    requestRef.current += 1;
    const request = requestRef.current;
    setPendingId(command.id);
    try {
      await command.send(projectId);
      if (request === requestRef.current) {
        setActive(command);
        onSent(command.label);
      }
    } catch (error) {
      if (request === requestRef.current) {
        NotificationExtension.Fails(
          errorMessage(error, `Không gửi được lệnh "${command.label}" tới mô hình.`)
        );
      }
    } finally {
      if (request === requestRef.current) setPendingId(null);
    }
  };

  const items = commands.map(
    (command): BoardItem => ({
      id: command.id,
      label: command.label,
      description: command.description,
      active: active?.id === command.id,
      pending: pendingId === command.id,
      onSelect: () => run(command),
    })
  );

  return { active, items, clear };
}

export type LightCommandState = ReturnType<typeof useLightCommands>;
