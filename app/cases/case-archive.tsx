"use client";

import { useMemo, useState } from "react";

type ArchiveFile = {
  name: string;
  mark: string;
  format: string;
  updated: string;
  summary: string;
  details: string[];
};

type Room = {
  name: string;
  client: string;
  caseId: string;
  closedAt: string;
  files: ArchiveFile[];
};

type Unit = { name: string; rooms: Room[] };
type Building = { name: string; units: Unit[] };
type Community = { name: string; buildings: Building[] };

type LocationPath = {
  community?: number;
  building?: number;
  unit?: number;
  room?: number;
};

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
              { name: "301室", client: "林女士", caseId: "JA-2026-031", closedAt: "2026-07-18", files: createFiles("林女士", "2026-07-18", "低") },
              { name: "502室", client: "周先生", caseId: "JA-2026-027", closedAt: "2026-06-30", files: createFiles("周先生", "2026-06-30", "低") },
            ],
          },
        ],
      },
      {
        name: "6号楼",
        units: [
          { name: "1单元", rooms: [{ name: "202室", client: "何女士", caseId: "JA-2026-019", closedAt: "2026-05-26", files: createFiles("何女士", "2026-05-26", "低") }] },
        ],
      },
    ],
  },
  {
    name: "云栖社区",
    buildings: [
      { name: "1号楼", units: [{ name: "1单元", rooms: [{ name: "1101室", client: "陈先生", caseId: "JA-2026-024", closedAt: "2026-06-12", files: createFiles("陈先生", "2026-06-12", "中低") }] }] },
      { name: "5号楼", units: [{ name: "3单元", rooms: [{ name: "602室", client: "罗女士", caseId: "JA-2026-016", closedAt: "2026-04-22", files: createFiles("罗女士", "2026-04-22", "低") }] }] },
    ],
  },
  {
    name: "青禾社区",
    buildings: [
      { name: "8号楼", units: [{ name: "2单元", rooms: [{ name: "401室", client: "吴女士", caseId: "JA-2026-012", closedAt: "2026-03-29", files: createFiles("吴女士", "2026-03-29", "低") }] }] },
      { name: "10号楼", units: [{ name: "1单元", rooms: [{ name: "102室", client: "许先生", caseId: "JA-2026-008", closedAt: "2026-02-16", files: createFiles("许先生", "2026-02-16", "低") }] }] },
    ],
  },
];

function countRooms(community: Community) {
  return community.buildings.reduce((total, building) => total + building.units.reduce((sum, unit) => sum + unit.rooms.length, 0), 0);
}

