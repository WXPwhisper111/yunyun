# 云云减脂 RPG

夜班护士单用户减脂计划（Mobile-First · React + Vite + Tailwind）

## 开发

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
npm run preview
```

## 部署

### Vercel（境外，国内常需翻墙）

已部署：https://yunyun-xn3c.vercel.app/

### Gitee Pages（国内直连推荐）

1. 在 [Gitee](https://gitee.com) 新建**公开**仓库，仓库名建议为 `yunyun`（需实名认证才能开通 Pages）。
2. 在本机执行（把 `你的用户名` 换成 Gitee 用户名）：

```bash
npm run deploy:gitee -- 你的用户名 yunyun
```

3. 打开仓库 → **服务** → **Gitee Pages** → 部署：
   - 分支：`gh-pages`
   - 目录：`/`
4. 访问：`https://你的用户名.gitee.io/yunyun/`

> 每次更新代码后，重新执行第 2 步，再到 Pages 页点一次「更新」即可。
