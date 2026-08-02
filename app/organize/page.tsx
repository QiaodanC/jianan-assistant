import type { Metadata } from "next";
import OrganizeWorkspace from "./organize-workspace";

export const metadata: Metadata = {
  title: "智能整理访谈数据｜记案助手",
  description: "选择或授权本地访谈文档，由AI生成可复核的结构化个案记录草稿。",
};

export default function OrganizePage() {
  return <OrganizeWorkspace />;
}
