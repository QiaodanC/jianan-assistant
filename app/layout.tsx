import type { Metadata } from "next";
import AccountShell from "./account/account-shell";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://tongxing-social-worker-copilot.qiaodan2024c.chatgpt.site"),
  title: "记案助手｜社工智能协作者公开测试版",
  description: "面向社会工作者、督导和社工学生的公开用户测试版：批量整理访谈、审核个案草稿、AI督导与来源核验。仅使用虚构或充分脱敏资料。",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title: "记案助手｜社工智能协作者公开测试版",
    description: "批量整理访谈、审核个案草稿、AI督导与来源核验。仅使用虚构或充分脱敏资料。",
    images: [{ url: "/og-user-test.png", width: 1536, height: 1024, alt: "记案助手社工智能协作者公开用户测试版" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "记案助手｜社工智能协作者公开测试版",
    description: "批量整理访谈、审核个案草稿、AI督导与来源核验。仅使用虚构或充分脱敏资料。",
    images: ["/og-user-test.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body><AccountShell>{children}</AccountShell></body>
    </html>
  );
}
