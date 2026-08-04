"use client";

import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { clearAllLocalCaseData } from "@/lib/records/client-case-storage";

type Profile = {
  profession: string;
  organization: string;
  city: string;
};

type DemoAccount = {
  version: 1;
  username: string;
  salt: string;
  passwordHash: string;
  profile: Profile;
};

const ACCOUNT_KEY = "jianan-demo-account-v1";
const SESSION_KEY = "jianan-demo-session-v1";
const emptyProfile: Profile = { profession: "", organization: "", city: "" };

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return window.btoa(binary);
}

function base64ToBytes(value: string) {
  const binary = window.atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function hashPassword(password: string, salt: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: base64ToBytes(salt),
      iterations: 120_000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return bytesToBase64(new Uint8Array(bits));
}

function createSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToBase64(bytes);
}

function readAccount() {
  try {
    const saved = window.localStorage.getItem(ACCOUNT_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as Partial<DemoAccount>;
    if (
      parsed.version !== 1 ||
      typeof parsed.username !== "string" ||
      typeof parsed.salt !== "string" ||
      typeof parsed.passwordHash !== "string"
    ) return null;
    return {
      ...parsed,
      profile: { ...emptyProfile, ...parsed.profile },
    } as DemoAccount;
  } catch {
    return null;
  }
}

function saveAccount(account: DemoAccount) {
  window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  autoComplete,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "password";
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <label className="account-field">
      <span>{label}{!required && <small>选填</small>}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
      />
    </label>
  );
}

