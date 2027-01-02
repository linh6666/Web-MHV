"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Turn } from "./turn";
import styles from "./MapTools.module.css";

/** Hướng Bắc trên ảnh mô hình: số độ quay theo chiều kim đồng hồ, 0 là thẳng lên trên */
const NORTH_ANGLE = 0;
/** Di tay dưới mức này (px) thì tính là bấm, không phải kéo */
const TAP_SLOP = 4;
const KEY_STEP = 15;
/** Giữ lâu hơn mức này (ms) là để xem hướng, thả ra thì bản đồ đứng yên */
const HOLD_TIME = 400;
const DIRECTIONS = ["B", "Đ", "N", "T"];

interface CompassProps {
  turn: Turn;
  onTurn: (turn: Turn) => void;
}

/** Kéo để xoay bản đồ; bấm để về hướng Bắc, đang ở hướng Bắc thì xoay 90°; giữ thì hiện đủ bốn hướng */
export default function Compass({ turn, onTurn }: CompassProps) {
  const [held, setHeld] = useState(false);
  const drag = useRef<{
    x: number;
    y: number;
    pointer: number;
    angle: number;
    time: number;
    moved: boolean;
  } | null>(null);
  /** Trình duyệt vẫn báo bấm sau khi kéo hoặc giữ, lần đó phải bỏ qua */
  const skipClick = useRef(false);

  const pointerAngle = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    return (Math.atan2(y, x) * 180) / Math.PI;
  };

  const handleDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || drag.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    skipClick.current = false;
    setHeld(true);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      pointer: pointerAngle(event),
      angle: turn.angle,
      time: event.timeStamp,
      moved: false,
    };
  };

  const handleMove = (event: PointerEvent<HTMLButtonElement>) => {
    const state = drag.current;
    if (!state) return;
    if (!state.moved) {
      if (Math.hypot(event.clientX - state.x, event.clientY - state.y) < TAP_SLOP) return;
      state.moved = true;
    }
    const pointer = pointerAngle(event);
    // Qua mốc ±180° thì vẫn tính theo đường ngắn
    const step = ((pointer - state.pointer + 540) % 360) - 180;
    state.pointer = pointer;
    state.angle += step;
    onTurn({ angle: state.angle, dragging: true });
  };

  const handleEnd = (event: PointerEvent) => {
    const state = drag.current;
    drag.current = null;
    setHeld(false);
    if (!state) return;
    skipClick.current = state.moved || event.timeStamp - state.time > HOLD_TIME;
    if (state.moved) onTurn({ angle: state.angle, dragging: false });
  };

  const handleClick = () => {
    if (skipClick.current) {
      skipClick.current = false;
      return;
    }
    const north = Math.round(turn.angle / 360) * 360;
    const atNorth = Math.abs(turn.angle - north) < 0.5;
    onTurn({ angle: atNorth ? north + 90 : north, dragging: false });
  };

  const handleKey = (event: KeyboardEvent) => {
    skipClick.current = false;
    const step = { ArrowLeft: -KEY_STEP, ArrowRight: KEY_STEP }[event.key];
    if (!step) return;
    event.preventDefault();
    onTurn({ angle: turn.angle + step, dragging: false });
  };

  return (
    <button
      type="button"
      className={styles.compass}
      data-held={held || undefined}
      aria-label="La bàn: kéo để xoay bản đồ, bấm để về hướng Bắc"
      title="Kéo để xoay bản đồ, bấm để về hướng Bắc"
      style={
        {
          "--needle": `${NORTH_ANGLE + turn.angle}deg`,
          "--turn-time": turn.dragging ? "0s" : "0.5s",
        } as CSSProperties
      }
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleEnd}
      onPointerCancel={handleEnd}
      onLostPointerCapture={handleEnd}
      onContextMenu={(event) => event.preventDefault()}
      onClick={handleClick}
      onKeyDown={handleKey}
    >
      <span className={styles.dial}>
        <svg viewBox="-12 -30 24 60" aria-hidden="true">
          <path d="M0-28 7 0H-7Z" fill="#d1432f" />
          <path d="M0 28 7 0H-7Z" fill="#1d3848" />
          <circle r="2.5" fill="#fff" />
        </svg>
        {DIRECTIONS.map((direction) => (
          <b key={direction} aria-hidden="true">
            {direction}
          </b>
        ))}
      </span>
    </button>
  );
}
