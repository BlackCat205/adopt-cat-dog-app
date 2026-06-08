"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import HotspotPanel from "@/components/hotspot-panel";
import PetPanel from "@/components/pet-panel";

const ADMIN_KEY = "admin_password";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<"hotspots" | "pets">("hotspots");
  const [loginInput, setLoginInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [checking, setChecking] = useState(false);

  // 用拉取热点列表来验证密码(顺便预热)
  const verify = useCallback(async (pwd: string): Promise<boolean> => {
    const res = await fetch("/api/hotspots", {
      headers: { "x-admin-password": pwd },
    });
    return res.ok;
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(ADMIN_KEY);
    if (!saved) return;
    verify(saved).then((ok) => {
      if (ok) {
        setPassword(saved);
        setAuthed(true);
      } else {
        localStorage.removeItem(ADMIN_KEY);
      }
    });
  }, [verify]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setChecking(true);
    try {
      const ok = await verify(loginInput.trim());
      if (!ok) {
        setLoginError("管理密码不对");
        return;
      }
      localStorage.setItem(ADMIN_KEY, loginInput.trim());
      setPassword(loginInput.trim());
      setAuthed(true);
    } catch {
      setLoginError("网络出错,再试一次");
    } finally {
      setChecking(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem(ADMIN_KEY);
    setPassword("");
    setAuthed(false);
    setLoginInput("");
  }

  if (!authed) {
    return (
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6">
        <h1 className="mb-1 text-2xl font-bold text-stone-800">管理后台</h1>
        <p className="mb-6 text-sm text-stone-500">输入管理密码进入</p>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="password"
            value={loginInput}
            onChange={(e) => setLoginInput(e.target.value)}
            placeholder="管理密码"
            className="input"
            autoFocus
          />
          {loginError && (
            <p className="text-sm text-red-600">{loginError}</p>
          )}
          <button
            type="submit"
            disabled={checking}
            className="w-full rounded-2xl bg-stone-800 py-3.5 font-bold text-white transition active:scale-95 disabled:opacity-50"
          >
            {checking ? "验证中…" : "进入"}
          </button>
        </form>
        <Link href="/" className="mt-6 text-center text-sm text-stone-400">
          返回首页
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-5">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-stone-800">管理后台</h1>
        <button
          onClick={handleLogout}
          className="text-sm text-stone-400 underline"
        >
          退出
        </button>
      </header>

      <div className="mb-5 flex gap-2 rounded-2xl bg-stone-100 p-1">
        <TabButton active={tab === "hotspots"} onClick={() => setTab("hotspots")}>
          🔥 热点池
        </TabButton>
        <TabButton active={tab === "pets"} onClick={() => setTab("pets")}>
          🐾 猫狗档案
        </TabButton>
      </div>

      {tab === "hotspots" ? (
        <HotspotPanel adminPassword={password} />
      ) : (
        <PetPanel adminPassword={password} />
      )}
    </main>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition ${
        active ? "bg-white text-stone-800 shadow-sm" : "text-stone-500"
      }`}
    >
      {children}
    </button>
  );
}
