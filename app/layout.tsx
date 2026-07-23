import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "同行｜社工智能协作者",
  description: "将访谈内容整理为可审核、可追溯、可持续跟进的结构化个案记录。",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
