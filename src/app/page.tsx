import type { Viewport } from "next";
import Landing from "../../components/Landing";

/** Cho ảnh phủ cả phần hai bên tai thỏ và vạch vuốt của iPhone */
export const viewport: Viewport = { viewportFit: "cover" };

export default function Home() {
  return <Landing />;
}
