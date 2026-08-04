"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  clearPendingCaseRecord,
  folderPath,
  readPendingCaseRecord,
  readSavedCaseRecords,
  readUserCaseFolders,
  writeSavedCaseRecord,
  writeUserCaseFolders,
} from "@/lib/records/client-case-storage";
import type { RecordDraft, SavedCaseRecord, UserCaseFolder } from "@/lib/records/types";

type ArchiveFile = {
  name: string;
  mark: string;
  format: string;
  updated: string;
  summary: string;
  details: string[];
};

type CaseEntry = {
  name: string;
  client: string;
  caseId: string;
  closedAt: string;
  files: ArchiveFile[];
};

type Room = { name: string; cases: CaseEntry[] };
type Unit = { name: string; rooms: Room[] };
type Building = { name: string; units: Unit[] };
type Community = { name: string; buildings: Building[] };

type LocationPath = {
  community?: number;
  building?: number;
  unit?: number;
  room?: number;
  caseEntry?: number;
};

type ArchiveView = "all" | "recent" | "closed";
type SaveMode = "existing" | "new" | null;
type FolderKind = UserCaseFolder["kind"];
type EditableDraftListKey = "clientStatements" | "socialWorkerObservations" | "needs" | "strengthsResources" | "actionsTaken" | "nextPlan" | "itemsToVerify";

const savedRecordSections: Array<{ key: EditableDraftListKey; title: string }> = [
  { key: "clientStatements", title: "服务对象陈述" },
  { key: "socialWorkerObservations", title: "社工观察" },
  { key: "needs", title: "需求与困难" },
  { key: "strengthsResources", title: "优势与资源" },
  { key: "actionsTaken", title: "已采取行动" },
  { key: "nextPlan", title: "下一步计划" },
  { key: "itemsToVerify", title: "待核实事项" },
];

const folderKindLabels: Record<FolderKind, string> = {
  community: "社区",
  building: "楼栋",
  unit: "单元",
  room: "室号",
  case: "个案名字（化名）",
};

const folderKindMarks: Record<FolderKind, string> = {
  community: "社",
  building: "楼",
  unit: "单",
  room: "室",
  case: "案",
};

function nextFolderKind(parent?: UserCaseFolder): FolderKind | null {
  if (!parent) return "community";
  if (parent.kind === "community") return "building";
  if (parent.kind === "building") return "unit";
  if (parent.kind === "unit") return "room";
  if (parent.kind === "room") return "case";
  return null;
}

function createFiles(client: string, closedAt: string, risk: string): ArchiveFile[] {
  return [
    {
      name: "个案基本资料",
      mark: "资",
      format: "DOCX",
      updated: closedAt,
      summary: `服务对象：${client}（化名）`,
      details: ["基本人口信息已完成核对", "家庭与社会支持网络已记录", "个人信息已按教学原型脱敏"],
    },
    {
      name: "历次访谈记录",
      mark: "访",
      format: "文件夹",
      updated: closedAt,
      summary: "共 5 次访谈记录",
      details: ["首次接触与关系建立", "需求澄清与目标确认", "服务过程跟进", "成效回顾与结案访谈"],
    },
    {
      name: "需求与风险评估",
      mark: "评",
      format: "PDF",
      updated: closedAt,
      summary: `结案风险等级：${risk}`,
      details: ["生理与生活照顾需求", "心理情绪与社会支持", "安全风险与保护因素", "评估结果已由社工复核"],
    },
    {
      name: "服务计划",
      mark: "计",
      format: "DOCX",
      updated: closedAt,
      summary: "4 项服务目标已完成",
      details: ["建立稳定的专业关系", "链接社区支持资源", "提升家庭沟通能力", "形成持续支持方案"],
    },
    {
      name: "结案记录",
      mark: "结",
      format: "PDF",
      updated: closedAt,
      summary: `已于 ${closedAt} 结案`,
      details: ["服务目标完成情况：良好", "服务对象已知悉结案安排", "后续转介与回访计划已记录"],
    },
  ];
}

