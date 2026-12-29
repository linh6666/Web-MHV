import { IconFileText } from "@tabler/icons-react";
import styles from "./Guide.module.css";

/** Cùng tài liệu với trang /Huong-dan-su-dung */
const DOCUMENT_URL = "https://drive.google.com/file/d/14SWx-24SM1xbbbGYVP8SD1jnA_AvLnx6/preview";

const STEPS = [
  {
    title: "Chọn mục",
    text: "Chạm vào danh mục bên phải: Dự án, Tiện ích… Mục được chọn sáng trên sa bàn và được tô màu trên mặt bằng.",
  },
  {
    title: "Xem chi tiết",
    text: "Chạm vào từng công trình, tiện ích để xem ảnh, thông tin và vị trí. Nút Quay lại đưa về màn hình trước.",
  },
  {
    title: "Hiệu ứng & chế độ",
    text: "5 hiệu ứng trong mục Hiệu ứng ánh sáng; 3 chế độ Sáng · Chiều · Tối trong mục Chế độ chiếu sáng.",
  },
  {
    title: "ON / OFF / Thoát",
    text: "ON/OFF bật tắt toàn bộ đèn mô hình. Thoát đưa về trang chủ.",
  },
];

interface GuideProps {
  /** Đang mở tài liệu PDF */
  reading: boolean;
  onRead: () => void;
}

export default function Guide({ reading, onRead }: GuideProps) {
  if (reading) {
    return (
      <iframe
        className={styles.document}
        src={DOCUMENT_URL}
        title="Tài liệu hướng dẫn sử dụng mô hình Ciputra"
        allowFullScreen
      />
    );
  }

  return (
    <div className={styles.view}>
      <p className={styles.eyebrow}>Hướng dẫn sử dụng</p>
      <h2 className={styles.heading}>Vận hành sa bàn</h2>

      <div className={styles.file}>
        <IconFileText size={40} stroke={1.4} aria-hidden="true" />
        <div>
          <h3>Hướng dẫn sử dụng mô hình Ciputra</h3>
          <p>Tài liệu PDF</p>
        </div>
        <button type="button" onClick={onRead}>
          Mở tài liệu
        </button>
      </div>

      <h3 className={styles.eyebrow}>Hướng dẫn nhanh</h3>
      <ol className={styles.steps}>
        {STEPS.map(({ title, text }, index) => (
          <li key={title}>
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <h4>{title}</h4>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
