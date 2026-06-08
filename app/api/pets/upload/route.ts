import { NextResponse } from "next/server";
import { getSupabaseAdmin, PET_PHOTO_BUCKET } from "@/lib/supabase";
import { checkAdminPassword, getAdminPasswordFromRequest } from "@/lib/auth";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(req: Request) {
  if (!checkAdminPassword(getAdminPasswordFromRequest(req))) {
    return NextResponse.json({ error: "管理密码不对" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "没有收到图片" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: "只支持 jpg/png/webp/gif 图片" },
      { status: 400 }
    );
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "图片不能超过 5MB" }, { status: 400 });
  }

  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await getSupabaseAdmin().storage
    .from(PET_PHOTO_BUCKET)
    .upload(path, buffer, { contentType: file.type, upsert: false });

  if (error) {
    return NextResponse.json(
      { error: "上传失败,请确认已创建图片存储桶" },
      { status: 500 }
    );
  }

  const { data } = getSupabaseAdmin().storage
    .from(PET_PHOTO_BUCKET)
    .getPublicUrl(path);

  return NextResponse.json({ url: data.publicUrl });
}
