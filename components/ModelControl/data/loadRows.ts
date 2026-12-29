import { createNodeAttribute } from "../../../api/apifilter";
import { createWarehouse } from "../../../api/apiFilterWarehouse";
import type { Row } from "./projectData";

interface Query {
  project_id: string;
  filters: { label: string; values: string[] }[];
  mapping?: { label: string; key: string }[];
}

/** API kho hàng trả danh sách ở nhiều dạng khác nhau */
const listOf = (body: unknown): unknown => {
  if (Array.isArray(body) || !body || typeof body !== "object") return body;
  const { data, result, items } = body as Record<string, unknown>;
  return listOf(data ?? result ?? items);
};

/**
 * Dữ liệu công trình, căn. Tài khoản điều khiển dùng lệnh lọc, đồng thời bật đèn
 * phần đang chọn trên mô hình; tài khoản chỉ sửa (readOnly) dùng API kho hàng như
 * trang quản trị, không gửi lệnh đèn.
 */
export const loadRows = async (query: Query, readOnly: boolean): Promise<Row[]> => {
  const rows = readOnly
    ? listOf(await createWarehouse(query.project_id, { project_id: query.project_id, filters: query.filters }))
    : (await createNodeAttribute(query))?.data;
  if (!Array.isArray(rows)) throw new Error("Dữ liệu không hợp lệ");
  return rows;
};
