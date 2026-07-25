import type { Metadata } from "next";
import CaseArchive from "./case-archive";

export const metadata: Metadata = {
  title: "个案中心｜记案助手",
  description: "按照社区、楼栋、单元和门牌号逐层管理已完成的个案档案。",
};

export default function CasesPage() {
  return <CaseArchive />;
}
