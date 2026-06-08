import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { checkAdminPassword, getAdminPasswordFromRequest } from "@/lib/auth";
import type { Species, Gender, PetStatus } from "@/lib/types";

const VALID_SPECIES: Species[] = ["cat", "dog"];
const VALID_GENDER: Gender[] = ["male", "female", "unknown"];
const VALID_STATUS: PetStatus[] = ["available", "adopted"];

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!checkAdminPassword(getAdminPasswordFromRequest(req))) {
    return NextResponse.json({ error: "管理密码不对" }, { status: 401 });
  }

  const { id } = await params;
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  // 只更新传进来的字段,做白名单过滤
  const update: Record<string, unknown> = {};
  if (typeof body.name === "string") update.name = body.name.trim();
  if (VALID_SPECIES.includes(body.species)) update.species = body.species;
  if (VALID_GENDER.includes(body.gender)) update.gender = body.gender;
  if (typeof body.age === "string") update.age = body.age.trim();
  if (typeof body.health === "string") update.health = body.health.trim();
  if (typeof body.personality === "string")
    update.personality = body.personality.trim();
  if (typeof body.adopt_requirements === "string")
    update.adopt_requirements = body.adopt_requirements.trim();
  if (VALID_STATUS.includes(body.status)) update.status = body.status;
  if (Array.isArray(body.photo_urls)) update.photo_urls = body.photo_urls;

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "没有要更新的内容" }, { status: 400 });
  }

  const { error } = await getSupabaseAdmin().from("pets").update(update).eq("id", id);
  if (error) {
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!checkAdminPassword(getAdminPasswordFromRequest(req))) {
    return NextResponse.json({ error: "管理密码不对" }, { status: 401 });
  }

  const { id } = await params;
  const { error } = await getSupabaseAdmin().from("pets").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
