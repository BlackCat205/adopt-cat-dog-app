import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { checkAdminPassword, getAdminPasswordFromRequest } from "@/lib/auth";
import type { HotspotStatus } from "@/lib/types";

const VALID_STATUS: HotspotStatus[] = ["new", "picked", "archived"];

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

  const status = body.status as HotspotStatus;
  if (!VALID_STATUS.includes(status)) {
    return NextResponse.json({ error: "状态值无效" }, { status: 400 });
  }

  const { error } = await getSupabaseAdmin()
    .from("hotspots")
    .update({ status })
    .eq("id", id);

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
  const { error } = await getSupabaseAdmin().from("hotspots").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
