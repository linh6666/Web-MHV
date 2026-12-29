"use client";

import { useEffect, useRef, useState } from "react";
import { IconVolume, IconVolumeOff } from "@tabler/icons-react";
import { NotificationExtension } from "../../../extension/NotificationExtension";
import type { Notice } from "../SentNotice";
import { pronounce } from "./pronounce";
import styles from "./Speaker.module.css";

/** Nhớ là đã tắt loa, để sang trang khác rồi quay lại loa không tự bật */
const OFF_KEY = "model_speaker_off";

const isVietnamese = ({ lang }: SpeechSynthesisVoice) => lang.toLowerCase().startsWith("vi");

/** Thiết bị có giọng tiếng Việt không; danh sách rỗng là chưa tải xong nên coi như có */
const canReadVietnamese = (): boolean => {
  const voices = window.speechSynthesis?.getVoices();
  return Boolean(voices) && (voices.length === 0 || voices.some(isVietnamese));
};

const speak = (text: string) => {
  // Không để giọng nước khác đọc tiếng Việt
  if (!canReadVietnamese()) return;
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(pronounce(text));
  utterance.lang = "vi-VN";
  utterance.voice = synth.getVoices().find(isVietnamese) ?? null;
  // Thao tác mới thì bỏ câu đang đọc dở
  synth.cancel();
  synth.speak(utterance);
};

interface SpeakerProps {
  /** Thông báo thao tác vừa làm, loa đọc phần speech */
  notice: Notice | null;
  /** Đang xem phim có tiếng thì không đọc */
  silent: boolean;
}

/** Nút loa tròn ở góc dưới bên trái: bật thì đọc thành tiếng từng thao tác. Mặc định bật */
export default function Speaker({ notice, silent }: SpeakerProps) {
  const [on, setOn] = useState(true);
  /** Chỉ đọc khi có thông báo mới, không đọc lại lúc bật loa hoặc đóng phim */
  const canSpeak = useRef(false);

  useEffect(() => {
    if (sessionStorage.getItem(OFF_KEY)) setOn(false);
    // Chrome chỉ bắt đầu tải danh sách giọng sau lần gọi đầu tiên
    window.speechSynthesis?.getVoices();
    return () => window.speechSynthesis?.cancel();
  }, []);

  useEffect(() => {
    canSpeak.current = on && !silent;
    if (!canSpeak.current) window.speechSynthesis?.cancel();
  }, [on, silent]);

  useEffect(() => {
    if (notice && canSpeak.current) speak(notice.speech);
  }, [notice]);

  const toggle = () => {
    if (on) {
      sessionStorage.setItem(OFF_KEY, "1");
      setOn(false);
      return;
    }
    sessionStorage.removeItem(OFF_KEY);
    setOn(true);
    if (!canReadVietnamese()) {
      NotificationExtension.Fails("Thiết bị chưa có giọng đọc tiếng Việt.");
    }
  };

  const label = on ? "Tắt loa đọc thao tác" : "Bật loa đọc thao tác";

  return (
    <button
      type="button"
      className={styles.speaker}
      data-off={!on || undefined}
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {on ? <IconVolume size={20} /> : <IconVolumeOff size={20} />}
    </button>
  );
}
