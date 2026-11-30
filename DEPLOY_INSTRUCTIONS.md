# 手動部署指南

## 方案 1：Vercel 網站介面部署

1. 登入 https://vercel.com
2. 點擊右上角的 "New Project"
3. 選擇 "Import Project"
4. 點擊 "Upload Project"
5. 選擇整個 `gamehub` 資料夾
6. 點擊 "Deploy"

## 方案 2：Vercel CLI 部署

```bash
# 安裝 Vercel CLI
npm install -g vercel@latest

# 登入 Vercel
vercel login

# 進入專案資料夾
cd /Users/guiyu/gamehub

# 部署
vercel
```

## 部署後的網址格式

部署成功後，你會得到一個永久網址：
`https://gamehub-<隨機代碼>.vercel.app`

## 設定環境變數

部署完成後，在 Vercel Dashboard:
1. 前往你的專案 → Settings → Environment Variables
2. 設定以下變數:
   - `VITE_SUPABASE_URL` = 你的 Supabase 專案 URL
   - `VITE_SUPABASE_ANON_KEY` = 你的 Supabase anon key

## 開發模式

```bash
# 本地開發
npm install
npm run dev
```