import Image from "next/image";
import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import RotateNotice from "../ModelControl/RotateNotice";
import LogoutNotice from "./LogoutNotice";
import styles from "./Landing.module.css";

export default function Landing() {
  return (
    <section className={styles.landing}>
      <div className={styles.backdrop}>
        <Image
          src="/THUMBNAIL.png"
          alt=""
          fill
          priority
          sizes="max(100vw, 150vh)"
          className={styles.photo}
        />
        <div className={styles.overlay} />
      </div>

      <h1 className={styles.brand}>
        <Image
          src="/logo1.png"
          alt="Mô Hình Việt"
          width={500}
          height={500}
          priority
          className={styles.logo}
        />
      </h1>

      <Link href="/model-control" className={styles.startButton}>
        Bắt đầu
        <IconArrowRight size={20} stroke={1.75} aria-hidden />
      </Link>

      <RotateNotice />
      <LogoutNotice />
    </section>
  );
}
