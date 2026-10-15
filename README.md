# 云云减脂 RPG

## 开发

```bash
npm install
cp .env.example .env.local   # 填入 Supabase 配置（可选，不配则仅本地存储）
npm run dev
```

## 云端同步（Supabase · 无登录）

1. [supabase.com](https://supabase.com) 新建项目
2. SQL Editor 执行 `supabase/schema.sql`
3. Settings → API 复制 URL 和 `anon` key 到 `.env.local`
4. Vercel 项目 Settings → Environment Variables 同样配置

已有项目升级同步版本控制时，先在 Supabase SQL Editor 执行 `supabase/migrations/20261015_add_revision.sql`，再部署前端。

打开网站即读写 `yunyun` 单用户数据，手机/电脑自动同步。

## 部署

- 生产：https://www.yunyun.space
- Vercel 连 GitHub `main` 自动部署

## Tab 结构

- **今日**：班次、饮食、打卡、急救包
- **情报**：GI 速查、食堂搭配器、抽屉清单、食材替换
- **档案**：状态卡、体重趋势、**执行说明书**（原文不变）
