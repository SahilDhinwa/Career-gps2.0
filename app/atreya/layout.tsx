import { Source_Serif_4 } from "next/font/google";
import type { ReactNode } from "react";
import styles from "./global-hub.module.css";

const editorial = Source_Serif_4({
  subsets: ["latin"],
  display: "swap",
  variable: "--hub-editorial-font",
});

export default function GlobalHubLayout({ children }: { children: ReactNode }) {
  return <div className={`${styles.hub} ${editorial.variable}`} data-global-hub>{children}</div>;
}
