import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

// 懒加载:第一次真正用到时才读环境变量并创建客户端。
// 避免在构建/导入阶段因缺少 env 而报错。
// 仅在服务端(API 路由)使用。service_role 拥有完整权限,绝不可暴露给浏览器。
export function getSupabaseAdmin(): SupabaseClient {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "缺少 Supabase 环境变量,请检查 .env.local 中的 NEXT_PUBLIC_SUPABASE_URL 和 SUPABASE_SERVICE_ROLE_KEY"
    );
  }

  client = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });
  return client;
}

export const PET_PHOTO_BUCKET = "pet-photos";
