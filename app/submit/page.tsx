"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { Platform } from "@/lib/types";

const PLATFORMS: { value: Platform; label: string; emoji: string }[] = [
  { value: "douyin", label: "抖音", emoji: "🎵" },
  { value: "xiaohongshu", label: "小红书", emoji: "📕" },
  { value: "other", label: "其他", emoji: "✨" },
];

const PASSCODE_KEY = "club_passcode";
const NAME_KEY = "submitter_name";

export default function SubmitPage() {
  const [passcode, setPasscode] = useState("");
  const [platform, setPlatform] = useState<Platform>("douyin");
  const [title, setTitle] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [idea, setIdea] = useState("");
  const [submitter, setSubmitter] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // 记住上次填过的暗号和昵称,免得每次重输
  useEffect(() => {
    setPasscode(localStorage.getItem(PASSCODE_KEY) ?? "");
    setSubmitter(localStorage.getItem(NAME_KEY) ?? "");
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!passcode.trim()) {
      setMessage({ type: "err", text: "请先填写协会暗号" });
      return;
    }
    if (!title.trim()) {
      setMessage({ type: "err", text: "请填写热点名称" });
      return;
    }
    if (!idea.trim() && !sourceUrl.trim()) {
      setMessage({ type: "err", text: "链接和点子至少填一个~" });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/hotspots", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-club-passcode": passcode.trim(),
        },
        body: JSON.stringify({
          platform,
          title: title.trim(),
          source_url: sourceUrl.trim(),
          idea: idea.trim(),
          submitter: submitter.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: data.error ?? "提交失败" });
        return;
      }
      // 成功:记住暗号和昵称,清空内容,留住身份
      localStorage.setItem(PASSCODE_KEY, passcode.trim());
      localStorage.setItem(NAME_KEY, submitter.trim());
      setTitle("");
      setSourceUrl("");
      setIdea("");
      setMessage({ type: "ok", text: "投稿成功!感谢你的好点子 🐾" });
    } catch {
      setMessage({ type: "err", text: "网络出错了,再试一次" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-md px-5 py-6">
      <header className="mb-6">
        <Link href="/" className="text-sm text-orange-600">
          ← 返回首页
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-stone-800">
          投个热点 🔥
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          刷到适合给猫狗找领养的特效/视频/梗,丢进来,顺手写一句点子~
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="协会暗号" hint="问一下负责人就知道啦">
          <input
            type="text"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="输入暗号"
            className="input"
          />
        </Field>

        <Field label="哪个平台?">
          <div className="grid grid-cols-3 gap-2">
            {PLATFORMS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPlatform(p.value)}
                className={`rounded-xl border-2 py-3 text-sm font-medium transition ${
                  platform === p.value
                    ? "border-orange-500 bg-orange-50 text-orange-700"
                    : "border-stone-200 bg-white text-stone-600"
                }`}
              >
                <span className="mr-1">{p.emoji}</span>
                {p.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="热点名称" hint="比如:哈吉米变装、猫猫歪头杀">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="一句话说清这是个啥"
            className="input"
          />
        </Field>

        <Field label="视频/笔记链接" hint="从 App 复制分享链接粘进来(选填)">
          <input
            type="text"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="粘贴链接"
            className="input"
          />
        </Field>

        <Field label="我的点子" hint="这个热点可以怎么套在猫狗上?(选填)">
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="比如:让小猫跟着节奏歪头,配哈吉米 BGM"
            rows={3}
            className="input resize-none"
          />
        </Field>

        <Field label="我的昵称" hint="选填,方便负责人感谢你~">
          <input
            type="text"
            value={submitter}
            onChange={(e) => setSubmitter(e.target.value)}
            placeholder="你的昵称"
            className="input"
          />
        </Field>

        {message && (
          <p
            className={`rounded-xl px-4 py-3 text-sm font-medium ${
              message.type === "ok"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {message.text}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-orange-500 py-4 text-lg font-bold text-white shadow-lg shadow-orange-200 transition active:scale-95 disabled:opacity-50"
        >
          {loading ? "提交中…" : "提交热点 🚀"}
        </button>
      </form>
    </main>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-stone-700">
        {label}
      </span>
      {hint && <span className="mb-2 block text-xs text-stone-400">{hint}</span>}
      {children}
    </label>
  );
}