export default function CaseArchive() {
  const [path, setPath] = useState<LocationPath>({});
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<ArchiveFile | null>(null);

  const community = path.community !== undefined ? communities[path.community] : undefined;
  const building = community && path.building !== undefined ? community.buildings[path.building] : undefined;
  const unit = building && path.unit !== undefined ? building.units[path.unit] : undefined;
  const room = unit && path.room !== undefined ? unit.rooms[path.room] : undefined;

  const level = room ? "files" : unit ? "rooms" : building ? "units" : community ? "buildings" : "communities";

  const title = room?.name ?? unit?.name ?? building?.name ?? community?.name ?? "全部社区";
  const subtitle = room
    ? `${room.client}（化名） · ${room.caseId} · 已结案`
    : level === "communities"
      ? "按社区地址逐层查看已经完成的个案档案"
      : "选择文件夹继续进入下一层";

  const breadcrumbs = [
    { label: "个案中心", action: () => setPath({}) },
    ...(community ? [{ label: community.name, action: () => setPath({ community: path.community }) }] : []),
    ...(building ? [{ label: building.name, action: () => setPath({ community: path.community, building: path.building }) }] : []),
    ...(unit ? [{ label: unit.name, action: () => setPath({ community: path.community, building: path.building, unit: path.unit }) }] : []),
    ...(room ? [{ label: room.name, action: () => undefined }] : []),
  ];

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
            : room!.files.map((item, index) => ({ item, index }));

    return normalized ? source.filter(({ item }) => item.name.toLowerCase().includes(normalized)) : source;
  }, [level, community, building, unit, room, query]);

  function openFolder(index: number) {
    setQuery("");
    setPreview(null);
    if (level === "communities") setPath({ community: index });
    if (level === "buildings") setPath({ ...path, building: index });
    if (level === "units") setPath({ ...path, unit: index });
    if (level === "rooms") setPath({ ...path, room: index });
  }

  function goBack() {
    setPreview(null);
    if (path.room !== undefined) return setPath({ community: path.community, building: path.building, unit: path.unit });
    if (path.unit !== undefined) return setPath({ community: path.community, building: path.building });
    if (path.building !== undefined) return setPath({ community: path.community });
    if (path.community !== undefined) return setPath({});
  }

  return (
    <main className="archive-page">
      <aside className="archive-sidebar">
        <a className="archive-brand" href="/">
          <span aria-hidden="true">记</span><strong>记案助手</strong>
        </a>

        <nav aria-label="个案中心导航">
          <button className="active" type="button" onClick={() => setPath({})}><span aria-hidden="true">档</span>全部档案<small>7</small></button>
          <button type="button"><span aria-hidden="true">近</span>最近查看</button>
          <button type="button"><span aria-hidden="true">结</span>已结案</button>
        </nav>

        <div className="archive-safety">
          <strong>隐私保护</strong>
          <p>当前为教学原型，页面中的社区、地址及个案信息均为完全虚构数据。</p>
        </div>

        <a className="archive-home-link" href="/">← 返回主界面</a>
      </aside>

      <section className="archive-main">
        <header className="archive-topbar">
          <div className="archive-title-group">
            <a className="archive-top-home" href="/" aria-label="返回记案助手主界面">← 返回主界面</a>
            <div>
              <h1>个案中心</h1>
              <p>已完成个案档案</p>
            </div>
          </div>
          <label className="archive-search">
            <span aria-hidden="true">⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索当前文件夹" />
          </label>
          <span className="archive-user" aria-label="当前用户陈社工">陈</span>
        </header>

        <div className="archive-workspace">
          <nav className="archive-breadcrumb" aria-label="当前位置">
            {breadcrumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`}>
                {index > 0 && <i aria-hidden="true">›</i>}
                <button type="button" onClick={crumb.action} aria-current={index === breadcrumbs.length - 1 ? "page" : undefined}>{crumb.label}</button>
              </span>
            ))}
          </nav>

          <div className="archive-heading">
            <div>
              <h2>{title}</h2>
              <p>{subtitle}</p>
            </div>
            {path.community !== undefined && <button className="archive-back-button" type="button" onClick={goBack}>← 上一级</button>}
          </div>

          {room && (
            <div className="case-summary-strip">
              <span><small>个案编号</small><strong>{room.caseId}</strong></span>
              <span><small>服务对象</small><strong>{room.client}（化名）</strong></span>
              <span><small>结案日期</small><strong>{room.closedAt}</strong></span>
              <i>已结案</i>
            </div>
          )}

          <div className={`archive-grid ${level === "files" ? "file-grid" : ""}`}>
            {items.map(({ item, index }) => {
              if (level === "communities") {
                const folder = item as Community;
                const buildingNames = folder.buildings.map((current) => current.name).join("、");
                return <button className="folder-card" type="button" key={folder.name} onClick={() => openFolder(index)}><span className="folder-symbol">社</span><span><strong>{folder.name}</strong><small>包含：{buildingNames} · {countRooms(folder)} 户已结案</small></span><i aria-hidden="true">→</i></button>;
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
                return <button className="folder-card room-card" type="button" key={folder.name} onClick={() => openFolder(index)}><span className="folder-symbol">室</span><span><strong>{folder.name}</strong><small>{folder.client}（化名） · {folder.files.length} 份档案</small></span><i aria-hidden="true">→</i></button>;
              }

              const file = item as ArchiveFile;
              return <button className="archive-file-card" type="button" key={file.name} onClick={() => setPreview(file)}><span className="file-mark">{file.mark}</span><span><strong>{file.name}</strong><small>{file.summary}</small><em>{file.format} · 更新于 {file.updated}</em></span><i aria-hidden="true">···</i></button>;
            })}
          </div>

          {items.length === 0 && <div className="archive-empty">当前文件夹中没有匹配的档案</div>}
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
    </main>
  );
}
