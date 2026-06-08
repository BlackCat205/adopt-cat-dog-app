import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import {
  checkClubPasscode,
  checkAdminPassword,
  getPasscodeFromRequest,
  getAdminPasswordFromRequest,
} from "@/lib/auth";
import type { Platform } from "@/lib/types";

const VALID_PLATFORMS: Platform[] = ["douyin", "xiaohongshu", "other"];

// 同学投稿:需要协会暗号
export async function POST(req: Request) {
  if (!checkClubPasscode(getPasscodeFromRequest(req))) {
    return NextResponse.json({ error: "协会暗号不对哦~" }, { status: 401 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const platform = body.platform as Platform;
  const title = (body.title ?? "").trim();
  const idea = (body.idea ?? "").trim();
  const source_url = (body.source_url ?? "").trim();
  const submitter = (body.submitter ?? "").trim();

  if (!VALID_PLATFORMS.includes(platform)) {
    return NextResponse.json({ error: "请选择平台" }, { status: 400 });
  }
  if (!title) {
    return NextResponse.json({ error: "请填写热点名称" }, { status: 400 });
  }
  if (!idea && !source_url) {
    return NextResponse.json(
      { error: "链接和点子至少填一个" },
      { status: 400 }
    );
  }

  const { error } = await getSupabaseAdmin().from("hotspots").insert({
    platform,
    title,
    idea,
    source_url,
    submitter: submitter || "匿名同学",
    status: "new",
  });

  if (error) {
    return NextResponse.json({ error: "保存失败,请稍后再试" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

// 管理员拉取热点列表:需要管理密码
export async function GET(req: Request) {
  if (!checkAdminPassword(getAdminPasswordFromRequest(req))) {
    return NextResponse.json({ error: "管理密码不对" }, { status: 401 });
  }

  const { data, error } = await getSupabaseAdmin()
    .from("hotspots")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "读取失败" }, { status: 500 });
  }

  return NextResponse.json({ hotspots: data });
}
