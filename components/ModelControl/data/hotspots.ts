/** Ảnh phối cảnh tổng thể (tỉ lệ 1720x1032). Đổi ảnh khác góc chụp thì phải đặt lại tọa độ bên dưới. */
// Thay file ảnh mà giữ nguyên tên thì tăng số v, nếu không trang vẫn hiện ảnh cũ trong cache
export const PERSPECTIVE_IMAGE = "/HOME - WEB 2.png?v=2";

// Tọa độ tính theo % trên ảnh phối cảnh.
// `layer2` phải trùng với tên công trình trong dữ liệu của backend.
export interface Hotspot {
  layer2: string;
  label: string;
  x: number;
  y: number;
  side: "top" | "bottom" | "right" | "left";
  /** Tên trong Data.ts nếu khác với `layer2` */
  shape?: string;
}

export const HOTSPOTS: Hotspot[] = [
  { layer2: "SUNSHINE CITY", label: "Sunshine City", x: 17.9, y: 40.6, side: "top" },
  { layer2: "SUNSHINE EMPIRE", label: "Sunshine Empire", x: 17.4, y: 65.3, side: "top" },
  {
    layer2: "NOBLE PALACE TAY HO - PHÂN KHU THE GOLF MANSION",
    label: "The Golf Mansion",
    x: 30.7,
    y: 42.2,
    side: "top",
  },
  {
    layer2: "NOBLE PALACE TAY HO - PHÂN KHU THE BOUTIQUE MANSION",
    label: "The Boutique Mansion",
    x: 40.7,
    y: 34.1,
    side: "top",
  },
  {
    layer2: "NOBLE CRYSTAL TAY HO WORLDHOTELS RESIDENCES",
    label: "Noble Crystal Tây Hồ",
    x: 52.7,
    y: 30.2,
    side: "top",
  },
  { layer2: "SUNSHINE GOLDEN RIVER", label: "Sunshine Golden River", x: 64.3, y: 29.2, side: "top" },
  { layer2: "SUNSHINE RIVERSIDE", label: "Sunshine Riverside", x: 79.9, y: 26.5, side: "bottom" },
  { layer2: "GOLF APARTMENT", label: "Golf Apartment", x: 57.0, y: 51.9, side: "top" },
  { layer2: "NOBLE WEST LAKE HA NOI", label: "Noble West Lake Hà Nội", x: 78.6, y: 54.2, side: "top" },
];

/** Các khu còn lại: có nhãn và bấm được ở trang giới thiệu */
export const AREAS: Hotspot[] = [
  { layer2: "ĐÔNG ĐÔ GREEN", label: "Đông Đô Green", x: 12.2, y: 43.4, side: "top" },
  { layer2: "VIETINBANK TOWER", label: "Vietinbank Tower", x: 15.0, y: 53.0, side: "top" },
  { layer2: "THE LINK CIPUTRA", label: "The Link Ciputra", x: 21.8, y: 53.2, side: "top" },
  { layer2: "CIPUTRA TOWER", label: "Ciputra Tower", x: 27.9, y: 64.9, side: "top" },
  { layer2: "PARKLANE", label: "Parklane", x: 27.0, y: 70.6, side: "top" },
  { layer2: "CENTER PARK", label: "Center Park", x: 40.1, y: 51.9, side: "top" },
  { layer2: "CENTER PARK 2", label: "Center Park 2", x: 45.1, y: 60.0, side: "top" },
  { layer2: "GREEN CENTER VILLAS", label: "Green Center Villas", x: 59.7, y: 61.2, side: "top" },
  { layer2: "GRAND GARDEN VILLE TAY HO", label: "Grand Garden Ville Tây Hồ 1", x: 50.5, y: 39.3, side: "top", shape: "GRAND GARDEN VILLE TAY HO 1" },
  { layer2: "GRAND GARDEN VILLE TAY HO 2", label: "Grand Garden Ville Tây Hồ 2", x: 59.5, y: 71.0, side: "top" },
  { layer2: "NOBLE PALACE TAY HO - PHÂN KHU THE RIVER MANSION", label: "The River Mansion", x: 53.0, y: 33.3, side: "left" },
  { layer2: "LẠC HỒNG WESTLAKE", label: "Lạc Hồng Westlake", x: 74.8, y: 25.8, side: "top" },
  { layer2: "GIA BY KITA", label: "Gia by Kita", x: 68.5, y: 37.8, side: "top" },
  { layer2: "UDIC WESTLAKE", label: "UDIC Westlake", x: 84.3, y: 41.9, side: "bottom" },
  { layer2: "BIỆT THỰ KHU A", label: "Biệt thự khu A", x: 39.2, y: 79.2, side: "top" },
  { layer2: "BIỆT THỰ KHU B", label: "Biệt thự khu B", x: 43.6, y: 67.9, side: "top" },
  { layer2: "BIỆT THỰ KHU C", label: "Biệt thự khu C", x: 75.5, y: 72.0, side: "top" },
  { layer2: "BIỆT THỰ KHU D", label: "Biệt thự khu D", x: 79.4, y: 43.5, side: "top" },
  { layer2: "NHÀ Ở HỖN HỢP", label: "Nhà ở hỗn hợp", x: 68.0, y: 84.4, side: "top" },
  // Mảnh thứ hai của các khu nằm ở hai chỗ
  { layer2: "SUNSHINE GOLDEN RIVER", label: "Sunshine Golden River", x: 69.4, y: 27.5, side: "bottom" },
  { layer2: "BIỆT THỰ KHU A", label: "Biệt thự khu A", x: 21.6, y: 76.4, side: "top" },
  { layer2: "NHÀ Ở HỖN HỢP", label: "Nhà ở hỗn hợp", x: 27.9, y: 77.1, side: "top" },
];

export const MAP_SPOTS = [...HOTSPOTS, ...AREAS];

/** Số khu; khu nằm ở hai chỗ chỉ tính một lần */
export const AREA_COUNT = new Set(MAP_SPOTS.map(({ layer2 }) => layer2)).size;
