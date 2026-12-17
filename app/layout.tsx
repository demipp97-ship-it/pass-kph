import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PASS ก.พ. | เตรียมสอบอย่างมั่นใจ",
  description: "แพลตฟอร์มฝึกทำข้อสอบเพื่อเตรียมสอบภาค ก. ก.พ.",
  applicationName: "PASS ก.พ."
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fff1f5"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
