import { readdir } from "node:fs/promises";
import path from "node:path";

// Đọc thư mục lúc build; khi chạy dev thì đọc lại mỗi lần tải trang.
// Không đặt dưới /api vì đường dẫn đó trên tên miền chính là của máy chủ dữ liệu
export const dynamic = "force-static";

const ROOT = path.join(process.cwd(), "public", "cong-trinh");
const IMAGE_FILE = /\.(jpe?g|png|webp|gif)$/i;

/** Đường dẫn mọi ảnh trong public/cong-trinh, ví dụ "mat-bang/Sunshine Empire/1.jpg" */
export async function GET() {
  const files = await readdir(ROOT, { recursive: true }).catch(() => [] as string[]);
  return Response.json(
    files
      .filter((file) => IMAGE_FILE.test(file))
      .map((file) => file.split(path.sep).join("/"))
      .sort((a, b) => a.localeCompare(b, "vi", { numeric: true }))
  );
}
