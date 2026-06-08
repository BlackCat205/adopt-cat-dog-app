"use client";

import { useState, useEffect, useCallback } from "react";
import {
  type Hotspot,
  type HotspotStatus,
  PLATFORM_LABELS,
  HOTSPOT_STATUS_LABELS,
} from "@/lib/types";

const STATUS_FILTERS: { value: "all" | HotspotStatus; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "new", label: "待处理" },
  { value: "picked", label: "已采用" },
  { value: "archived", label: "已归档" },
];

const STATUS_STYLE: Record<HotspotStatus, string> = {
  new: "bg-orange-100 text-orange-700",
  picked: "bg-green-100 text-green-700",
  archived: "bg-stone-200 text-stone-500",
};

export default function HotspotPanel({
  adminPassword,
}: {
  adminPassword: string;
}) {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | HotspotStatus>("all");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/hotspots", {
      headers: { "x-admin-password": adminPassword },
    });
    if (res.ok) {
      const data = await res.json();
      setHotspots(data.hotspots);
    }
    setLoading(false);
  }, [adminPassword]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: HotspotStatus) {
    setHotspots((prev) =>
      prev.map((h) => (h.id === id ? { ...h, status } : h))
    );
    await fetch(`/api/hotspots/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminPassword,
      },
      body: JSON.stringify({ status }),
    });
  }

  async function remove(id: string) {
    if (!confirm("确定删除这条投稿?")) return;
    setHotspots((prev) => prev.filter((h) => h.id !== id));
    await fetch(`/api/hotspots/${id}`, {
      method: "DELETE",
      headers: { "x-admin-password": adminPassword },
    });
  }

  const filtered =
    filter === "all" ? hotspots : hotspots.filter((h) => h.status === filter);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              filter === f.value
                ? "bg-stone-800 text-white"
                : "bg-white text-stone-500 border border-stone-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-10 text-center text-stone-400">加载中…</p>
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-stone-400">
          还没有投稿,把投稿链接发到协会群里吧~
        </p>
      ) : (
        <div className="space-y-3">
          {filtered.map((h) => (
            <article
              key={h.id}
              className="rounded-2xl border border-stone-200 bg-white p-4"
            >
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
                  {PLATFORM_LABELS[h.platform]}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[h.status]}`}
                >
                  {HOTSPOT_STATUS_LABELS[h.status]}
                </span>
              </div>

              <h3 className="font-semibold text-stone-800">{h.title}</h3>
              {h.idea && (
                <p className="mt-1 text-sm text-stone-600">💡 {h.idea}</p>
              )}
              {h.source_url && (
                <a
                  href={h.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block break-all text-sm text-orange-600 underline"
                >
                  🔗 打开原视频/笔记
                </a>
              )}
              <p className="mt-2 text-xs text-stone-400">
                来自 {h.submitter} ·{" "}
                {new Date(h.created_at).toLocaleString("zh-CN", {
                  month: "numeric",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {h.status !== "picked" && (
                  <ActionBtn onClick={() => updateStatus(h.id, "picked")}>
                    ✅ 采用
                  </ActionBtn>
                )}
                {h.status !== "archived" && (
                  <ActionBtn onClick={() => updateStatus(h.id, "archived")}>
                    📥 归档
                  </ActionBtn>
                )}
                {h.status !== "new" && (
                  <ActionBtn onClick={() => updateStatus(h.id, "new")}>
                    ↩️ 设回待处理
                  </ActionBtn>
                )}
                <ActionBtn onClick={() => remove(h.id)} danger>
                  🗑 删除
                </ActionBtn>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function ActionBtn({
  onClick,
  children,
  danger,
}: {
  onClick: () => void;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition active:scale-95 ${
        danger
          ? "bg-red-50 text-red-600"
          : "bg-stone-100 text-stone-700"
      }`}
    >
      {children}
    </button>
  );
}