export default function AccountShell({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [account, setAccount] = useState<DemoAccount | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [profileNotice, setProfileNotice] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");
  const [testBoundaryConfirmed, setTestBoundaryConfirmed] = useState(false);

  useEffect(() => {
    const savedAccount = readAccount();
    const isSignedIn = Boolean(savedAccount && window.sessionStorage.getItem(SESSION_KEY) === "signed-in");
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setAccount(savedAccount);
      setUsername(savedAccount?.username ?? "");
      setProfile(savedAccount?.profile ?? emptyProfile);
      setSignedIn(isSignedIn);
      setMounted(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSettingsOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const avatar = useMemo(() => (account?.username.trim().charAt(0) || "用").toUpperCase(), [account]);

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedUsername = username.trim();
    setAuthError("");
    setAuthNotice("");
    if (normalizedUsername.length < 2 || normalizedUsername.length > 20) {
      setAuthError("用户名请使用 2—20 个字符。建议使用昵称，不要填写本人姓名。");
      return;
    }
    if (password.length < 8) {
      setAuthError("密码至少需要 8 个字符。");
      return;
    }
    if (password !== passwordConfirmation) {
      setAuthError("两次输入的密码不一致。");
      return;
    }
    if (!testBoundaryConfirmed) {
      setAuthError("请先确认你理解本测试版的数据边界。");
      return;
    }

    setAuthBusy(true);
    try {
      const salt = createSalt();
      const nextAccount: DemoAccount = {
        version: 1,
        username: normalizedUsername,
        salt,
        passwordHash: await hashPassword(password, salt),
        profile: emptyProfile,
      };
      saveAccount(nextAccount);
      window.sessionStorage.setItem(SESSION_KEY, "signed-in");
      setAccount(nextAccount);
      setProfile(nextAccount.profile);
      setSignedIn(true);
      setPassword("");
      setPasswordConfirmation("");
      setTestBoundaryConfirmed(false);
    } catch {
      setAuthError("当前浏览器无法安全创建体验账号，请使用最新版浏览器后重试。");
    } finally {
      setAuthBusy(false);
    }
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account) return;
    setAuthError("");
    setAuthNotice("");
    setAuthBusy(true);
    try {
      const candidate = await hashPassword(password, account.salt);
      if (username.trim() !== account.username || candidate !== account.passwordHash) {
        setAuthError("用户名或密码不正确，请重新输入。");
        return;
      }
      window.sessionStorage.setItem(SESSION_KEY, "signed-in");
      setSignedIn(true);
      setPassword("");
    } catch {
      setAuthError("当前浏览器暂时无法完成登录，请刷新后重试。");
    } finally {
      setAuthBusy(false);
    }
  }

  function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account) return;
    const nextAccount = {
      ...account,
      profile: {
        profession: profile.profession.trim(),
        organization: profile.organization.trim(),
        city: profile.city.trim(),
      },
    };
    saveAccount(nextAccount);
    setAccount(nextAccount);
    setProfile(nextAccount.profile);
    setProfileNotice("个人信息已保存在当前浏览器");
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account) return;
    setPasswordNotice("");
    if (newPassword.length < 8) {
      setPasswordNotice("新密码至少需要 8 个字符。");
      return;
    }
    if (newPassword !== newPasswordConfirmation) {
      setPasswordNotice("两次输入的新密码不一致。");
      return;
    }
    setAuthBusy(true);
    try {
      const currentHash = await hashPassword(currentPassword, account.salt);
      if (currentHash !== account.passwordHash) {
        setPasswordNotice("当前密码不正确。");
        return;
      }
      const salt = createSalt();
      const nextAccount = {
        ...account,
        salt,
        passwordHash: await hashPassword(newPassword, salt),
      };
      saveAccount(nextAccount);
      setAccount(nextAccount);
      setCurrentPassword("");
      setNewPassword("");
      setNewPasswordConfirmation("");
      setPasswordNotice("密码已修改");
    } catch {
      setPasswordNotice("密码修改失败，请稍后重试。");
    } finally {
      setAuthBusy(false);
    }
  }

  function logout() {
    window.sessionStorage.removeItem(SESSION_KEY);
    setSignedIn(false);
    setSettingsOpen(false);
    setPassword("");
    setAuthError("");
    setAuthNotice("已安全退出本次浏览器会话");
  }

  function clearLocalAccount() {
    if (!window.confirm("确定清除当前浏览器中的体验账号吗？个人信息、个案目录和已保存记录会一并清除，且无法恢复。")) return;
    clearAllLocalCaseData();
    window.localStorage.removeItem(ACCOUNT_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    setAccount(null);
    setSignedIn(false);
    setUsername("");
    setPassword("");
    setProfile(emptyProfile);
    setAuthError("");
    setAuthNotice("本机体验账号、个案目录和已保存记录已清除，可以重新注册");
  }

  function openSettings() {
    setProfile(account?.profile ?? emptyProfile);
    setProfileNotice("");
    setPasswordNotice("");
    setSettingsOpen(true);
  }

  const showAuthGate = mounted && (!account || !signedIn);

  return (
    <>
      {children}

      {!mounted && (
        <div className="account-gate account-loading" role="status" aria-live="polite">
          <span className="brand-mark" aria-hidden="true">记</span>
          <p>正在准备记案助手……</p>
        </div>
      )}

      {showAuthGate && (
        <div className="account-gate" role="dialog" aria-modal="true" aria-labelledby="account-gate-title">
          <section className="account-auth-card">
            <div className="account-auth-brand">
              <span className="brand-mark" aria-hidden="true">记</span>
              <span><strong>记案助手</strong><small>社工智能协作者</small></span>
            </div>
            <p className="account-eyebrow">{account ? "欢迎回来" : "首次使用"}</p>
            <h1 id="account-gate-title">{account ? "登录本机体验账号" : "创建本机体验账号"}</h1>
            <p className="account-auth-intro">
              {account
                ? "请输入当前浏览器中保存的用户名和密码。"
                : "使用一个非本人姓名的用户名和密码即可开始，无需填写职业、单位或城市。"}
            </p>
            <div className="account-privacy-note">
              <strong>公开用户测试版 · 不是机构正式系统</strong>
              <span>账号只保存在当前浏览器；AI整理与督导文本会经过服务器调用DeepSeek。请勿填写真实敏感身份或可识别个案信息。</span>
            </div>

            <form className="account-auth-form" onSubmit={account ? login : register}>
              <Field
                label="用户名"
                value={username}
                onChange={setUsername}
                placeholder="例如：绿芽社工01（请勿使用本人姓名）"
                autoComplete="username"
                required
              />
              <Field
                label="密码"
                value={password}
                onChange={setPassword}
                type="password"
                placeholder="至少 8 个字符"
                autoComplete={account ? "current-password" : "new-password"}
                required
              />
              {!account && (
                <>
                  <Field
                    label="确认密码"
                    value={passwordConfirmation}
                    onChange={setPasswordConfirmation}
                    type="password"
                    placeholder="再次输入密码"
                    autoComplete="new-password"
                    required
                  />
                  <label className="account-boundary-confirmation">
                    <input type="checkbox" checked={testBoundaryConfirmed} onChange={(event) => setTestBoundaryConfirmed(event.target.checked)} />
                    <span>我理解：这里只能使用示例、完全虚构或充分脱敏的测试资料；AI结果必须由人复核。</span>
                  </label>
                </>
              )}
              {authError && <p className="account-form-message error" role="alert">{authError}</p>}
              {authNotice && <p className="account-form-message" role="status">{authNotice}</p>}
              <button className="account-primary-button" type="submit" disabled={authBusy}>
                {authBusy ? "正在处理……" : account ? "登录记案助手" : "创建体验账号并进入"}
              </button>
            </form>
            {account && (
              <button className="account-text-button" type="button" onClick={clearLocalAccount}>
                忘记密码？清除本机体验账号并重新注册
              </button>
            )}
          </section>
        </div>
      )}

      {mounted && signedIn && account && (
        <button className="global-user-settings-button" type="button" onClick={openSettings} aria-label="打开用户设置" title="用户设置">
          {avatar}
        </button>
      )}

      {settingsOpen && signedIn && account && (
        <div className="settings-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.currentTarget === event.target) setSettingsOpen(false);
        }}>
          <section className="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settings-title">
            <header className="settings-header">
              <div>
                <p>用户设置</p>
                <h2 id="settings-title">{account.username}</h2>
              </div>
              <button type="button" onClick={() => setSettingsOpen(false)} aria-label="关闭用户设置">×</button>
            </header>

            <div className="settings-scroll-area">
              <div className="settings-safety-note">
                <strong>本机体验账号</strong>
                <span>账号信息与个案目录只保存在当前浏览器；AI处理文本会经过服务器。请勿填写真实个案或敏感身份资料。</span>
              </div>

              <form className="settings-section" onSubmit={updateProfile}>
                <div className="settings-section-heading">
                  <span aria-hidden="true">人</span>
                  <div><h3>个人信息</h3><p>全部为选填，可随时修改</p></div>
                </div>
                <Field label="职业" value={profile.profession} onChange={(value) => setProfile((current) => ({ ...current, profession: value }))} placeholder="例如：一线社会工作者" />
                <Field label="工作单位" value={profile.organization} onChange={(value) => setProfile((current) => ({ ...current, organization: value }))} placeholder="例如：某社区服务中心" />
                <Field label="所在城市" value={profile.city} onChange={(value) => setProfile((current) => ({ ...current, city: value }))} placeholder="例如：广州" />
                {profileNotice && <p className="account-form-message" role="status">{profileNotice}</p>}
                <button className="settings-save-button" type="submit">保存个人信息</button>
              </form>

              <form className="settings-section" onSubmit={changePassword}>
                <div className="settings-section-heading">
                  <span aria-hidden="true">锁</span>
                  <div><h3>账号与密码</h3><p>用户名：{account.username}</p></div>
                </div>
                <Field label="当前密码" value={currentPassword} onChange={setCurrentPassword} type="password" autoComplete="current-password" required />
                <Field label="新密码" value={newPassword} onChange={setNewPassword} type="password" placeholder="至少 8 个字符" autoComplete="new-password" required />
                <Field label="确认新密码" value={newPasswordConfirmation} onChange={setNewPasswordConfirmation} type="password" autoComplete="new-password" required />
                {passwordNotice && <p className="account-form-message" role="status">{passwordNotice}</p>}
                <button className="settings-save-button" type="submit" disabled={authBusy}>修改密码</button>
              </form>

              <section className="settings-section">
                <div className="settings-section-heading">
                  <span aria-hidden="true">调</span>
                  <div><h3>显示与偏好</h3><p>入口已预留，后续版本开放</p></div>
                </div>
                <div className="preference-list">
                  <button type="button" disabled><span>切换语言</span><small>简体中文 · 即将开放</small></button>
                  <button type="button" disabled><span>字体大小</span><small>标准 · 即将开放</small></button>
                  <button type="button" disabled><span>界面风格</span><small>米黄草绿 · 即将开放</small></button>
                </div>
              </section>

              <button className="account-logout-button" type="button" onClick={logout}>退出当前账号</button>
              <button className="account-clear-button" type="button" onClick={clearLocalAccount}>清除本机账号与全部记录</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
