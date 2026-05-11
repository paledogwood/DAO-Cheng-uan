import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "澄观 | 生辰八字分析",
  description: "以传统历法为灵感的生辰八字文化分析工具",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