const communities: Community[] = [
  {
    name: "春和社区",
    buildings: [
      {
        name: "3号楼",
        units: [
          {
            name: "2单元",
            rooms: [
              { name: "301室", cases: [
                { name: "林女士生活支持个案", client: "林女士", caseId: "JA-2026-031", closedAt: "2026-07-18", files: createFiles("林女士", "2026-07-18", "低") },
                { name: "赵先生照顾支持个案", client: "赵先生", caseId: "JA-2026-032", closedAt: "2026-07-20", files: createFiles("赵先生", "2026-07-20", "低") },
              ] },
              { name: "502室", cases: [{ name: "周先生社区融入个案", client: "周先生", caseId: "JA-2026-027", closedAt: "2026-06-30", files: createFiles("周先生", "2026-06-30", "低") }] },
            ],
          },
        ],
      },
      {
        name: "6号楼",
        units: [
          { name: "1单元", rooms: [{ name: "202室", cases: [{ name: "何女士健康支持个案", client: "何女士", caseId: "JA-2026-019", closedAt: "2026-05-26", files: createFiles("何女士", "2026-05-26", "低") }] }] },
        ],
      },
    ],
  },
  {
    name: "云栖社区",
    buildings: [
      { name: "1号楼", units: [{ name: "1单元", rooms: [{ name: "1101室", cases: [{ name: "陈先生家庭关系个案", client: "陈先生", caseId: "JA-2026-024", closedAt: "2026-06-12", files: createFiles("陈先生", "2026-06-12", "中低") }] }] }] },
      { name: "5号楼", units: [{ name: "3单元", rooms: [{ name: "602室", cases: [{ name: "罗女士社区支持个案", client: "罗女士", caseId: "JA-2026-016", closedAt: "2026-04-22", files: createFiles("罗女士", "2026-04-22", "低") }] }] }] },
    ],
  },
  {
    name: "青禾社区",
    buildings: [
      { name: "8号楼", units: [{ name: "2单元", rooms: [{ name: "401室", cases: [{ name: "吴女士长者关怀个案", client: "吴女士", caseId: "JA-2026-012", closedAt: "2026-03-29", files: createFiles("吴女士", "2026-03-29", "低") }] }] }] },
      { name: "10号楼", units: [{ name: "1单元", rooms: [{ name: "102室", cases: [{ name: "许先生生活适应个案", client: "许先生", caseId: "JA-2026-008", closedAt: "2026-02-16", files: createFiles("许先生", "2026-02-16", "低") }] }] }] },
    ],
  },
];

function countCases(community: Community) {
  return community.buildings.reduce((total, building) => total + building.units.reduce((sum, unit) => sum + unit.rooms.reduce((roomTotal, room) => roomTotal + room.cases.length, 0), 0), 0);
}

const sampleCaseCount = communities.reduce((total, community) => total + countCases(community), 0);

