import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { checkAdminPassword, getAdminPasswordFromRequest } from "@/lib/auth";
import type { Species, Gender, PetStatus } from "@/lib/types";

const VALID_SPECIES: Species[] = ["cat", "dog"];
const VALID_GENDER: Gender[] = ["male", "female", "unknown"];
const VALID_STATUS: PetStatus[] = ["available", "adopted"];

// 列表:管理后台用
export async function GET(req: Request) {
  if (!checkAdminPassword(getAdminPasswordFromRequest(req))) {
    return NextResponse.json({ error: "管理密码不对" }, { status: 401 });
  }

  const { data, error } = await getSupabaseAdmin()
    .from("pets")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "读取失败" }, { status: 500 });
  }
  return NextResponse.json({ pets: data });
}

// 新增猫狗档案
export async function POST(req: Request) {
  if (!checkAdminPassword(getAdminPasswordFromRequest(req))) {
    return NextResponse.json({ error: "管理密码不对" }, { status: 401 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const species = body.species as Species;
  const gender = (body.gender as Gender) ?? "unknown";
  const status = (body.status as PetStatus) ?? "available";

  if (!name) {
    return NextResponse.json({ error: "请填写名字" }, { status: 400 });
  }
  if (!VALID_SPECIES.includes(species)) {
    return NextResponse.json({ error: "请选择猫或狗" }, { status: 400 });
  }

  const { error } = await getSupabaseAdmin().from("pets").insert({
    name,
    species,
    gender: VALID_GENDER.includes(gender) ? gender : "unknown",
    age: (body.age ?? "").trim(),
    health: (body.health ?? "").trim(),
    personality: (body.personality ?? "").trim(),
    adopt_requirements: (body.adopt_requirements ?? "").trim(),
    status: VALID_STATUS.includes(status) ? status : "available",
    photo_urls: Array.isArray(body.photo_urls) ? body.photo_urls : [],
  });

  if (error) {
    return NextResponse.json({ error: "保存失败" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
