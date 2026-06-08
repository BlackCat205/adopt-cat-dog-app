# 校园动保领养内容协作平台 —— 项目规范

## 这个项目是什么
帮校园动保协会给猫狗找领养的内容协作工具。核心是**众包热点池**:协会同学刷抖音/小红书看到好热点 → 一键投稿+写点子 → 管理员(林莉婷)在后台挑出好的 → 配上猫狗档案 → 生成文案 → 复制去各平台发。

一句话:**同学们帮攒热点和点子,管理员挑出好的,选一只猫狗,套着热点写文案,复制去发。**

## 明确不做(避免做白工)
- ❌ 不做自动发布到抖音/小红书(平台无开放发布接口,只能"生成→复制→手动粘贴")
- ❌ 不做自动爬取全网热点(无公开 API 且违规,改为同学众包投稿)
- ❌ 不做视频特效合成(那是剪映/抖音的事)
- ❌ 不做微信小程序(太重太贵,做手机网页 PWA)

## 技术栈
- Next.js 16 (App Router) + TypeScript + React 19
- Tailwind CSS v4
- Supabase(PostgreSQL 数据 + Storage 图片)免费版
- 部署:Vercel 免费版

## 目录结构约定
```
app/
  page.tsx              # 首页(两个入口)
  submit/page.tsx       # 同学投稿页(移动端优先)
  admin/page.tsx        # 管理后台(需管理密码)
  api/                  # 后端路由,所有写操作经此校验
lib/
  supabase.ts           # Supabase 客户端
  auth.ts               # 暗号/密码校验
components/             # 复用 UI 组件
public/                 # PWA manifest、图标
```

## 命名约定
- 文件/目录:小写中划线(kebab-case),如 `hotspot-card.tsx`
- 组件:PascalCase;变量/函数:camelCase
- 数据库表/字段:snake_case(已定:hotspots、pets 两表)

## 安全纪律(红线)
- **协会暗号、管理密码、Supabase service key 只放环境变量**(`.env.local`),绝不进代码、不进 git、不进日志
- 所有数据写操作走 `app/api/` 后端路由,在服务端校验暗号/密码;前端不直连数据库做写入
- `.env.local` 已在 .gitignore;提供 `.env.local.example` 作模板(只含占位符)

## 验证命令(改完必跑)
```bash
npx tsc --noEmit      # 类型检查
npm run build         # 构建,应无报错
npm run dev           # 本地起服务,localhost:3000
```
移动端测试:手机与电脑同局域网,手机浏览器访问 `电脑IP:3000`。

## 协作约定
- 默认中文沟通,代码/命令/变量用英文
- 大改动前先在 Plan Mode 出方案确认
- 涉及部署到生产、git push 等公开操作,先问再做
