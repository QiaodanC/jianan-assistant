"use client";

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { stageCaseRecordForSaving } from "@/lib/records/client-case-storage";
import type { RecordDraft, SupervisionAdvice } from "@/lib/records/types";

type LocalFile = File & { webkitRelativePath?: string; dropPath?: string };

type VoiceRecognitionEvent = Event & {
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }>;
};

type VoiceRecognitionErrorEvent = Event & { error?: string };

type VoiceRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: VoiceRecognitionEvent) => void) | null;
  onerror: ((event: VoiceRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type VoiceRecognitionConstructor = new () => VoiceRecognition;

type LocalFileHandle = {
  kind: "file";
  name: string;
  getFile: () => Promise<File>;
};

type LocalDirectoryHandle = {
  kind: "directory";
  name: string;
  values: () => AsyncIterable<LocalFileHandle | LocalDirectoryHandle>;
};

type LocalAccessWindow = Window & {
  SpeechRecognition?: VoiceRecognitionConstructor;
  webkitSpeechRecognition?: VoiceRecognitionConstructor;
  showDirectoryPicker?: (options?: { mode?: "read" }) => Promise<LocalDirectoryHandle>;
};

type ProcessingPhase = "reading" | "organizing" | "supervising";

type BatchItemStatus = "pending" | ProcessingPhase | "completed" | "failed";

type AgentStage = "idle" | "intent_ready" | "permission_required" | "selection_required" | "processing" | "completed";

type BatchItem = {
  id: string;
  file: LocalFile;
  status: BatchItemStatus;
  draft?: RecordDraft;
  error?: string;
  supervisionError?: string;
};

type EditableListKey = "clientStatements" | "socialWorkerObservations" | "needs" | "strengthsResources" | "actionsTaken" | "nextPlan" | "itemsToVerify";

type DroppedEntry = {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  file?: (success: (file: File) => void, failure?: (error: DOMException) => void) => void;
  createReader?: () => {
    readEntries: (
      success: (entries: DroppedEntry[]) => void,
      failure?: (error: DOMException) => void,
    ) => void;
  };
};

const supportedFilePattern = /\.(docx|txt|md)$/i;

function getLocalPath(file: LocalFile) {
  return file.webkitRelativePath || file.dropPath || file.name;
}

function getFileId(file: LocalFile) {
  return `${getLocalPath(file)}::${file.size}::${file.lastModified}`;
}

async function readDirectoryEntries(entry: DroppedEntry) {
  const reader = entry.createReader?.();
  if (!reader) return [];
  const entries: DroppedEntry[] = [];

  while (true) {
    const batch = await new Promise<DroppedEntry[]>((resolve, reject) =>
      reader.readEntries(resolve, reject),
    );
    if (batch.length === 0) return entries;
    entries.push(...batch);
  }
}

async function filesFromDroppedEntry(entry: DroppedEntry, parentPath = ""): Promise<LocalFile[]> {
  const entryPath = parentPath ? `${parentPath}/${entry.name}` : entry.name;
  if (entry.isFile && entry.file) {
    const file = await new Promise<File>((resolve, reject) => entry.file?.(resolve, reject));
    return [Object.assign(file, { dropPath: entryPath }) as LocalFile];
  }
  if (!entry.isDirectory) return [];

  const children = await readDirectoryEntries(entry);
  const nested = await Promise.all(children.map((child) => filesFromDroppedEntry(child, entryPath)));
  return nested.flat();
}

async function collectDroppedFiles(dataTransfer: DataTransfer) {
  const entries = Array.from(dataTransfer.items)
    .map((item) => {
      const withEntry = item as DataTransferItem & { webkitGetAsEntry?: () => unknown };
      return (withEntry.webkitGetAsEntry?.() ?? null) as DroppedEntry | null;
    })
    .filter((entry): entry is DroppedEntry => Boolean(entry));

  if (entries.length > 0) {
    const nested = await Promise.all(entries.map((entry) => filesFromDroppedEntry(entry)));
    return nested.flat();
  }

  return Array.from(dataTransfer.files) as LocalFile[];
}

async function collectDirectoryHandleFiles(
  directory: LocalDirectoryHandle,
  parentPath = "",
  limit = 50,
): Promise<LocalFile[]> {
  const collected: LocalFile[] = [];
  const directoryPath = parentPath ? `${parentPath}/${directory.name}` : directory.name;

  for await (const entry of directory.values()) {
    if (collected.length >= limit) break;
    const entryPath = `${directoryPath}/${entry.name}`;
    if (entry.kind === "file") {
      const file = await entry.getFile();
      if (supportedFilePattern.test(file.name)) {
        collected.push(Object.assign(file, { dropPath: entryPath }) as LocalFile);
      }
      continue;
    }

    const nested = await collectDirectoryHandleFiles(entry, directoryPath, limit - collected.length);
    collected.push(...nested);
  }

  return collected.slice(0, limit);
}

function extractSearchTerm(query: string) {
  const quoted = query.match(/[“\"]([^”\"]+)[”\"]/);
  if (quoted?.[1]) return quoted[1].trim();

  return query
    .replace(/^(hi|你好)[，,：:\s]*/i, "")
    .replace(/我想要你|请你|帮我|智能整理|自行整理|自动整理|直接调取|调取|整理|查找|打开/g, " ")
    .replace(/桌面(?:上|里的|中的)?|电脑(?:上|里的|中的)?/g, " ")
    .replace(/文档名(?:称)?是|文件夹名(?:称)?是|文件夹(?:里|中的|里面)?|中的文档|里面的文档|文档/g, " ")
    .replace(/[。！!？?]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeSearchText(value: string) {
  return value
    .toLocaleLowerCase("zh-CN")
    .replace(/[\s_\-—–·.。！!？?，,“”"'（）()【】\[\]\\/]+/g, "");
}

async function inflateRaw(data: Uint8Array) {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("当前浏览器暂不支持读取Word文件，请使用最新版Chrome或Edge。");
  }

  const arrayBuffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
  const stream = new Blob([arrayBuffer]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function findEndOfCentralDirectory(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const lowerBound = Math.max(0, bytes.length - 65_557);
  for (let offset = bytes.length - 22; offset >= lowerBound; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) return offset;
  }
  return -1;
}

async function readZipEntry(bytes: Uint8Array, wantedName: string) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const eocdOffset = findEndOfCentralDirectory(bytes);
  if (eocdOffset < 0) throw new Error("Word文件结构无法识别，请确认文件没有损坏。");

  const entryCount = view.getUint16(eocdOffset + 10, true);
  let offset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder();

  for (let index = 0; index < entryCount; index += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const compressionMethod = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const fileNameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localHeaderOffset = view.getUint32(offset + 42, true);
    const fileName = decoder.decode(bytes.slice(offset + 46, offset + 46 + fileNameLength));

    if (fileName === wantedName) {
      if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
        throw new Error("Word文件内容索引无法识别。");
      }
      const localNameLength = view.getUint16(localHeaderOffset + 26, true);
      const localExtraLength = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + localNameLength + localExtraLength;
      const compressed = bytes.slice(dataStart, dataStart + compressedSize);
      if (compressionMethod === 0) return compressed;
      if (compressionMethod === 8) return inflateRaw(compressed);
      throw new Error("这个Word文件使用了暂不支持的压缩格式。");
    }

    offset += 46 + fileNameLength + extraLength + commentLength;
  }

  throw new Error("Word文件中没有找到正文内容。");
}

function documentXmlToText(xml: string) {
  const parser = new DOMParser();
  const document = parser.parseFromString(xml, "application/xml");
  if (document.querySelector("parsererror")) throw new Error("Word正文无法解析。");

  return Array.from(document.getElementsByTagNameNS("*", "p"))
    .map((paragraph) =>
      Array.from(paragraph.getElementsByTagNameNS("*", "t"))
        .map((node) => node.textContent ?? "")
        .join(""),
    )
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

async function readInterviewFile(file: File) {
  if (/\.docx$/i.test(file.name)) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const documentXml = await readZipEntry(bytes, "word/document.xml");
    return documentXmlToText(new TextDecoder("utf-8").decode(documentXml));
  }
  if (/\.(txt|md)$/i.test(file.name)) return file.text();
  throw new Error("当前教学Demo只支持 .docx、.txt 和 .md 文件。");
}

const draftSections: Array<{ key: EditableListKey; title: string }> = [
  { key: "clientStatements", title: "服务对象陈述" },
  { key: "socialWorkerObservations", title: "社工观察" },
  { key: "needs", title: "需要与问题" },
  { key: "strengthsResources", title: "优势与资源" },
  { key: "actionsTaken", title: "已采取行动" },
  { key: "nextPlan", title: "后续计划" },
  { key: "itemsToVerify", title: "待核实事项" },
];

function buildSupervisionQuestion(draft: RecordDraft) {
  const riskLines = draft.riskAssessment.indicators.map(
    (indicator) => `${indicator.title}：${indicator.evidence}`,
  );
  return `请基于知识库资料，为下面这个完全虚构的教学个案提出3—5个可供社工考虑的后续服务方向。

要求：
1. 不要重复或改写已经约定的“后续计划”，重点指出可进一步考虑的服务方向、澄清问题、伦理与安全边界；
2. 每个方向说明简短理由，并明确哪些内容需要社工、机构督导或其他专业人员复核；
3. 只能依据本次RAG检索资料，不得补写事实、诊断、量表分数、政策条文或机构流程；
4. 输出必须标明“仅供参考”，最终由社会工作者结合完整情境和机构流程判断。

个案摘要：${draft.interviewSummary}
需要与问题：${draft.needs.join("；") || "访谈中未明确"}
优势与资源：${draft.strengthsResources.join("；") || "访谈中未明确"}
已有后续计划：${draft.nextPlan.join("；") || "访谈中未明确"}
风险线索：${riskLines.join("；") || "当前文字未识别到明确线索"}
待核实事项：${draft.itemsToVerify.join("；") || "无"}`.slice(0, 3900);
}

async function createRecordDraft(
  file: LocalFile,
  onPhase: (phase: ProcessingPhase) => void,
) {
  onPhase("reading");
  const interviewText = (await readInterviewFile(file)).trim();
  if (interviewText.length < 30) throw new Error("文档中的可读取文字太少，暂时无法整理。");
  if (interviewText.length > 30_000) {
    throw new Error("文档超过3万字，请先拆分为较短的访谈记录再整理。");
  }

  onPhase("organizing");
  const response = await fetch("/api/records/organize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileName: file.name, interviewText }),
  });
  const payload = (await response.json()) as { draft?: RecordDraft; error?: string };
  if (!response.ok || !payload.draft) {
    throw new Error(payload.error ?? "AI暂时无法整理这份文档。");
  }

  let completedDraft = payload.draft;
  let supervisionError = "";
  onPhase("supervising");
  try {
    const supervisionResponse = await fetch("/api/rag/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: buildSupervisionQuestion(payload.draft) }),
    });
    const supervisionPayload = (await supervisionResponse.json()) as SupervisionAdvice & { error?: string };
    if (!supervisionResponse.ok || !supervisionPayload.answer) {
      throw new Error(supervisionPayload.error ?? "知识库暂时无法生成督导建议。");
    }
    const supervisionAdvice: SupervisionAdvice = {
      answer: supervisionPayload.answer,
      note: supervisionPayload.note,
      sources: supervisionPayload.sources ?? [],
      mode: supervisionPayload.mode,
      provider: supervisionPayload.provider,
      highRisk: Boolean(supervisionPayload.highRisk),
      reflection: supervisionPayload.reflection,
      generatedAt: new Date().toISOString(),
    };
    completedDraft = { ...payload.draft, supervisionAdvice };
  } catch (caught) {
    supervisionError = caught instanceof Error ? caught.message : "知识库暂时无法生成督导建议。";
  }

  return { draft: completedDraft, supervisionError };
}

export default function OrganizeWorkspace() {
  const router = useRouter();
  const directFileRef = useRef<HTMLInputElement>(null);
  const documentSearchInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const draftSectionRef = useRef<HTMLElement>(null);
  const dragDepthRef = useRef(0);
  const editBackupRef = useRef<RecordDraft | null>(null);
  const voiceRecognitionRef = useRef<VoiceRecognition | null>(null);
  const [confirmedFictional, setConfirmedFictional] = useState(false);
  const [query, setQuery] = useState("");
  const [foundFiles, setFoundFiles] = useState<LocalFile[]>([]);
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [draft, setDraft] = useState<RecordDraft | null>(null);
  const [draftFileName, setDraftFileName] = useState("");
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isLoadingSupervision, setIsLoadingSupervision] = useState(false);
  const [supervisionError, setSupervisionError] = useState("");
  const [isEditingDraft, setIsEditingDraft] = useState(false);
  const [activeBatchItemId, setActiveBatchItemId] = useState<string | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const [agentStage, setAgentStage] = useState<AgentStage>("idle");
  const [authorizedScopeName, setAuthorizedScopeName] = useState("");

  useEffect(() => {
    folderInputRef.current?.setAttribute("webkitdirectory", "");
    const browserWindow = window as LocalAccessWindow;
    setVoiceSupported(Boolean(browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition));

    return () => {
      voiceRecognitionRef.current?.abort();
    };
  }, []);

  function ensureFictionalDataConfirmed() {
    if (confirmedFictional) return true;
    setError("请先确认本次只使用完全虚构的教学资料。");
    return false;
  }

  async function organizeFile(file: File) {
    if (!ensureFictionalDataConfirmed()) return;
    setError("");
    setStatus(`正在读取“${file.name}”`);
    setIsProcessing(true);
    setDraft(null);
    setIsEditingDraft(false);
    setActiveBatchItemId(null);
    setSupervisionError("");

    try {
      const result = await createRecordDraft(file as LocalFile, (phase) => {
        setIsLoadingSupervision(phase === "supervising");
        setStatus(
          phase === "reading"
            ? `正在读取“${file.name}”`
            : phase === "organizing"
              ? "已读取文档，正在由AI生成结构化草稿"
              : "个案记录已整理，正在从RAG知识库检索督导资料",
        );
      });
      setDraft(result.draft);
      setDraftFileName(file.name);
      setSupervisionError(result.supervisionError);
      setStatus("整理完成：请由社工逐项核对后再使用");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "文档整理失败，请稍后再试。");
      setStatus("");
    } finally {
      setIsLoadingSupervision(false);
      setIsProcessing(false);
    }
  }

  function prepareBatch(files: LocalFile[], nextStatus: string) {
    setFoundFiles(files);
    setSelectedFileIds(files.slice(0, 10).map(getFileId));
    setBatchItems([]);
    setDraft(null);
    setDraftFileName("");
    setIsEditingDraft(false);
    setActiveBatchItemId(null);
    setSupervisionError("");
    setError("");
    setAgentStage("selection_required");
    setVoiceMessage(`我已列出 ${files.length} 份候选文档。请你确认具体要整理的文件，确认前不会读取正文或调用AI。`);
    setStatus(
      files.length > 10
        ? `${nextStatus}；为保证稳定，本批已默认选择前10份`
        : nextStatus,
    );
  }

  function toggleFileSelection(file: LocalFile) {
    const id = getFileId(file);
    setSelectedFileIds((current) => {
      if (current.includes(id)) return current.filter((currentId) => currentId !== id);
      if (current.length >= 10) {
        setError("每批最多整理10份文档，请先取消一份再选择。");
        return current;
      }
      setError("");
      return [...current, id];
    });
  }

  function updateBatchItem(id: string, update: Partial<BatchItem>) {
    setBatchItems((current) => current.map((item) => item.id === id ? { ...item, ...update } : item));
  }

  async function processBatch(files: LocalFile[], preserveExisting = false) {
    if (!ensureFictionalDataConfirmed() || files.length === 0) return;
    setError("");
    setDraft(null);
    setDraftFileName("");
    setIsEditingDraft(false);
    setActiveBatchItemId(null);
    setSupervisionError("");
    setIsProcessing(true);
    setAgentStage("processing");

    if (!preserveExisting) {
      setBatchItems(files.map((file) => ({ id: getFileId(file), file, status: "pending" })));
    }

    let completedCount = 0;
    let failedCount = 0;
    for (const [index, file] of files.entries()) {
      const id = getFileId(file);
      setStatus(`正在批量整理 ${index + 1}/${files.length}：“${file.name}”`);
      updateBatchItem(id, { status: "reading", error: "", supervisionError: "" });
      try {
        const result = await createRecordDraft(file, (phase) => updateBatchItem(id, { status: phase }));
        updateBatchItem(id, {
          status: "completed",
          draft: result.draft,
          supervisionError: result.supervisionError,
        });
        completedCount += 1;
      } catch (caught) {
        updateBatchItem(id, {
          status: "failed",
          error: caught instanceof Error ? caught.message : "文档整理失败，请稍后重试。",
        });
        failedCount += 1;
      }
    }

    setIsProcessing(false);
    setAgentStage("completed");
    setStatus(
      failedCount > 0
        ? `批量整理完成：${completedCount}份成功，${failedCount}份失败；失败项目可单独重试`
        : `批量整理完成：${completedCount}份草稿等待社工逐份审核`,
    );
  }

  function organizeSelectedFiles() {
    const files = foundFiles.filter((file) => selectedFileIds.includes(getFileId(file)));
    setVoiceMessage(`已确认 ${files.length} 份文档，开始逐份整理；不会读取未勾选的文件。`);
    void processBatch(files);
  }

  function retryBatchItem(item: BatchItem) {
    void processBatch([item.file], true);
  }

  function reviewBatchItem(item: BatchItem) {
    if (!item.draft) return;
    setDraft(item.draft);
    setDraftFileName(item.file.name);
    setIsEditingDraft(false);
    setActiveBatchItemId(item.id);
    setSupervisionError(item.supervisionError ?? "");
    window.setTimeout(() => draftSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }

  function openDirectFilePicker() {
    if (!ensureFictionalDataConfirmed()) return;
    directFileRef.current?.click();
  }

  function startVoiceInput() {
    if (!ensureFictionalDataConfirmed()) return;
    const browserWindow = window as LocalAccessWindow;
    const Recognition = browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setError("当前浏览器不支持网页语音识别，请使用最新版Chrome或Edge，或直接输入文字。");
      return;
    }

    setError("");
    setStatus("");
    const recognition = new Recognition();
    recognition.lang = "zh-CN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1];
      const transcript = result?.[0]?.transcript?.trim() ?? "";
      if (!transcript) return;
      setQuery(transcript);
      setAgentStage("permission_required");
      setVoiceMessage(`我听到：“${transcript}”。下一步请你授权对应的文件夹；我无法也不会绕过系统权限进入桌面。`);
      setStatus("语音需求已识别：请授权文件夹或选择具体文档");
    };
    recognition.onerror = (event) => {
      if (event.error !== "aborted") {
        setError(event.error === "not-allowed"
          ? "麦克风权限未开启。你可以在浏览器设置中允许麦克风，或继续使用文字输入。"
          : "没有识别到清晰语音，请重试或直接输入文字。");
      }
    };
    recognition.onend = () => {
      setIsListening(false);
      voiceRecognitionRef.current = null;
    };
    voiceRecognitionRef.current = recognition;
    setIsListening(true);
    setVoiceMessage("正在听，请说出文件夹名称和需要整理的范围……");
    setAgentStage("intent_ready");
    recognition.start();
  }

  function stopVoiceInput() {
    voiceRecognitionRef.current?.stop();
    setIsListening(false);
  }

  function handleAuthorizedFiles(files: LocalFile[], scopeName: string) {
    const supported = files.filter((file) => supportedFilePattern.test(file.name)).slice(0, 50);
    setAuthorizedScopeName(scopeName);
    if (supported.length === 0) {
      setFoundFiles([]);
      setStatus("");
      setError("授权范围内没有找到可读取的 Word、TXT 或 Markdown 文档。");
      setAgentStage("permission_required");
      return;
    }

    const extractedTerm = extractSearchTerm(query);
    const term = normalizeSearchText(extractedTerm);
    const matched = term
      ? supported.filter((file) => normalizeSearchText(getLocalPath(file)).includes(term))
      : [];
    const visibleFiles = matched.length > 0 ? matched : supported;

    prepareBatch(
      visibleFiles,
      matched.length > 0
        ? `已在“${scopeName}”中找到 ${matched.length} 份匹配文档，请确认要整理哪几份`
        : `未精确匹配“${extractedTerm || query.trim()}”，已列出“${scopeName}”中的 ${supported.length} 份可读取文档，请人工确认`,
    );
  }

  async function openFolderPicker() {
    if (!ensureFictionalDataConfirmed()) return;
    if (!query.trim()) {
      setError("请先输入要查找的文档或文件夹名称。");
      return;
    }
    setError("");
    setAgentStage("permission_required");
    setVoiceMessage("请在系统窗口中选择你刚才提到的文件夹。只有获得授权后，我才能列出其中的文档。");
    setStatus("请在系统窗口中选择允许记案助手查找的文件夹");
    const directoryPicker = (window as LocalAccessWindow).showDirectoryPicker;
    if (directoryPicker) {
      try {
        const directory = await directoryPicker({ mode: "read" });
        setStatus(`已获“${directory.name}”读取授权，正在列出支持的文档`);
        const files = await collectDirectoryHandleFiles(directory);
        handleAuthorizedFiles(files, directory.name);
        return;
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") {
          setStatus("你已取消文件夹授权；未读取任何文件。");
          return;
        }
      }
    }
    folderInputRef.current?.click();
  }

  function openDocumentSearchPicker() {
    if (!ensureFictionalDataConfirmed()) return;
    if (!query.trim()) {
      setError("请先输入要查找的文档或文件夹名称。");
      return;
    }
    setError("");
    setAgentStage("permission_required");
    setStatus("请选择一个或多个允许记案助手读取的教学文档");
    documentSearchInputRef.current?.click();
  }

  function handleDirectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void organizeFile(file);
  }

  function handleFolderSelection(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []) as LocalFile[];
    event.target.value = "";
    const inferredScope = files[0]?.webkitRelativePath?.split("/")[0] || "已选择内容";
    handleAuthorizedFiles(files, inferredScope);
  }

  function handleDragEnter(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    if (!event.dataTransfer.types.includes("Files")) return;
    dragDepthRef.current += 1;
    setIsDraggingFiles(true);
  }

  function handleDragOver(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }

  function handleDragLeave(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setIsDraggingFiles(false);
  }

  async function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDraggingFiles(false);
    if (isProcessing || !ensureFictionalDataConfirmed()) return;

    setError("");
    setStatus("正在读取拖入的文件或文件夹");
    try {
      const dropped = await collectDroppedFiles(event.dataTransfer);
      const supported = dropped.filter((file) => supportedFilePattern.test(file.name)).slice(0, 50);
      if (supported.length === 0) {
        throw new Error("没有找到可读取的 Word、TXT 或 Markdown 文档。");
      }

      if (supported.length === 1) {
        setFoundFiles([]);
        await organizeFile(supported[0]);
        return;
      }

      prepareBatch(supported, `已从拖入内容中找到 ${supported.length} 份文档，可勾选后批量整理`);
    } catch (caught) {
      setStatus("");
      setError(caught instanceof Error ? caught.message : "无法读取拖入的内容，请改用选择文件按钮。");
    }
  }

  async function downloadDraft() {
    if (!draft) return;
    setError("");
    setIsDownloading(true);
    try {
      const response = await fetch("/api/records/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceFile: draftFileName, draft }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "暂时无法生成Word文档。");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${draft.caseTitle.replace(/[\\/:*?"<>|]/g, "_") || "个案记录"}_AI草稿.docx`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "暂时无法生成Word文档。");
    } finally {
      setIsDownloading(false);
    }
  }

  function startEditingDraft() {
    if (!draft) return;
    editBackupRef.current = structuredClone(draft);
    setIsEditingDraft(true);
    setError("");
    setStatus("正在编辑AI草稿；风险提示、来源与AI督导建议保持只读");
  }

  function updateDraftText(key: "caseTitle" | "interviewSummary", value: string) {
    setDraft((current) => current ? { ...current, [key]: value } : current);
  }

  function updateDraftList(key: EditableListKey, value: string) {
    setDraft((current) => current ? {
      ...current,
      [key]: value.split("\n").map((item) => item.trim()).filter(Boolean),
    } : current);
  }

  function saveDraftEdits() {
    if (!draft) return;
    const normalizedDraft: RecordDraft = {
      ...draft,
      caseTitle: draft.caseTitle.trim(),
      interviewSummary: draft.interviewSummary.trim(),
      clientStatements: draft.clientStatements.map((item) => item.trim()).filter(Boolean),
      socialWorkerObservations: draft.socialWorkerObservations.map((item) => item.trim()).filter(Boolean),
      needs: draft.needs.map((item) => item.trim()).filter(Boolean),
      strengthsResources: draft.strengthsResources.map((item) => item.trim()).filter(Boolean),
      actionsTaken: draft.actionsTaken.map((item) => item.trim()).filter(Boolean),
      nextPlan: draft.nextPlan.map((item) => item.trim()).filter(Boolean),
      itemsToVerify: draft.itemsToVerify.map((item) => item.trim()).filter(Boolean),
    };
    if (!normalizedDraft.caseTitle || !normalizedDraft.interviewSummary) {
      setError("个案标题和访谈摘要不能为空，请补充后再保存修改。");
      return;
    }
    setDraft(normalizedDraft);
    if (activeBatchItemId) updateBatchItem(activeBatchItemId, { draft: normalizedDraft });
    editBackupRef.current = null;
    setIsEditingDraft(false);
    setError("");
    setStatus("草稿修改已保存；你可以继续下载Word或保存到个案目录");
  }

  function cancelDraftEdits() {
    if (editBackupRef.current) setDraft(editBackupRef.current);
    editBackupRef.current = null;
    setIsEditingDraft(false);
    setError("");
    setStatus("已取消本次草稿修改");
  }

  function openSaveWorkflow() {
    if (!draft) return;
    stageCaseRecordForSaving({
      version: 1,
      id: crypto.randomUUID(),
      folderId: null,
      sourceFile: draftFileName,
      savedAt: new Date().toISOString(),
      status: "ai_draft_pending_review",
      draft,
    });
    router.push("/cases?save=1");
  }

  return (
    <main className="service-page">
      <div className="ambient ambient-left" aria-hidden="true" />
      <div className="ambient ambient-right" aria-hidden="true" />

      <header className="service-header">
        <Link className="back-link" href="/" aria-label="返回进入页面"><span aria-hidden="true">←</span>返回</Link>
        <Link className="brand" href="/" aria-label="记案助手首页">
          <span className="brand-mark" aria-hidden="true">记</span>
          <span className="brand-name">记案助手</span>
        </Link>
        <span className="prototype-note">教学原型 · 虚构数据</span>
      </header>

      <section className="service-content" aria-labelledby="service-title">
        <div className="service-intro">
          <p className="eyebrow">智能整理访谈数据</p>
          <h1 id="service-title">选择一种整理方式</h1>
          <p>记录由 AI 协助整理，内容提交与专业判断始终由你掌握。</p>
          <label className="fictional-confirmation">
            <input
              type="checkbox"
              checked={confirmedFictional}
              onChange={(event) => setConfirmedFictional(event.target.checked)}
            />
            我确认本次只使用完全虚构、不可识别个人身份的教学资料
          </label>
        </div>

        <div className="method-grid">
          <article
            className={`method-card paste-card drop-zone${isDraggingFiles ? " drag-active" : ""}`}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(event) => void handleDrop(event)}
            aria-label="访谈文件拖放区域"
          >
            <div className="method-topline">
              <span className="method-number">01</span>
              <span className="method-icon" aria-hidden="true">文</span>
            </div>
            <div className="method-copy">
              <h2>选择访谈文件</h2>
              <p>当前教学Demo支持 Word（.docx）、TXT 和 Markdown；PDF、扫描件与MP4将在后续接入。</p>
            </div>
            <div className="drop-hint" aria-hidden="true">
              <span>↓</span>
              <strong>{isDraggingFiles ? "松开即可读取" : "把文件或文件夹拖到这里"}</strong>
              <small>一份文件将直接整理；文件夹会先列出可用文档</small>
            </div>
            <input
              ref={directFileRef}
              className="file-input"
              type="file"
              accept=".docx,.txt,.md,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
              onChange={handleDirectFile}
            />
            <button className="method-button light-button" type="button" onClick={openDirectFilePicker} disabled={isProcessing}>
              <span>选择文件并整理</span><span aria-hidden="true">＋</span>
            </button>
          </article>

          <article className="method-card ai-card">
            <div className="method-topline">
              <span className="method-number">02</span>
              <span className="method-icon ai-icon" aria-hidden="true">AI</span>
            </div>
            <div className="method-copy">
              <h2>AI 主动整理</h2>
              <p>用语音或文字告诉AI目标；你授权文件夹后，它会列出候选文档，并在你确认具体文件后开始整理。</p>
            </div>
            <div className="ai-query">
              <div className="voice-query-heading">
                <label htmlFor="document-query">告诉记案助手你要整理的文档或文件夹</label>
                <button
                  className={`voice-input-button${isListening ? " listening" : ""}`}
                  type="button"
                  onClick={isListening ? stopVoiceInput : startVoiceInput}
                  disabled={isProcessing || !voiceSupported}
                  aria-pressed={isListening}
                  aria-label={isListening ? "停止语音输入" : "开始语音输入"}
                >
                  <span aria-hidden="true">{isListening ? "■" : "●"}</span>
                  {isListening ? "停止" : voiceSupported ? "语音输入" : "不支持语音"}
                </button>
              </div>
              <textarea
                id="document-query"
                rows={3}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setAgentStage(event.target.value.trim() ? "permission_required" : "idle");
                  setVoiceMessage(event.target.value.trim() ? "需求已记录。下一步需要你授权文件夹或选择具体文档。" : "");
                }}
                disabled={isProcessing}
                aria-describedby="voice-privacy-note"
                placeholder="例如：请帮我整理桌面上“记案助手_5份标准演示案例”文件夹中的访谈记录。"
              />
              <p className="voice-privacy-note" id="voice-privacy-note">语音识别由当前浏览器提供，部分浏览器可能把音频发送给其语音服务；记案助手不保存录音。</p>
            </div>
            {(agentStage !== "idle" || voiceMessage) && (
              <div className="agent-guidance" aria-live="polite">
                <ol className="agent-steps">
                  <li className={agentStage !== "idle" ? "active" : ""}><b>1</b><span>理解需求</span></li>
                  <li className={["permission_required", "selection_required", "processing", "completed"].includes(agentStage) ? "active" : ""}><b>2</b><span>授权范围</span></li>
                  <li className={["selection_required", "processing", "completed"].includes(agentStage) ? "active" : ""}><b>3</b><span>确认文件</span></li>
                </ol>
                {voiceMessage && <p>{voiceMessage}</p>}
                {authorizedScopeName && <small>当前授权范围：{authorizedScopeName}</small>}
              </div>
            )}
            <input ref={documentSearchInputRef} className="file-input" type="file" multiple accept=".docx,.txt,.md,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown" onChange={handleFolderSelection} />
            <input ref={folderInputRef} className="file-input" type="file" multiple accept=".docx,.txt,.md,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown" onChange={handleFolderSelection} />
            <div className="ai-picker-actions">
              <button className="method-button dark-button" type="button" onClick={openDocumentSearchPicker} disabled={isProcessing}>
                <span>选择文档（支持多选）</span><span aria-hidden="true">＋</span>
              </button>
              <button className="method-button folder-button" type="button" onClick={() => void openFolderPicker()} disabled={isProcessing}>
                <span>授权文件夹并查找</span><span aria-hidden="true">→</span>
              </button>
            </div>
            <p className="permission-note"><span aria-hidden="true">○</span>不会自动读取桌面；只列出你授权范围内的文件，最终整理前必须再次确认</p>
          </article>
        </div>

        {(status || error) && (
          <div className={`organize-status${error ? " error" : ""}`} role="status">
            {isProcessing && <span className="status-spinner" aria-hidden="true" />}
            <span>{error || status}</span>
          </div>
        )}

        {foundFiles.length > 0 && (
          <section className="found-documents" aria-labelledby="found-title">
            <div className="batch-heading">
              <div>
                <p className="eyebrow">已获授权 · 等待用户确认</p>
                <h2 id="found-title">已选择 {selectedFileIds.length} / {foundFiles.length} 份文档</h2>
                <p>请确认具体文件后再开始；未勾选的文件不会读取正文或发送给AI。每批最多10份。</p>
              </div>
              <div className="batch-controls">
                <button
                  className="batch-select-button"
                  type="button"
                  onClick={() => setSelectedFileIds(foundFiles.slice(0, 10).map(getFileId))}
                  disabled={isProcessing}
                >
                  {foundFiles.length > 10 ? "选择前10份" : "全选"}
                </button>
                <button className="batch-select-button" type="button" onClick={() => setSelectedFileIds([])} disabled={isProcessing}>取消全选</button>
                <button className="batch-run-button" type="button" onClick={organizeSelectedFiles} disabled={isProcessing || selectedFileIds.length === 0}>
                  {isProcessing ? "正在批量整理…" : `批量整理 ${selectedFileIds.length} 份文档`}
                </button>
              </div>
            </div>
            {batchItems.length > 0 && (
              <div className="batch-progress" aria-live="polite">
                <span style={{ width: `${Math.round((batchItems.filter((item) => item.status === "completed" || item.status === "failed").length / batchItems.length) * 100)}%` }} />
                <p>
                  已完成 {batchItems.filter((item) => item.status === "completed").length} / {batchItems.length}
                  {batchItems.some((item) => item.status === "failed") && ` · 失败 ${batchItems.filter((item) => item.status === "failed").length}`}
                </p>
              </div>
            )}
            <div className="found-document-list">
              {foundFiles.map((file) => {
                const id = getFileId(file);
                const item = batchItems.find((candidate) => candidate.id === id);
                const statusLabel = item?.status === "reading"
                  ? "正在读取"
                  : item?.status === "organizing"
                    ? "AI整理中"
                    : item?.status === "supervising"
                      ? "RAG检索中"
                      : item?.status === "completed"
                        ? "已完成 · 待审核"
                        : item?.status === "failed"
                          ? "整理失败"
                          : "等待整理";
                return (
                  <div className={`batch-document-row ${item?.status ?? "pending"}`} key={id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={selectedFileIds.includes(id)}
                        onChange={() => toggleFileSelection(file)}
                        disabled={isProcessing}
                        aria-label={`选择 ${file.name}`}
                      />
                      <span className="document-symbol" aria-hidden="true">文</span>
                      <span className="document-details"><strong>{file.name}</strong><small>{getLocalPath(file)}</small>{item?.error && <em>{item.error}</em>}{item?.supervisionError && <em>督导建议暂不可用：{item.supervisionError}</em>}</span>
                    </label>
                    <div className="batch-row-action">
                      <b>{statusLabel}</b>
                      {item?.status === "completed" && <button type="button" onClick={() => reviewBatchItem(item)}>查看并审核 →</button>}
                      {item?.status === "failed" && <button type="button" onClick={() => retryBatchItem(item)} disabled={isProcessing}>重试</button>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {draft && (
          <section ref={draftSectionRef} className="record-draft" aria-labelledby="draft-title">
            <div className="draft-heading">
              <div className="draft-title-group">
                <p className="eyebrow">AI草稿 · 尚未确认</p>
                {isEditingDraft
                  ? <input id="draft-title" className="draft-title-input" aria-label="个案标题" value={draft.caseTitle} onChange={(event) => updateDraftText("caseTitle", event.target.value)} />
                  : <h2 id="draft-title">{draft.caseTitle}</h2>}
                <p>来源文件：{draftFileName}</p>
              </div>
              <div className="draft-actions">
                {isEditingDraft ? (
                  <>
                    <button className="save-edit-button" type="button" onClick={saveDraftEdits}>保存修改</button>
                    <button className="cancel-edit-button" type="button" onClick={cancelDraftEdits}>取消编辑</button>
                  </>
                ) : <button className="edit-draft-button" type="button" onClick={startEditingDraft}>编辑</button>}
                <button className="save-record-button" type="button" onClick={openSaveWorkflow} disabled={isEditingDraft}>保存个案记录</button>
                <button className="download-record-button" type="button" onClick={() => void downloadDraft()} disabled={isDownloading || isEditingDraft}>{isDownloading ? "正在生成Word…" : "下载Word草稿"}</button>
              </div>
            </div>
            {isEditingDraft && <div className="draft-edit-notice"><strong>正在编辑可确认内容</strong><span>每行代表一条记录；标准化评估、风险提示、RAG来源和AI督导建议保持只读。</span></div>}
            <div className="draft-summary"><strong>访谈摘要</strong>{isEditingDraft
              ? <textarea aria-label="访谈摘要" value={draft.interviewSummary} onChange={(event) => updateDraftText("interviewSummary", event.target.value)} />
              : <p>{draft.interviewSummary}</p>}</div>
            <section className={`assessment-panel ${draft.riskAssessment.status}`} aria-labelledby="assessment-title">
              <div className="assessment-heading">
                <div>
                  <p className="eyebrow">已确认量表清单 · {draft.riskAssessment.catalogVerifiedOn}</p>
                  <h3 id="assessment-title">标准化评估与风险提示</h3>
                </div>
                <span>{draft.riskAssessment.status === "human_review_required" ? "需人工复核" : draft.riskAssessment.status === "assessment_suggested" ? "建议进一步评估" : "未见明确线索"}</span>
              </div>
              <p className="assessment-summary">{draft.riskAssessment.summary}</p>
              <div className="assessment-boundary"><strong>重要：</strong>访谈原文不是量表逐题作答，本页不会据此生成量表分数、临界值结论或诊断。</div>

              {draft.riskAssessment.indicators.length > 0 && (
                <div className="risk-indicator-list">
                  <h4>需要社工核实的线索</h4>
                  {draft.riskAssessment.indicators.map((indicator) => (
                    <article key={indicator.id}>
                      <div><strong>{indicator.title}</strong><span className={`priority-tag ${indicator.priority}`}>{indicator.priority === "immediate" ? "立即复核" : indicator.priority === "priority" ? "优先复核" : "常规核实"}</span></div>
                      <blockquote>原文证据：{indicator.evidence}</blockquote>
                      <p>{indicator.reason}</p>
                      <p><b>建议动作：</b>{indicator.action}</p>
                    </article>
                  ))}
                </div>
              )}

              <div className="scale-suggestion-list">
                <h4>建议由社工另行施测</h4>
                {draft.riskAssessment.suggestedAssessments.length > 0 ? draft.riskAssessment.suggestedAssessments.map((scale) => (
                  <article key={scale.scaleId}>
                    <div className="scale-title"><span>{scale.scaleId}</span><strong>{scale.abbreviation} · {scale.name}</strong></div>
                    <p>{scale.reason}</p>
                    <dl><div><dt>适用范围</dt><dd>{scale.population} · {scale.domain}</dd></div><div><dt>施测要求</dt><dd>{scale.administration}</dd></div><div><dt>AI边界</dt><dd>{scale.aiBoundary}</dd></div><div><dt>中文/本土化</dt><dd>{scale.localization}</dd></div></dl>
                    <a href={scale.officialUrl} target="_blank" rel="noreferrer">查看官方来源 ↗</a>
                  </article>
                )) : <p className="no-scale-suggestion">当前未从已确认清单中匹配到需要建议施测的量表。</p>}
              </div>

              {draft.riskAssessment.nonScalePrompts.length > 0 && <div className="non-scale-prompts"><h4>非量表核实事项</h4><ul>{draft.riskAssessment.nonScalePrompts.map((item) => <li key={item}>{item}</li>)}</ul></div>}
              <details className="assessment-limitations"><summary>查看AI使用边界</summary><ul>{draft.riskAssessment.limitations.map((item) => <li key={item}>{item}</li>)}</ul></details>
            </section>
            <div className="draft-section-grid">
              {draftSections.map(({ key, title }) => {
                const items = draft[key] as string[];
                return (
                  <article key={key} className={isEditingDraft ? "editable-draft-section" : undefined}>
                    <h3>{title}</h3>
                    {isEditingDraft
                      ? <textarea aria-label={title} value={items.join("\n")} onChange={(event) => updateDraftList(key, event.target.value)} placeholder="每行填写一条；没有内容时可留空" />
                      : items.length > 0 ? <ul>{items.map((item, index) => <li key={`${key}-${index}`}>{item}</li>)}</ul> : <p>访谈中未明确提及</p>}
                  </article>
                );
              })}
              <article className="ai-supervision-advice" aria-labelledby="supervision-advice-title">
                <div className="ai-supervision-title">
                  <h3 id="supervision-advice-title">AI督导建议</h3>
                  <span>仅供参考</span>
                </div>
                {isLoadingSupervision ? (
                  <p className="supervision-loading"><span className="status-spinner" aria-hidden="true" />正在检索知识库并生成建议…</p>
                ) : draft.supervisionAdvice ? (
                  <>
                    <p className="supervision-answer">{draft.supervisionAdvice.answer}</p>
                    <div className="supervision-source-list">
                      <strong>本次检索来源</strong>
                      {draft.supervisionAdvice.sources.length > 0 ? (
                        <ul>{draft.supervisionAdvice.sources.map((source) => (
                          <li key={source.id}>
                            {source.url ? <a href={source.url} target="_blank" rel="noreferrer">[{source.id}] {source.title} ↗</a> : <span>[{source.id}] {source.title}</span>}
                            <small>{source.authority} · {source.contentLevel}</small>
                          </li>
                        ))}</ul>
                      ) : <p>本次没有取得可直接引用的知识片段。</p>}
                    </div>
                    <p className="supervision-note">{draft.supervisionAdvice.note}</p>
                    {draft.supervisionAdvice.reflection && (
                      <div className={`inline-reflection ${draft.supervisionAdvice.reflection.status}`}>
                        <strong>AI生成后自检 · {draft.supervisionAdvice.reflection.status === "passed" ? "通过" : draft.supervisionAdvice.reflection.status === "emergency" ? "已转人工" : draft.supervisionAdvice.reflection.status === "withheld" ? "草稿已拦截" : "信息有限"}</strong>
                        <p>{draft.supervisionAdvice.reflection.summary}</p>
                        <small>{draft.supervisionAdvice.reflection.disclaimer}</small>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="supervision-unavailable">{supervisionError || "当前知识库没有返回足够依据。可前往督导服务补充情境后再次提问。"}</p>
                )}
              </article>
            </div>
            <p className="draft-boundary">请逐项对照原始访谈记录核对。未经社工确认，任何AI内容都不能作为正式个案记录。</p>
          </section>
        )}
      </section>

    </main>
  );
}
