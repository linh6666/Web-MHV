/** Ảnh phối cảnh tổng thể (tỉ lệ 1720x1032). Đổi ảnh khác góc chụp thì phải đặt lại tọa độ bên dưới. */
export const PERSPECTIVE_IMAGE = "/HOME - WEB 2.png";

// Tọa độ tính theo % trên ảnh phối cảnh.
// `layer2` phải trùng với tên công trình trong dữ liệu của backend.
export interface Hotspot {
  layer2: string;
  label: string;
  x: number;
  y: number;
  side: "top" | "bottom" | "right" | "left";
  /** Phía đặt nhãn khi khung ảnh thấp, để không nằm dưới hàng nút phía trên */
  lowSide?: "left";
}

export const HOTSPOTS: Hotspot[] = [
  { layer2: "SUNSHINE CITY", label: "Sunshine City", x: 15.6, y: 42.5, side: "bottom" },
  { layer2: "SUNSHINE EMPIRE", label: "Sunshine Empire", x: 39.5, y: 73, side: "right" },
  {
    layer2: "NOBLE PALACE TAY HO - PHÂN KHU THE GOLF MANSION",
    label: "The Golf Mansion",
    x: 34,
    y: 41,
    side: "bottom",
  },
  {
    layer2: "NOBLE PALACE TAY HO - PHÂN KHU THE BOUTIQUE MANSION",
    label: "The Boutique Mansion",
    x: 37.5,
    y: 29.7,
    side: "left",
  },
  {
    layer2: "NOBLE CRYSTAL TAY HO WORLDHOTELS RESIDENCES",
    label: "Noble Crystal Tây Hồ",
    x: 45.3,
    y: 22.4,
    side: "left",
  },
  { layer2: "SUNSHINE GOLDEN RIVER", label: "Sunshine Golden River", x: 51.4, y: 15, side: "left" },
  { layer2: "SUNSHINE RIVERSIDE", label: "Sunshine Riverside", x: 59.4, y: 10.5, side: "right", lowSide: "left" },
  { layer2: "GOLF APARTMENT", label: "Golf Apartment", x: 61.2, y: 30, side: "bottom" },
  { layer2: "NOBLE WEST LAKE HA NOI", label: "Noble West Lake Hà Nội", x: 74.6, y: 18, side: "bottom" },
];
