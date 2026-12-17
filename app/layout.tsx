import type { Metadata, Viewport } from "next";
import RegisterSW from "./register-sw";
import "./globals.css";

export const metadata: Metadata = {
  title: "PASS ก.พ. — เตรียมสอบให้มั่นใจทุกวัน",
  description: "ฝึกข้อสอบภาค ก. ก.พ. พร้อมจับเวลา เฉลยเข้าใจง่าย และติดตามพัฒนาการ",
  applicationName: "PASS ก.พ.",
  manifest: "./manifest.webmanifest",
  icons: { icon: "./icon.svg" }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f43f75"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