export default function CaseArchive() {
  const [path, setPath] = useState<LocationPath>({});
  const [view, setView] = useState<ArchiveView>("all");
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<ArchiveFile | null>(null);
  const [savedPreview, setSavedPreview] = useState<SavedCaseRecord | null>(null);
  const [userFolders, setUserFolders] = useState<UserCaseFolder[]>([]);
  const [savedRecords, setSavedRecords] = useState<SavedCaseRecord[]>([]);
  const [userFolderId, setUserFolderId] = useState<string | null>(null);
  const [createFolderOpen, setCreateFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [folderError, setFolderError] = useState("");
  const [pendingRecord, setPendingRecord] = useState<SavedCaseRecord | null>(null);
  const [saveMode, setSaveMode] = useState<SaveMode>(null);
  const [saveSuccess, setSaveSuccess] = useState("");
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false);
  const [savedEditDraft, setSavedEditDraft] = useState<RecordDraft | null>(null);
  const [isEditingSavedRecord, setIsEditingSavedRecord] = useState(false);
  const [savedRecordNotice, setSavedRecordNotice] = useState("");
  const [savedRecordError, setSavedRecordError] = useState("");
  const [isDownloadingSavedRecord, setIsDownloadingSavedRecord] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setUserFolders(readUserCaseFolders());
      setSavedRecords(readSavedCaseRecords());
    };
    refresh();
    if (new URLSearchParams(window.location.search).get("save") === "1") {
      setPendingRecord(readPendingCaseRecord());
    }
    window.addEventListener("jianan-case-storage", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("jianan-case-storage", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const community = path.community !== undefined ? communities[path.community] : undefined;
  const building = community && path.building !== undefined ? community.buildings[path.building] : undefined;
  const unit = building && path.unit !== undefined ? building.units[path.unit] : undefined;
  const room = unit && path.room !== undefined ? unit.rooms[path.room] : undefined;
  const caseEntry = room && path.caseEntry !== undefined ? room.cases[path.caseEntry] : undefined;

  const level = caseEntry ? "files" : room ? "cases" : unit ? "rooms" : building ? "units" : community ? "buildings" : "communities";
  const activeUserFolder = userFolderId ? userFolders.find((folder) => folder.id === userFolderId) : undefined;
  const userFolderView = Boolean(activeUserFolder);
  const rootView = !userFolderView && level === "communities";
  const hasDescendantCase = (folderId: string, predicate: (folder: UserCaseFolder) => boolean, visited = new Set<string>()): boolean => {
    if (visited.has(folderId)) return false;
    const nextVisited = new Set(visited).add(folderId);
    const children = userFolders.filter((folder) => folder.parentId === folderId);
    return children.some((folder) => folder.kind === "case" ? predicate(folder) : hasDescendantCase(folder.id, predicate, nextVisited));
  };
  const childUserFolders = userFolders
    .filter((folder) => folder.parentId === (activeUserFolder?.id ?? null))
    .filter((folder) => {
      if (view === "closed") {
        return folder.kind === "case" ? Boolean(folder.closedAt) : hasDescendantCase(folder.id, (item) => Boolean(item.closedAt));
      }
      if (folder.kind === "case") return !folder.closedAt;
      const hasAnyCase = hasDescendantCase(folder.id, () => true);
      return !hasAnyCase || hasDescendantCase(folder.id, (item) => !item.closedAt);
    });
  const visibleSavedRecords = savedRecords.filter((record) => record.folderId === (activeUserFolder?.id ?? null));
  const normalizedUserQuery = query.trim().toLocaleLowerCase("zh-CN");
  const displayedUserFolders = normalizedUserQuery
    ? childUserFolders.filter((folder) => folder.name.toLocaleLowerCase("zh-CN").includes(normalizedUserQuery))
    : childUserFolders;
  const displayedSavedRecords = normalizedUserQuery
    ? visibleSavedRecords.filter((record) => record.draft.caseTitle.toLocaleLowerCase("zh-CN").includes(normalizedUserQuery))
    : visibleSavedRecords;
  const nextKind = nextFolderKind(activeUserFolder);
  const displayedSavedPreviewDraft = savedEditDraft ?? savedPreview?.draft ?? null;

  const title = view === "recent"
    ? "最近查看"
    : view === "closed" && !activeUserFolder
      ? "已结案"
      : activeUserFolder?.name ?? caseEntry?.name ?? room?.name ?? unit?.name ?? building?.name ?? community?.name ?? "全部档案";
  const subtitle = view === "recent"
    ? "你最近打开过的档案会显示在这里"
    : view === "closed" && !activeUserFolder
      ? "已完成结案确认的档案会显示在这里"
      : activeUserFolder
        ? "自建文件夹 · 可继续新建子文件夹或查看已保存的AI记录"
      : caseEntry
    ? `${caseEntry.client}（化名） · ${caseEntry.caseId} · 已结案`
    : level === "communities"
      ? "管理自己的文件夹和AI草稿；下方社区为记案助手提供的只读示例"
      : "选择文件夹继续进入下一层";

  const breadcrumbs = [
    { label: "个案中心", action: () => { setView("all"); setPath({}); } },
    ...(community ? [{ label: community.name, action: () => setPath({ community: path.community }) }] : []),
    ...(building ? [{ label: building.name, action: () => setPath({ community: path.community, building: path.building }) }] : []),
    ...(unit ? [{ label: unit.name, action: () => setPath({ community: path.community, building: path.building, unit: path.unit }) }] : []),
    ...(room ? [{ label: room.name, action: () => setPath({ community: path.community, building: path.building, unit: path.unit, room: path.room }) }] : []),
    ...(caseEntry ? [{ label: caseEntry.name, action: () => undefined }] : []),
  ];

  const userBreadcrumbs = useMemo(() => {
    if (!activeUserFolder) return [];
    const byId = new Map(userFolders.map((folder) => [folder.id, folder]));
    const chain: UserCaseFolder[] = [];
    let current: UserCaseFolder | undefined = activeUserFolder;
    const visited = new Set<string>();
    while (current && !visited.has(current.id)) {
      visited.add(current.id);
      chain.unshift(current);
      current = current.parentId ? byId.get(current.parentId) : undefined;
    }
    return chain;
  }, [activeUserFolder, userFolders]);

  const items = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const source = level === "communities"
      ? communities.map((item, index) => ({ item, index }))
      : level === "buildings"
        ? community!.buildings.map((item, index) => ({ item, index }))
        : level === "units"
          ? building!.units.map((item, index) => ({ item, index }))
          : level === "rooms"
            ? unit!.rooms.map((item, index) => ({ item, index }))
            : level === "cases"
              ? room!.cases.map((item, index) => ({ item, index }))
              : caseEntry!.files.map((item, index) => ({ item, index }));

    return normalized ? source.filter(({ item }) => item.name.toLowerCase().includes(normalized)) : source;
  }, [level, community, building, unit, room, caseEntry, query]);

  function openFolder(index: number) {
    setView("all");
    setUserFolderId(null);
    setQuery("");
    setPreview(null);
    if (level === "communities") setPath({ community: index });
    if (level === "buildings") setPath({ ...path, building: index });
    if (level === "units") setPath({ ...path, unit: index });
    if (level === "rooms") setPath({ ...path, room: index });
    if (level === "cases") setPath({ ...path, caseEntry: index });
  }

  function goBack() {
    setPreview(null);
    setSavedPreview(null);
    if (path.caseEntry !== undefined) return setPath({ community: path.community, building: path.building, unit: path.unit, room: path.room });
    if (activeUserFolder) {
      setUserFolderId(activeUserFolder.parentId);
      return;
    }
    if (path.room !== undefined) return setPath({ community: path.community, building: path.building, unit: path.unit });
    if (path.unit !== undefined) return setPath({ community: path.community, building: path.building });
    if (path.building !== undefined) return setPath({ community: path.community });
    if (path.community !== undefined) return setPath({});
  }

  function selectView(nextView: ArchiveView) {
    setView(nextView);
    setPath({});
    setUserFolderId(null);
    setQuery("");
    setPreview(null);
    setSavedPreview(null);
  }

  function openUserFolder(folderId: string) {
    if (view === "recent") setView("all");
    setPath({});
    setUserFolderId(folderId);
    setQuery("");
    setPreview(null);
    setSavedPreview(null);
  }

  function openSavedRecord(record: SavedCaseRecord) {
    setSavedPreview(record);
    setSavedEditDraft(structuredClone(record.draft));
    setIsEditingSavedRecord(false);
    setSavedRecordNotice("");
    setSavedRecordError("");
  }

  function closeSavedRecord() {
    setSavedPreview(null);
    setSavedEditDraft(null);
    setIsEditingSavedRecord(false);
    setSavedRecordNotice("");
    setSavedRecordError("");
  }

  function updateSavedRecordText(key: "caseTitle" | "interviewSummary", value: string) {
    setSavedEditDraft((current) => current ? { ...current, [key]: value } : current);
  }

  function updateSavedRecordList(key: EditableDraftListKey, value: string) {
    setSavedEditDraft((current) => current ? {
      ...current,
      [key]: value.split("\n").map((item) => item.trim()).filter(Boolean),
    } : current);
  }

  function startEditingSavedRecord() {
    if (!savedPreview) return;
    setSavedEditDraft(structuredClone(savedPreview.draft));
    setIsEditingSavedRecord(true);
    setSavedRecordNotice("正在编辑人工可确认内容；风险提示、量表建议、RAG来源和AI督导建议保持只读。");
    setSavedRecordError("");
  }

  function cancelSavedRecordEditing() {
    if (savedPreview) setSavedEditDraft(structuredClone(savedPreview.draft));
    setIsEditingSavedRecord(false);
    setSavedRecordNotice("已取消本次修改。");
    setSavedRecordError("");
  }

  function saveSavedRecordEditing() {
    if (!savedPreview || !savedEditDraft) return;
    const normalizedDraft: RecordDraft = {
      ...savedEditDraft,
      caseTitle: savedEditDraft.caseTitle.trim(),
      interviewSummary: savedEditDraft.interviewSummary.trim(),
      clientStatements: savedEditDraft.clientStatements.map((item) => item.trim()).filter(Boolean),
      socialWorkerObservations: savedEditDraft.socialWorkerObservations.map((item) => item.trim()).filter(Boolean),
      needs: savedEditDraft.needs.map((item) => item.trim()).filter(Boolean),
      strengthsResources: savedEditDraft.strengthsResources.map((item) => item.trim()).filter(Boolean),
      actionsTaken: savedEditDraft.actionsTaken.map((item) => item.trim()).filter(Boolean),
      nextPlan: savedEditDraft.nextPlan.map((item) => item.trim()).filter(Boolean),
      itemsToVerify: savedEditDraft.itemsToVerify.map((item) => item.trim()).filter(Boolean),
    };
    if (!normalizedDraft.caseTitle || !normalizedDraft.interviewSummary) {
      setSavedRecordError("个案标题和访谈摘要不能为空，请补充后再保存。");
      return;
    }
    const nextRecord: SavedCaseRecord = {
      ...savedPreview,
      savedAt: new Date().toISOString(),
      draft: normalizedDraft,
    };
    writeSavedCaseRecord(nextRecord);
    setSavedRecords((current) => [nextRecord, ...current.filter((item) => item.id !== nextRecord.id)]);
    setSavedPreview(nextRecord);
    setSavedEditDraft(structuredClone(normalizedDraft));
    setIsEditingSavedRecord(false);
    setSavedRecordError("");
    setSavedRecordNotice("修改已保存到当前浏览器；仍为“AI草稿·待社工确认”。");
  }

  async function downloadSavedRecord() {
    if (!savedPreview || !displayedSavedPreviewDraft) return;
    setSavedRecordError("");
    setIsDownloadingSavedRecord(true);
    try {
      const response = await fetch("/api/records/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceFile: savedPreview.sourceFile, draft: displayedSavedPreviewDraft }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "暂时无法生成Word文档。");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${displayedSavedPreviewDraft.caseTitle.replace(/[\\/:*?"<>|]/g, "_") || "个案记录"}_AI草稿.docx`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSavedRecordNotice("Word草稿已生成，请继续由社工人工核对。");
    } catch (caught) {
      setSavedRecordError(caught instanceof Error ? caught.message : "暂时无法生成Word文档。");
    } finally {
      setIsDownloadingSavedRecord(false);
    }
  }

  function createFolder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newFolderName.trim();
    setFolderError("");
    if (name.length < 1 || name.length > 30) {
      setFolderError("文件夹名称请使用1—30个字符。");
      return;
    }
    if (userFolders.some((folder) => folder.parentId === (activeUserFolder?.id ?? null) && folder.name === name)) {
      setFolderError("当前目录已经有同名文件夹。");
      return;
    }
    if (!nextKind) {
      setFolderError("个案目录已经是最后一级，不能继续创建子文件夹。");
      return;
    }
    const createdFolder: UserCaseFolder = {
      version: 1 as const,
      id: crypto.randomUUID(),
      name,
      parentId: activeUserFolder?.id ?? null,
      kind: nextKind,
      createdAt: new Date().toISOString(),
    };
    const next = [...userFolders, createdFolder];
    writeUserCaseFolders(next);
    setUserFolders(next);
    setNewFolderName("");
    setCreateFolderOpen(false);
    setUserFolderId(createdFolder.id);
    if (saveMode === "new" && createdFolder.kind === "case" && pendingRecord) {
      completePendingSave(createdFolder.id, pendingRecord, next);
    }
  }

  function completePendingSave(caseFolderId: string, record = pendingRecord, folders = userFolders) {
    if (!record) return;
    const nextRecord: SavedCaseRecord = {
      ...record,
      folderId: caseFolderId,
      savedAt: new Date().toISOString(),
    };
    writeSavedCaseRecord(nextRecord);
    setSavedRecords((current) => [nextRecord, ...current.filter((item) => item.id !== nextRecord.id)]);
    clearPendingCaseRecord();
    setPendingRecord(null);
    setSaveMode(null);
    setSaveSuccess(`已保存到 ${folderPath(caseFolderId, folders)}，状态为“AI草稿·待社工确认”。`);
    window.history.replaceState({}, "", "/cases");
  }

  function closeActiveCase() {
    if (!activeUserFolder || activeUserFolder.kind !== "case") return;
    const closedAt = new Date().toISOString();
    const next = userFolders.map((folder) => folder.id === activeUserFolder.id ? { ...folder, closedAt } : folder);
    writeUserCaseFolders(next);
    setUserFolders(next);
    setCloseConfirmOpen(false);
    setView("closed");
    setSaveSuccess(`“${activeUserFolder.name}”及其中全部档案已移入“已结案”。`);
  }

  function reopenActiveCase() {
    if (!activeUserFolder || activeUserFolder.kind !== "case") return;
    const next = userFolders.map((folder) => {
      if (folder.id !== activeUserFolder.id) return folder;
      const { closedAt: _closedAt, ...openFolder } = folder;
      return openFolder;
    });
    writeUserCaseFolders(next);
    setUserFolders(next);
    setView("all");
    setUserFolderId(null);
    setSaveSuccess(`已取消“${activeUserFolder.name}”的结案状态，整案已返回“全部档案”。`);
  }

  return (
    <main className="archive-page">
      <aside className="archive-sidebar">
        <Link className="archive-brand" href="/">
          <span aria-hidden="true">记</span><strong>记案助手</strong>
        </Link>

        <nav aria-label="个案中心导航">
          <button className={view === "all" ? "active" : ""} type="button" onClick={() => selectView("all")}><span aria-hidden="true">档</span>全部档案<small>{sampleCaseCount + savedRecords.length}</small></button>
          <button className={view === "recent" ? "active" : ""} type="button" onClick={() => selectView("recent")}><span aria-hidden="true">近</span>最近查看</button>
          <button className={view === "closed" ? "active" : ""} type="button" onClick={() => selectView("closed")}><span aria-hidden="true">结</span>已结案</button>
        </nav>

        <div className="archive-safety">
          <strong>隐私保护</strong>
          <p>当前为教学原型，页面中的社区、地址及个案信息均为完全虚构数据。</p>
        </div>

        <Link className="archive-home-link" href="/">← 返回主界面</Link>
      </aside>

      <section className="archive-main">
        <header className="archive-topbar">
          <div className="archive-title-group">
            <Link className="archive-top-home" href="/" aria-label="返回记案助手主界面">← 返回主界面</Link>
            <div>
              <h1>个案中心</h1>
              <p>我的记录与教学示例</p>
            </div>
          </div>
          <label className="archive-search">
            <span aria-hidden="true">⌕</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={view === "recent" ? "暂无可搜索内容" : "搜索当前文件夹"}
              disabled={view === "recent"}
            />
          </label>
        </header>

        <div className="archive-workspace">
          <nav className="archive-breadcrumb" aria-label="当前位置">
            {((view === "all" || view === "closed") ? (userFolderView ? [
              { label: "个案中心", action: () => { setUserFolderId(null); setPath({}); } },
              ...(view === "closed" ? [{ label: "已结案", action: () => { setUserFolderId(null); setPath({}); } }] : []),
              ...userBreadcrumbs.map((folder) => ({ label: folder.name, action: () => openUserFolder(folder.id) })),
            ] : view === "closed" ? [
              { label: "个案中心", action: () => selectView("all") },
              { label: "已结案", action: () => undefined },
            ] : breadcrumbs) : [
              { label: "个案中心", action: () => selectView("all") },
              { label: view === "recent" ? "最近查看" : "已结案", action: () => undefined },
            ]).map((crumb, index, current) => (
              <span key={`${crumb.label}-${index}`}>
                {index > 0 && <i aria-hidden="true">›</i>}
                <button type="button" onClick={crumb.action} aria-current={index === current.length - 1 ? "page" : undefined}>{crumb.label}</button>
              </span>
            ))}
          </nav>

          <div className="archive-heading">
            <div>
              <h2>{title}</h2>
              <p>{subtitle}</p>
            </div>
            {(view === "all" || view === "closed") && (
              <div className="archive-heading-actions">
                {(userFolderView || path.community !== undefined) && <button className="archive-back-button" type="button" onClick={goBack}>← 上一级</button>}
                {view === "all" && (rootView || userFolderView) && nextKind && saveMode !== "existing" && <button className="archive-create-button" type="button" onClick={() => { setFolderError(""); setNewFolderName(""); setCreateFolderOpen(true); }}>＋ 新建{folderKindLabels[nextKind]}</button>}
                {view === "all" && activeUserFolder?.kind === "case" && visibleSavedRecords.length > 0 && <button className="archive-close-case-button" type="button" onClick={() => setCloseConfirmOpen(true)}>标记为已结案</button>}
                {view === "closed" && activeUserFolder?.kind === "case" && <button className="archive-reopen-case-button" type="button" onClick={reopenActiveCase}>取消已结案</button>}
              </div>
            )}
          </div>

          {pendingRecord && (
            <section className="case-save-workflow" aria-labelledby="case-save-title">
              <div className="case-save-workflow-heading">
                <span aria-hidden="true">存</span>
                <div><p>正在保存</p><h3 id="case-save-title">{pendingRecord.draft.caseTitle}</h3><small>AI个案记录＋标准化评估分析＋RAG督导建议</small></div>
              </div>
              <p>请选择一种保存方式。目录层级固定为：社区 → 楼栋 → 单元 → 室号 → 个案名字（化名）。同一室号可以建立多个个案。</p>
              <div className="case-save-mode-buttons">
                <button className={saveMode === "existing" ? "active" : ""} type="button" onClick={() => { setSaveMode("existing"); setUserFolderId(null); setPath({}); }}><span>01</span><strong>保存到原有个案</strong><small>逐层进入已有目录，选择一个个案名字</small></button>
                <button className={saveMode === "new" ? "active" : ""} type="button" onClick={() => { setSaveMode("new"); setUserFolderId(null); setPath({}); }}><span>02</span><strong>新建新的个案</strong><small>按五级目录逐层创建，个案名请使用化名</small></button>
              </div>
              {saveMode === "existing" && <div className="save-mode-instruction"><strong>保存到原有个案：</strong>{activeUserFolder?.kind === "case" ? `已选择“${folderPath(activeUserFolder.id, userFolders)}”` : "请在下方“我的文件夹”中逐层进入，直到选择一个个案名字。"}{activeUserFolder?.kind === "case" && <button type="button" onClick={() => completePendingSave(activeUserFolder.id)}>确认保存到这个个案</button>}</div>}
              {saveMode === "new" && <div className="save-mode-instruction"><strong>新建新的个案：</strong>{nextKind ? `当前位置下一步需要创建“${folderKindLabels[nextKind]}”。` : "已到达个案层级，请返回室号后新建另一个个案。"}<span>示例社区为只读，不能作为保存位置。</span></div>}
            </section>
          )}

          {saveSuccess && <div className="case-save-success" role="status">✓ {saveSuccess}</div>}

          {view === "all" && caseEntry && (
            <div className="case-summary-strip">
              <span><small>个案编号</small><strong>{caseEntry.caseId}</strong></span>
              <span><small>服务对象</small><strong>{caseEntry.client}（化名）</strong></span>
              <span><small>结案日期</small><strong>{caseEntry.closedAt}</strong></span>
              <i>已结案</i>
            </div>
          )}

          {(view === "all" || view === "closed") && (rootView || userFolderView) && (
            <section className="user-case-area" aria-labelledby="user-files-title">
              <div className="archive-section-title">
                <div><span>{view === "closed" ? "结案" : "我的"}</span><h3 id="user-files-title">{userFolderView ? "当前文件夹" : view === "closed" ? "已结案目录" : "我的文件夹与记录"}</h3></div>
                <small>{view === "closed" ? "完整保留原目录层级 · 可取消已结案" : "保存在当前浏览器 · AI记录须由社工确认"}</small>
              </div>
              {displayedUserFolders.length > 0 || displayedSavedRecords.length > 0 ? (
                <div className="archive-grid user-file-grid">
                  {displayedUserFolders.map((folder) => (
                    <button className="folder-card user-folder-card" type="button" key={folder.id} onClick={() => openUserFolder(folder.id)}>
                      <span className="folder-symbol">{folderKindMarks[folder.kind]}</span>
                      <span><strong>{folder.name}</strong><small>{folderKindLabels[folder.kind]}{folder.closedAt ? ` · 已结案 ${new Date(folder.closedAt).toLocaleDateString("zh-CN")}` : ` · 创建于 ${new Date(folder.createdAt).toLocaleDateString("zh-CN")}`}</small></span>
                      <i aria-hidden="true">→</i>
                    </button>
                  ))}
                  {displayedSavedRecords.map((record) => (
                    <button className="archive-file-card saved-record-card" type="button" key={record.id} onClick={() => openSavedRecord(record)}>
                      <span className="file-mark">AI</span>
                      <span><strong>{record.draft.caseTitle}</strong><small>个案记录＋标准化评估分析＋AI督导建议</small><em>待社工确认 · {new Date(record.savedAt).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" })}</em></span>
                      <i aria-hidden="true">···</i>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="user-folder-empty"><span>{view === "closed" ? "结" : nextKind ? folderKindMarks[nextKind] : "案"}</span><p>{view === "closed" ? "当前没有已结案个案。" : saveMode === "existing" ? "当前目录没有可选择的原有个案。" : "当前目录还没有文件夹或个案记录。"}</p>{view === "all" && nextKind && saveMode !== "existing" && <button type="button" onClick={() => setCreateFolderOpen(true)}>新建{folderKindLabels[nextKind]}</button>}</div>
              )}
            </section>
          )}

          {view === "all" && rootView && (
            <section className="example-case-area" aria-labelledby="example-files-title">
              <div className="archive-section-title">
                <div><span>示例</span><h3 id="example-files-title">教学示例社区</h3></div>
                <small>记案助手提供 · 完全虚构 · 只读</small>
              </div>
            </section>
          )}

          {view === "all" && !userFolderView ? <div className={`archive-grid ${level === "files" ? "file-grid" : ""} ${rootView ? "example-community-grid" : ""}`}>
            {items.map(({ item, index }) => {
              if (level === "communities") {
                const folder = item as Community;
                const buildingNames = folder.buildings.map((current) => current.name).join("、");
                return <button className="folder-card example-folder-card" type="button" key={folder.name} onClick={() => openFolder(index)}><b>示例</b><span className="folder-symbol">社</span><span><strong>{folder.name}</strong><small>包含：{buildingNames} · {countCases(folder)} 个示例个案</small></span><i aria-hidden="true">→</i></button>;
              }
              if (level === "buildings") {
                const folder = item as Building;
                const rooms = folder.units.reduce((sum, current) => sum + current.rooms.length, 0);
                const unitNames = folder.units.map((current) => current.name).join("、");
                return <button className="folder-card" type="button" key={folder.name} onClick={() => openFolder(index)}><span className="folder-symbol">楼</span><span><strong>{folder.name}</strong><small>包含：{unitNames} · {rooms} 户档案</small></span><i aria-hidden="true">→</i></button>;
              }
              if (level === "units") {
                const folder = item as Unit;
                const roomNames = folder.rooms.map((current) => current.name).join("、");
                return <button className="folder-card" type="button" key={folder.name} onClick={() => openFolder(index)}><span className="folder-symbol">单</span><span><strong>{folder.name}</strong><small>包含：{roomNames}</small></span><i aria-hidden="true">→</i></button>;
              }
              if (level === "rooms") {
                const folder = item as Room;
                return <button className="folder-card room-card" type="button" key={folder.name} onClick={() => openFolder(index)}><span className="folder-symbol">室</span><span><strong>{folder.name}</strong><small>{folder.cases.length} 个个案（同一室可有多个）</small></span><i aria-hidden="true">→</i></button>;
              }
              if (level === "cases") {
                const folder = item as CaseEntry;
                return <button className="folder-card case-name-card" type="button" key={folder.caseId} onClick={() => openFolder(index)}><span className="folder-symbol">案</span><span><strong>{folder.name}</strong><small>{folder.client}（化名） · {folder.files.length} 份档案</small></span><i aria-hidden="true">→</i></button>;
              }

              const file = item as ArchiveFile;
              return <button className="archive-file-card" type="button" key={file.name} onClick={() => setPreview(file)}><span className="file-mark">{file.mark}</span><span><strong>{file.name}</strong><small>{file.summary}</small><em>{file.format} · 更新于 {file.updated}</em></span><i aria-hidden="true">···</i></button>;
            })}
          </div> : view === "recent" ? (
            <div className="archive-empty-state" role="status">
              <span aria-hidden="true">近</span>
              <h3>最近无查看内容</h3>
              <p>打开一份个案档案后，它会出现在这里。</p>
              <button type="button" onClick={() => selectView("all")}>返回全部档案</button>
            </div>
          ) : null}

          {view === "all" && items.length === 0 && <div className="archive-empty">当前文件夹中没有匹配的档案</div>}
        </div>
      </section>

      {preview && (
        <aside className="file-preview" aria-label="档案预览">
          <button className="preview-close" type="button" onClick={() => setPreview(null)} aria-label="关闭预览">×</button>
          <span className="preview-mark" aria-hidden="true">{preview.mark}</span>
          <p>档案预览</p>
          <h2>{preview.name}</h2>
          <small>{preview.format} · 更新于 {preview.updated}</small>
          <div className="preview-summary">{preview.summary}</div>
          <ul>{preview.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
          <div className="preview-boundary">教学原型展示内容，不包含任何真实个案信息。</div>
          <button className="preview-open" type="button">打开完整档案</button>
        </aside>
      )}

      {savedPreview && displayedSavedPreviewDraft && (
        <aside className="file-preview saved-record-preview" aria-label="已保存的AI个案记录预览">
          <button className="preview-close" type="button" onClick={closeSavedRecord} aria-label="关闭预览">×</button>
          <span className="preview-mark" aria-hidden="true">AI</span>
          <p>AI草稿 · 待社工确认</p>
          {isEditingSavedRecord
            ? <input className="saved-preview-title-input" aria-label="已保存记录标题" value={displayedSavedPreviewDraft.caseTitle} onChange={(event) => updateSavedRecordText("caseTitle", event.target.value)} />
            : <h2>{displayedSavedPreviewDraft.caseTitle}</h2>}
          <small>最后保存于 {folderPath(savedPreview.folderId, userFolders)} · {new Date(savedPreview.savedAt).toLocaleString("zh-CN")}</small>
          <div className="saved-preview-actions">
            {isEditingSavedRecord ? <>
              <button type="button" onClick={saveSavedRecordEditing}>保存修改</button>
              <button type="button" className="secondary" onClick={cancelSavedRecordEditing}>取消编辑</button>
            </> : <button type="button" onClick={startEditingSavedRecord}>编辑记录</button>}
            <button type="button" className="secondary" onClick={() => void downloadSavedRecord()} disabled={isDownloadingSavedRecord || isEditingSavedRecord}>{isDownloadingSavedRecord ? "正在生成…" : "下载Word"}</button>
          </div>
          {savedRecordNotice && <p className="saved-record-notice" role="status">{savedRecordNotice}</p>}
          {savedRecordError && <p className="saved-record-error" role="alert">{savedRecordError}</p>}
          <div className="preview-summary">{isEditingSavedRecord
            ? <textarea aria-label="已保存记录访谈摘要" value={displayedSavedPreviewDraft.interviewSummary} onChange={(event) => updateSavedRecordText("interviewSummary", event.target.value)} />
            : displayedSavedPreviewDraft.interviewSummary}</div>
          <details className="saved-record-structured" open={isEditingSavedRecord ? true : undefined}>
            <summary>查看结构化个案记录（7部分）</summary>
            <div className="saved-record-structured-grid">
              {savedRecordSections.map(({ key, title }) => {
                const values = displayedSavedPreviewDraft[key];
                return <section key={key} className="saved-record-section">
                  <h3>{title}</h3>
                  {isEditingSavedRecord
                    ? <textarea aria-label={`已保存记录${title}`} value={values.join("\n")} onChange={(event) => updateSavedRecordList(key, event.target.value)} placeholder="每行填写一条；没有内容时可留空" />
                    : values.length > 0 ? <ul>{values.map((item, index) => <li key={`${key}-${index}`}>{item}</li>)}</ul> : <p>访谈中未明确提及</p>}
                </section>;
              })}
            </div>
          </details>
          <h3>风险与评估提示</h3>
          <p>{displayedSavedPreviewDraft.riskAssessment.summary}</p>
          <ul>{displayedSavedPreviewDraft.riskAssessment.indicators.map((indicator) => <li key={indicator.id}><strong>{indicator.title}：</strong>{indicator.evidence}</li>)}</ul>
          <h3>建议另行施测</h3>
          <ul>{displayedSavedPreviewDraft.riskAssessment.suggestedAssessments.map((scale) => <li key={scale.scaleId}><strong>{scale.abbreviation}：</strong>{scale.reason}</li>)}</ul>
          {displayedSavedPreviewDraft.supervisionAdvice && <details className="saved-supervision-details">
            <summary>查看AI督导建议（仅供参考）</summary>
            <p className="saved-supervision-answer">{displayedSavedPreviewDraft.supervisionAdvice.answer}</p>
            <strong className="saved-source-heading">本次检索来源</strong>
            <ul>{displayedSavedPreviewDraft.supervisionAdvice.sources.map((source) => <li key={source.id}><strong>[{source.id}]</strong> {source.title}</li>)}</ul>
          </details>}
          <div className="preview-boundary">量表尚未逐题施测；本记录不包含自动分数或诊断，必须由社工核对。</div>
          <button className="preview-open" type="button" onClick={closeSavedRecord}>完成查看</button>
        </aside>
      )}

      {createFolderOpen && (
        <div className="record-save-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateFolderOpen(false); }}>
          <form className="record-save-dialog create-folder-dialog" onSubmit={createFolder} role="dialog" aria-modal="true" aria-labelledby="create-folder-title">
            <button className="record-save-close" type="button" onClick={() => setCreateFolderOpen(false)} aria-label="关闭">×</button>
            <p className="eyebrow">{activeUserFolder ? `当前位置：${folderPath(activeUserFolder.id, userFolders)}` : "个案中心根目录"}</p>
            <h2 id="create-folder-title">新建{nextKind ? folderKindLabels[nextKind] : "文件夹"}</h2>
            <p>目录顺序为社区、楼栋、单元、室号、个案名字。同一室号下可以建立多个化名个案。</p>
            <label><span>{nextKind ? folderKindLabels[nextKind] : "文件夹"}名称</span><input autoFocus value={newFolderName} onChange={(event) => setNewFolderName(event.target.value)} placeholder={nextKind === "community" ? "例如：朝阳社区" : nextKind === "building" ? "例如：3号楼" : nextKind === "unit" ? "例如：2单元" : nextKind === "room" ? "例如：301室" : "请输入个案化名，例如：林女士生活支持个案"} maxLength={30} /></label>
            {folderError && <p className="folder-form-error" role="alert">{folderError}</p>}
            <div><button type="button" onClick={() => setCreateFolderOpen(false)}>取消</button><button type="submit">{nextKind === "case" && saveMode === "new" ? "创建并保存" : "创建并进入"}</button></div>
          </form>
        </div>
      )}

      {closeConfirmOpen && activeUserFolder?.kind === "case" && (
        <div className="record-save-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCloseConfirmOpen(false); }}>
          <section className="record-save-dialog close-case-dialog" role="dialog" aria-modal="true" aria-labelledby="close-case-title">
            <button className="record-save-close" type="button" onClick={() => setCloseConfirmOpen(false)} aria-label="关闭">×</button>
            <p className="eyebrow">结案确认</p>
            <h2 id="close-case-title">将整个个案移入“已结案”？</h2>
            <p>“{folderPath(activeUserFolder.id, userFolders)}”中的全部个案记录与分析报告都会一起移入“已结案”，目录层级不会改变。之后仍可点击“取消已结案”恢复。</p>
            <div><button type="button" onClick={() => setCloseConfirmOpen(false)}>取消</button><button type="button" onClick={closeActiveCase}>确认整案结案</button></div>
          </section>
        </div>
      )}
    </main>
  );
}
