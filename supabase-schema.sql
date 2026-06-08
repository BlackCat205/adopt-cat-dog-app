-- 在 Supabase 控制台 → SQL Editor 里,把这整段粘贴进去,点 Run。
-- 会创建两张表:hotspots(热点池)、pets(猫狗档案)。

-- 启用 uuid 生成
create extension if not exists "pgcrypto";

-- 热点投稿池
create table if not exists hotspots (
  id uuid primary key default gen_random_uuid(),
  platform text not null,           -- douyin / xiaohongshu / other
  source_url text default '',       -- 同学粘贴的链接
  title text not null,              -- 热点名/描述
  idea text default '',             -- 同学写的点子
  submitter text default '匿名同学', -- 投稿同学昵称
  status text not null default 'new', -- new / picked / archived
  created_at timestamptz not null default now()
);

-- 猫狗档案库
create table if not exists pets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  species text not null,            -- cat / dog
  gender text not null default 'unknown', -- male / female / unknown
  age text default '',
  health text default '',
  personality text default '',
  adopt_requirements text default '',
  status text not null default 'available', -- available / adopted
  photo_urls text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 授权 service_role 读写这两张表。
-- 新版 Supabase 的 service_role 不会自动获得 SQL Editor 建表的权限,
-- 必须显式 GRANT,否则后端用 service_role key 会报 "permission denied for table"。
grant select, insert, update, delete on table hotspots to service_role;
grant select, insert, update, delete on table pets to service_role;

-- 说明:本项目所有读写都通过后端 API 用 service_role 密钥进行,
-- 不开放前端直连,因此这里不需要配置 RLS 行级安全策略。
