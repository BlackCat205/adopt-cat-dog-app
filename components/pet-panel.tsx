"use client";

import { useState, useEffect, useCallback } from "react";
import {
  type Pet,
  type Species,
  type Gender,
  type PetStatus,
  SPECIES_LABELS,
  GENDER_LABELS,
  PET_STATUS_LABELS,
} from "@/lib/types";

type FormState = {
  name: string;
  species: Species;
  gender: Gender;
  age: string;
  health: string;
  personality: string;
  adopt_requirements: string;
  status: PetStatus;
  photo_urls: string[];
};

const emptyForm: FormState = {
  name: "",
  species: "cat",
  gender: "unknown",
  age: "",
  health: "",
  personality: "",
  adopt_requirements: "",
  status: "available",
  photo_urls: [],
};

export default function PetPanel({ adminPassword }: { adminPassword: string }) {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Pet | "new" | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/pets", {
      headers: { "x-admin-password": adminPassword },
    });
    if (res.ok) {
      const data = await res.json();
      setPets(data.pets);
    }
    setLoading(false);
  }, [adminPassword]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id: string) {
    if (!confirm("确定删除这只的档案?")) return;
    setPets((prev) => prev.filter((p) => p.id !== id));
    await fetch(`/api/pets/${id}`, {
      method: "DELETE",
      headers: { "x-admin-password": adminPassword },
    });
  }

  async function toggleAdopted(pet: Pet) {
    const next: PetStatus =
      pet.status === "available" ? "adopted" : "available";
    setPets((prev) =>
      prev.map((p) => (p.id === pet.id ? { ...p, status: next } : p))
    );
    await fetch(`/api/pets/${pet.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminPassword,
      },
      body: JSON.stringify({ status: next }),
    });
  }

  if (editing) {
    return (
      <PetForm
        adminPassword={adminPassword}
        pet={editing === "new" ? null : editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          load();
        }}
      />
    );
  }

  return (
    <div>
      <button
        onClick={() => setEditing("new")}
        className="mb-4 w-full rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50 py-3 font-semibold text-orange-600 active:scale-95"
      >
        + 添加猫狗档案
      </button>

      {loading ? (
        <p className="py-10 text-center text-stone-400">加载中…</p>
      ) : pets.length === 0 ? (
        <p className="py-10 text-center text-stone-400">还没有档案,点上面添加~</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {pets.map((pet) => (
            <article
              key={pet.id}
              className="overflow-hidden rounded-2xl border border-stone-200 bg-white"
            >
              <div className="relative aspect-square bg-stone-100">
                {pet.photo_urls[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pet.photo_urls[0]}
                    alt={pet.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-4xl">
                    {pet.species === "cat" ? "🐱" : "🐶"}
                  </div>
                )}
                {pet.status === "adopted" && (
                  <span className="absolute left-2 top-2 rounded-md bg-green-600 px-2 py-0.5 text-xs font-bold text-white">
                    已领养
                  </span>
                )}
              </div>
              <div className="p-3">
                <h3 className="font-bold text-stone-800">{pet.name}</h3>
                <p className="text-xs text-stone-500">
                  {SPECIES_LABELS[pet.species]} · {GENDER_LABELS[pet.gender]}
                  {pet.age && ` · ${pet.age}`}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <MiniBtn onClick={() => setEditing(pet)}>编辑</MiniBtn>
                  <MiniBtn onClick={() => toggleAdopted(pet)}>
                    {pet.status === "available" ? "标记已领养" : "设回找领养"}
                  </MiniBtn>
                  <MiniBtn onClick={() => remove(pet.id)} danger>
                    删除
                  </MiniBtn>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function MiniBtn({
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
      className={`rounded-md px-2 py-1 text-xs font-medium active:scale-95 ${
        danger ? "bg-red-50 text-red-600" : "bg-stone-100 text-stone-700"
      }`}
    >
      {children}
    </button>
  );
}

function PetForm({
  adminPassword,
  pet,
  onClose,
  onSaved,
}: {
  adminPassword: string;
  pet: Pet | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<FormState>(
    pet
      ? {
          name: pet.name,
          species: pet.species,
          gender: pet.gender,
          age: pet.age,
          health: pet.health,
          personality: pet.personality,
          adopt_requirements: pet.adopt_requirements,
          status: pet.status,
          photo_urls: pet.photo_urls ?? [],
        }
      : emptyForm
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/pets/upload", {
          method: "POST",
          headers: { "x-admin-password": adminPassword },
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "上传失败");
          break;
        }
        setForm((prev) => ({ ...prev, photo_urls: [...prev.photo_urls, data.url] }));
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function removePhoto(url: string) {
    set(
      "photo_urls",
      form.photo_urls.filter((u) => u !== url)
    );
  }

  async function handleSave() {
    setError("");
    if (!form.name.trim()) {
      setError("请填写名字");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(pet ? `/api/pets/${pet.id}` : "/api/pets", {
        method: pet ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "保存失败");
        return;
      }
      onSaved();
    } catch {
      setError("网络出错");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-stone-800">
          {pet ? "编辑档案" : "新增档案"}
        </h2>
        <button onClick={onClose} className="text-sm text-stone-400">
          取消
        </button>
      </div>

      <Row label="名字 *">
        <input
          className="input"
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="给它起个名"
        />
      </Row>

      <Row label="种类">
        <div className="grid grid-cols-2 gap-2">
          <Choice active={form.species === "cat"} onClick={() => set("species", "cat")}>
            🐱 猫
          </Choice>
          <Choice active={form.species === "dog"} onClick={() => set("species", "dog")}>
            🐶 狗
          </Choice>
        </div>
      </Row>

      <Row label="性别">
        <div className="grid grid-cols-3 gap-2">
          {(["male", "female", "unknown"] as Gender[]).map((g) => (
            <Choice key={g} active={form.gender === g} onClick={() => set("gender", g)}>
              {GENDER_LABELS[g]}
            </Choice>
          ))}
        </div>
      </Row>

      <Row label="年龄">
        <input
          className="input"
          value={form.age}
          onChange={(e) => set("age", e.target.value)}
          placeholder="如:约 3 个月"
        />
      </Row>

      <Row label="健康情况">
        <textarea
          className="input resize-none"
          rows={2}
          value={form.health}
          onChange={(e) => set("health", e.target.value)}
          placeholder="疫苗、绝育、有无疾病等"
        />
      </Row>

      <Row label="性格">
        <textarea
          className="input resize-none"
          rows={2}
          value={form.personality}
          onChange={(e) => set("personality", e.target.value)}
          placeholder="黏人、活泼、亲人…"
        />
      </Row>

      <Row label="领养要求">
        <textarea
          className="input resize-none"
          rows={2}
          value={form.adopt_requirements}
          onChange={(e) => set("adopt_requirements", e.target.value)}
          placeholder="如:本地、有固定住所、定期回访"
        />
      </Row>

      <Row label="照片">
        <div className="flex flex-wrap gap-2">
          {form.photo_urls.map((url) => (
            <div key={url} className="relative h-20 w-20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt=""
                className="h-full w-full rounded-lg object-cover"
              />
              <button
                onClick={() => removePhoto(url)}
                className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white"
              >
                ×
              </button>
            </div>
          ))}
          <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-stone-300 text-2xl text-stone-400">
            {uploading ? "…" : "+"}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>
      </Row>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        onClick={handleSave}
        disabled={saving || uploading}
        className="w-full rounded-2xl bg-orange-500 py-3.5 font-bold text-white active:scale-95 disabled:opacity-50"
      >
        {saving ? "保存中…" : "保存档案"}
      </button>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-stone-700">
        {label}
      </span>
      {children}
    </label>
  );
}

function Choice({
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
      type="button"
      onClick={onClick}
      className={`rounded-xl border-2 py-2.5 text-sm font-medium transition ${
        active
          ? "border-orange-500 bg-orange-50 text-orange-700"
          : "border-stone-200 bg-white text-stone-600"
      }`}
    >
      {children}
    </button>
  );
}
