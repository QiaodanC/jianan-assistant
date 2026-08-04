import type { SavedCaseRecord, UserCaseFolder } from "@/lib/records/types";

export const SAVED_CASES_KEY = "jianan-saved-case-records-v1";
export const CASE_FOLDERS_KEY = "jianan-user-case-folders-v1";
export const PENDING_CASE_SAVE_KEY = "jianan-pending-case-save-v1";

function readArray<T>(key: string) {
  if (typeof window === "undefined") return [] as T[];
  try {
    const value = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value as T[] : [];
  } catch {
    return [] as T[];
  }
}

export function readSavedCaseRecords() {
  return readArray<SavedCaseRecord>(SAVED_CASES_KEY).filter(
    (item) => item?.version === 1 && typeof item.id === "string" && item.status === "ai_draft_pending_review",
  );
}

export function writeSavedCaseRecord(record: SavedCaseRecord) {
  const current = readSavedCaseRecords();
  const next = [record, ...current.filter((item) => item.id !== record.id)].slice(0, 100);
  window.localStorage.setItem(SAVED_CASES_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("jianan-case-storage"));
}

export function readUserCaseFolders() {
  return readArray<UserCaseFolder>(CASE_FOLDERS_KEY).filter(
    (item) => item?.version === 1 && typeof item.id === "string" && typeof item.name === "string" &&
      ["community", "building", "unit", "room", "case"].includes(item.kind),
  );
}

export function writeUserCaseFolders(folders: UserCaseFolder[]) {
  window.localStorage.setItem(CASE_FOLDERS_KEY, JSON.stringify(folders.slice(0, 200)));
  window.dispatchEvent(new Event("jianan-case-storage"));
}

export function folderPath(folderId: string | null, folders: UserCaseFolder[]) {
  if (!folderId) return "个案中心根目录";
  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const names: string[] = [];
  let current = byId.get(folderId);
  const visited = new Set<string>();
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    names.unshift(current.name);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return names.length > 0 ? names.join(" / ") : "个案中心根目录";
}

export function flattenCaseFolders(folders: UserCaseFolder[]) {
  const result: Array<{ folder: UserCaseFolder; path: string }> = [];
  const walk = (parentId: string | null, prefix: string, visited: Set<string>) => {
    folders
      .filter((folder) => folder.parentId === parentId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .forEach((folder) => {
        if (visited.has(folder.id)) return;
        const nextVisited = new Set(visited).add(folder.id);
        const path = prefix ? `${prefix} / ${folder.name}` : folder.name;
        result.push({ folder, path });
        walk(folder.id, path, nextVisited);
      });
  };
  walk(null, "", new Set());
  return result;
}

export function stageCaseRecordForSaving(record: SavedCaseRecord) {
  window.localStorage.setItem(PENDING_CASE_SAVE_KEY, JSON.stringify(record));
}

export function readPendingCaseRecord() {
  if (typeof window === "undefined") return null;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PENDING_CASE_SAVE_KEY) ?? "null") as SavedCaseRecord | null;
    return parsed?.version === 1 && parsed.status === "ai_draft_pending_review" ? parsed : null;
  } catch {
    return null;
  }
}

export function clearPendingCaseRecord() {
  window.localStorage.removeItem(PENDING_CASE_SAVE_KEY);
}

export function clearAllLocalCaseData() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SAVED_CASES_KEY);
  window.localStorage.removeItem(CASE_FOLDERS_KEY);
  window.localStorage.removeItem(PENDING_CASE_SAVE_KEY);
  window.dispatchEvent(new Event("jianan-case-storage"));
}
