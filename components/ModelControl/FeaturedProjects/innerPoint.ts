const GRID = 30;

/**
 * Điểm giữa của hình theo tọa độ màn hình. Hình cong hoặc khuyết có tâm rơi ra
 * ngoài thì lấy điểm bên trong gần tâm nhất mà không sát mép.
 */
export function innerPoint(shape: Element): { x: number; y: number } {
  const { left, top, width, height } = shape.getBoundingClientRect();
  const center = { x: left + width / 2, y: top + height / 2 };
  const inverse = shape instanceof SVGGeometryElement && shape.getScreenCTM()?.inverse();
  if (!inverse) return center;

  const inside = (x: number, y: number) =>
    shape.isPointInFill(new DOMPoint(x, y).matrixTransform(inverse));
  if (inside(center.x, center.y)) return center;

  const within: { x: number; y: number }[] = [];
  const outside: { x: number; y: number }[] = [];
  for (let i = 0; i <= GRID; i += 1) {
    for (let j = 0; j <= GRID; j += 1) {
      const point = { x: left + (width * i) / GRID, y: top + (height * j) / GRID };
      (inside(point.x, point.y) ? within : outside).push(point);
    }
  }
  const spots = within.map((point) => ({
    ...point,
    /** Khoảng cách tới mép hình */
    room: Math.min(...outside.map(({ x, y }) => Math.hypot(x - point.x, y - point.y))),
    far: Math.hypot(point.x - center.x, point.y - center.y),
  }));
  const widest = Math.max(...spots.map(({ room }) => room));
  const best = spots.filter(({ room }) => room >= widest * 0.6).sort((a, b) => a.far - b.far)[0];
  return best ? { x: best.x, y: best.y } : center;
}
