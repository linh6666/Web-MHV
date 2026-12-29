interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}

const GAP = 3;

const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) *
  Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));

/**
 * Xếp tên công trình quanh số thứ tự sao cho ít đè lên nhau nhất.
 * Mỗi nút trong `frame` có [data-label] là tên và [data-number] là số.
 */
export function placeLabels(frame: HTMLElement) {
  const bounds = frame.getBoundingClientRect();
  const nodes = Array.from(frame.querySelectorAll<HTMLElement>("[data-label]")).flatMap((label) => {
    const button = label.parentElement;
    const number = button?.querySelector<HTMLElement>("[data-number]");
    if (!button || !number || !label.offsetWidth) return [];
    const dot = number.getBoundingClientRect();
    const origin = button.getBoundingClientRect();
    return [{ label, dot, origin, w: label.offsetWidth, h: label.offsetHeight }];
  });

  const candidates = nodes.map(({ dot, w, h }) => {
    const cx = (dot.left + dot.right) / 2;
    const cy = (dot.top + dot.bottom) / 2;
    const above = dot.top - GAP - h;
    const below = dot.bottom + GAP;
    const spots: [number, number][] = [
      [cx - w / 2, above],
      [cx - w / 2, below],
      [dot.right + GAP, cy - h / 2],
      [dot.left - GAP - w, cy - h / 2],
      [cx, above],
      [cx - w, above],
      [cx, below],
      [cx - w, below],
    ];
    return spots.map(([l, t]): Box => ({ l, t, r: l + w, b: t + h }));
  });

  const chosen = candidates.map((boxes) => boxes[0]);
  const cost = (box: Box, index: number) => {
    const inside = overlap(box, { l: bounds.left, t: bounds.top, r: bounds.right, b: bounds.bottom });
    let total = ((box.r - box.l) * (box.b - box.t) - inside) * 4;
    nodes.forEach(({ dot }, other) => {
      if (other === index) return;
      total += overlap(box, chosen[other]);
      total += overlap(box, { l: dot.left, t: dot.top, r: dot.right, b: dot.bottom }) * 2;
    });
    return total;
  };

  // Vài lượt là đủ ổn định; ưu tiên vị trí đứng trước khi bằng điểm
  for (let pass = 0; pass < 5; pass += 1) {
    candidates.forEach((boxes, index) => {
      let best = cost(chosen[index], index);
      boxes.forEach((box) => {
        const value = cost(box, index);
        if (value < best) {
          best = value;
          chosen[index] = box;
        }
      });
    });
  }

  nodes.forEach(({ label, origin }, index) => {
    label.style.left = `${chosen[index].l - origin.left}px`;
    label.style.top = `${chosen[index].t - origin.top}px`;
  });
}
