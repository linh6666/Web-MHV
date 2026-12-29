import { Suspense } from "react";
import type { Metadata } from "next";
import ModelControl from "../../../components/ModelControl";

export const metadata: Metadata = {
  title: "Điều khiển mô hình",
  description: "Màn hình điều khiển mô hình tương tác",
};

export default function Page() {
  return (
    <Suspense>
      <ModelControl />
    </Suspense>
  );
}
