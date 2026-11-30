#!/bin/bash
# GameHub 自動化部署腳本

set -e

echo "🚀 開始部署 GameHub..."

# 1. 檢查必要環境變數
if [ ! -f .env.local ]; then
  echo "❌ 找不到 .env.local 檔案"
  echo "請先建立 .env.local 檔案並填入以下資訊："
  echo "  VITE_SUPABASE_URL=<你的 Supabase 專案 URL>"
  echo "  VITE_SUPABASE_ANON_KEY=<你的 Supabase anon key>"
  exit 1
fi

# 2. 確保依賴已安裝
if [ ! -d node_modules ]; then
  echo "📦 安裝依賴..."
  npm install
fi

# 3. 執行 TypeScript 型別檢查
echo "🔍 執行型別檢查..."
npm run typecheck

# 4. 建置專案
echo "🏗️ 建置專案..."
npm run build

# 5. 部署到 Vercel (如果已安裝 Vercel CLI)
if command -v vercel &> /dev/null; then
  echo "📤 部署到 Vercel..."
  vercel --cwd . --confirm
  echo "✅ 部署完成！"
  echo "請檢查 Vercel Dashboard 查看部署結果"
else
  echo "⚠️ 未安裝 Vercel CLI"
  echo "請執行以下指令安裝："
  echo "  npm install -g vercel"
  echo "然後手動執行：vercel --cwd $(pwd)"
fi

echo "🎉 GameHub 部署腳本完成！"