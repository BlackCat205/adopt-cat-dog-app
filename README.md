# 动保领养·内容小站 🐱🐶

校园动保协会代领养内容协作工具。核心:协会同学一起攒热点、写点子,负责人挑出好的、配上猫狗档案、生成文案去抖音/小红书发,帮更多猫狗找到领养。

- **同学端** `/submit`:输入协会暗号 → 投热点(链接+点子)
- **管理端** `/admin`:输入管理密码 → 看热点池 + 管猫狗档案
- 手机网页,可"添加到主屏幕"当 App 用

---

## 跑起来需要做的 4 步(第一次配置)

### 第 1 步:注册 Supabase(免费,存数据用)

1. 打开 https://supabase.com ,用 GitHub 或邮箱注册登录
2. 点 **New Project**,起个名(如 `adopt-platform`),设一个数据库密码(自己记住即可),地区选离你近的(如 Singapore),等 1~2 分钟创建好

### 第 2 步:建数据表 + 图片存储桶

1. 左侧菜单进 **SQL Editor** → New query
2. 把项目里 `supabase-schema.sql` 的内容整段粘进去 → 点 **Run**(看到成功即可)
3. 左侧菜单进 **Storage** → New bucket → 名字填 **`pet-photos`** → 勾选 **Public bucket**(公开,这样照片能显示)→ 创建

### 第 3 步:填环境变量

1. 复制项目根目录的 `.env.local.example`,改名为 `.env.local`
2. 去 Supabase 左侧 **Project Settings → API**,复制这两个值填进去:
   - `Project URL` → 填到 `NEXT_PUBLIC_SUPABASE_URL`
   - `service_role` 密钥(在 Project API keys 里,点显示)→ 填到 `SUPABASE_SERVICE_ROLE_KEY`
3. 自己设定另外两个(别人不知道就行):
   - `CLUB_PASSCODE` = 协会暗号(告诉协会同学)
   - `ADMIN_PASSWORD` = 管理密码(只有你知道)

> ⚠️ `.env.local` 绝不要发给别人、不要传到网上。`service_role` 是最高权限密钥。

### 第 4 步:本地运行

```bash
npm install      # 第一次需要,装依赖
npm run dev      # 启动
```

- 自己电脑打开:http://localhost:3000
- 手机测试(需和电脑连同一个 WiFi):打开启动时显示的 `http://192.168.x.x:3000`

---

## 上线给同学用(部署到 Vercel,免费)

本地跑通后,想让同学随时能用,就部署到 Vercel:

1. 把代码传到 GitHub(新建一个仓库)
2. 打开 https://vercel.com ,用 GitHub 登录 → Import 这个仓库
3. 在 Vercel 的 **Settings → Environment Variables** 里,把 `.env.local` 里那 4 个变量也填一遍
4. Deploy,完成后会给你一个网址(如 `xxx.vercel.app`),把它发到协会群就能用了

> 部署涉及公开发布,建议第一次和负责人一起操作,或让我带你一步步做。

---

## 常见问题

- **照片传不上?** 检查第 2 步的 `pet-photos` 桶是否建了、是否勾了 Public。
- **打开慢、转圈久?** Supabase 免费版 7 天没人用会"休眠",第一次访问要等约 30 秒唤醒,之后就快了。平时有人用就不会休眠。
- **同学说暗号不对?** 确认告诉他们的暗号和 `CLUB_PASSCODE` 一致(注意大小写)。

---

## 技术栈

Next.js 16 + TypeScript + Tailwind CSS v4 + Supabase。详细约定见 `CLAUDE.md`。

## 验证命令

```bash
npx tsc --noEmit   # 类型检查
npm run build      # 构建
```
