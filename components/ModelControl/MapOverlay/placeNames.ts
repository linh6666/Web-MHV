import { MAP_SPOTS } from "../data/hotspots";
import { normalize } from "../data/projectData";

export interface MapLabel {
  lines: string[];
  /** Mã đèn dạng "12.10"; còn lại là tên công trình */
  code: boolean;
  /** Tâm chữ, tính theo % của bản vẽ */
  x: number;
  y: number;
  /** Cỡ chữ, tính theo % bề ngang bản vẽ */
  size: number;
}

interface Point {
  x: number;
  y: number;
}

interface Box extends Point {
  w: number;
  h: number;
}

/** Đổi thành true để hiện lại mã số (1.7, 12.6...) trên từng hình */
const SHOW_CODES = false;

// Mọi kích thước bên dưới tính theo khung quy ước rộng 1000
const WIDTH = 1000;
const CODE_MAX = 5.6;
const CODE_MIN = 1.7;
const NAME_SIZES = [5.2, 4.6, 4, 3.5, 3, 2.6, 2.2];
const LINE = 1.2;
const GRID = 30;

const overlaps = (a: Box, b: Box) =>
  Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;

/** Các cách ngắt tên thành 1 đến 4 dòng dài gần bằng nhau */
const wrappings = (name: string): string[][] => {
  const words = name.split(/\s+/);
  const results = new Map<string, string[]>();
  for (let count = 1; count <= Math.min(4, words.length); count++) {
    const target = name.length / count;
    const lines: string[] = [];
    words.forEach((word) => {
      const last = lines[lines.length - 1];
      if (last !== undefined && last.length + word.length / 2 < target) {
        lines[lines.length - 1] = `${last} ${word}`;
      } else lines.push(word);
    });
    results.set(lines.join("\n"), lines);
  }
  return Array.from(results.values());
};

/** Đặt tên của từng hình ngay trên hình đó */
export const placeNames = (svg: SVGSVGElement): MapLabel[] => {
  const frame = svg.getBoundingClientRect();
  if (!frame.width || !frame.height) return [];
  const scale = WIDTH / frame.width;
  const height = frame.height * scale;
  const pen = document.createElement("canvas").getContext("2d");
  const family = getComputedStyle(svg).fontFamily;
  if (pen) pen.font = `800 100px ${family}`;
  /** Bề ngang chữ khi cỡ chữ là 1 */
  const measure = (value: string) => (pen ? pen.measureText(value).width / 100 : value.length * 0.6);

  const point = svg.createSVGPoint();
  const placed: Box[] = [];
  const labels: MapLabel[] = [];
  const add = (lines: string[], code: boolean, at: Point, size: number) => {
    const w = Math.max(...lines.map(measure)) * size;
    placed.push({ ...at, w, h: lines.length * size * LINE });
    labels.push({
      lines,
      code,
      x: (at.x / WIDTH) * 100,
      y: (at.y / height) * 100,
      size: (size / WIDTH) * 100,
    });
  };

  const shapes = Array.from(svg.querySelectorAll<SVGGeometryElement>("path, rect")).map((shape) => {
    // Phần mềm vẽ bỏ data-name khi trùng với id (PARKLANE, TM01...)
    const name = (shape.getAttribute("data-name") ?? shape.id).replace(/\.\s+/g, ".").trim();
    const rect = shape.getBoundingClientRect();
    const box = {
      x: (rect.left - frame.left) * scale,
      y: (rect.top - frame.top) * scale,
      w: rect.width * scale,
      h: rect.height * scale,
    };
    const inverse = shape.getScreenCTM()?.inverse();
    const inside = (x: number, y: number) => {
      point.x = x / scale + frame.left;
      point.y = y / scale + frame.top;
      return shape.isPointInFill(point.matrixTransform(inverse));
    };
    const center = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    /** Các điểm nằm trong hình, gần tâm đứng trước */
    const spots = () => {
      const result: Point[] = [];
      for (let i = 0; i <= GRID; i++) {
        for (let j = 0; j <= GRID; j++) {
          const x = box.x + (box.w * i) / GRID;
          const y = box.y + (box.h * j) / GRID;
          if (inside(x, y)) result.push({ x, y });
        }
      }
      const far = (p: Point) => Math.hypot(p.x - center.x, p.y - center.y);
      return result.sort((a, b) => far(a) - far(b));
    };
    return { name, code: /^(MN|TM|D\.TX|[\d.]+$)/.test(name), inside, center, spots, area: box.w * box.h };
  });

  // Mã số trước: đặt giữa hình, chữ to nhất mà vẫn nằm gọn trong hình.
  // Hình nhỏ đặt trước, hình lớn (đường, khu đất) tránh các mã đã có
  shapes
    .filter(({ code }) => SHOW_CODES && code)
    .sort((a, b) => a.area - b.area)
    .forEach(({ name, inside, center, spots }) => {
      const half = measure(name) / 2;
      const free = (p: Point) =>
        !placed.some((other) => overlaps({ ...p, w: half * 2 * CODE_MIN, h: CODE_MIN }, other));
      const points = inside(center.x, center.y) && free(center) ? [center] : spots();
      const at = points.find(free) ?? points[0] ?? center;
      let size = CODE_MAX;
      const fits = () =>
        [-1, 0, 1].every((i) =>
          [-1, 1].every((j) => inside(at.x + i * half * size, at.y + j * 0.36 * size))
        );
      while (size > CODE_MIN && !fits()) size -= 0.1;
      add([name], true, at, Math.max(size, CODE_MIN));
    });

  // Khu đã có nhãn bấm được thì thôi tên nhỏ; khu gồm nhiều mảnh chỉ bỏ ở mảnh gần nhãn nhất
  const labelled = new Set(
    MAP_SPOTS.map((spot) => {
      const far = ({ center }: { center: Point }) =>
        Math.hypot(center.x - spot.x * 10, center.y - (spot.y * height) / 100);
      return shapes
        .filter(({ name }) => normalize(name) === normalize(spot.shape ?? spot.layer2))
        .sort((a, b) => far(a) - far(b))[0];
    })
  );

  // Tên công trình sau: tìm chỗ trống trong hình để không đè lên mã số
  shapes
    .filter((shape) => !shape.code && !labelled.has(shape))
    .forEach(({ name, center, spots }) => {
      const points = spots();
      const options = wrappings(name);
      for (const size of NAME_SIZES) {
        for (const lines of options) {
          const w = Math.max(...lines.map(measure)) * size + 1;
          const h = lines.length * size * LINE + 0.5;
          const at = points.find((p) => !placed.some((other) => overlaps({ ...p, w, h }, other)));
          if (at) return add(lines, false, at, size);
        }
      }
      // Hình kín chữ: vẫn hiện tên ở giữa
      add(options[options.length - 1], false, points[0] ?? center, NAME_SIZES[NAME_SIZES.length - 1]);
    });

  return labels;
};
