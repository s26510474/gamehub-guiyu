# 🎮 GameHub - 5款經典網頁遊戲平台

一個以 Supabase 為後端、Vite + React + TypeScript 前端架構的經典小遊戲平台，支援會員登入、成績排行榜與完整遊戲體驗。

## 🚀 功能特色

### 🎯 5款經典遊戲
- **貪食蛇** - 導向控制的經典街機遊戲
- **數獨** - 邏輯推理的數字謎題
- **記憶翻牌** - 測試記憶力的配對遊戲
- **打地鼠** - 反應速度考驗
- **錯位訊號** - 快速辨識並依指令操作

### 🔐 會員系統
- Email/Password 註冊登入
- Google OAuth 支援
- 訪客模式可玩
- 登入後自動合併訪客資料

### 🏆 排行榜與成績
- 5 款遊戲分別排行榜
- 成績自動保存
- 即時 Supabase Realtime 更新

## 🛠️ 技術棧

| 類別 | 技術 |
|------|------|
| 前端框架 | Vite 5 + React 18 + TypeScript |
| 樣式方案 | Tailwind CSS 3 |
| 後端 | Supabase (PostgreSQL + Auth + Realtime) |
| 狀態管理 | Zustand + React Query |
| 部署平台 | Vercel |

## 🚀 快速開始

### 本地開發
```bash
# 安裝依賴
npm install

# 啟動開發伺服器
npm run dev

# 開啟瀏覽器
http://localhost:5173
```

### 部署到 Vercel

#### 方法 1：GitHub 自動部署

1. 點擊下方按鈕：

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/git-import?repository-url=https://github.com/vercel/awesome-static-generator-example&team-id=&owner=guiyu&repo=gamehub&reset-git-config=true)

2. 連結你的 GitHub 帳號
3. 匯入此倉庫
4. 點擊「Deploy」

#### 方法 2：手動指令部署

```bash
# 安裝 Vercel CLI
npm install -g vercel

# 登入 Vercel
vercel login

# 部署
vercel
```

## 📋 環境變數

### 必要設定
在 Vercel Dashboard 設定以下環境變數：

```env
VITE_SUPABASE_URL=<你的 Supabase 專案 URL>
VITE_SUPABASE_ANON_KEY=<你的 Supabase anon key>
```

### 可選設定 (OAuth)
```env
VITE_GOOGLE_CLIENT_ID=<Google OAuth 客戶端 ID>
VITE_GITHUB_CLIENT_ID=<GitHub OAuth 客戶端 ID>
```

## 🏗️ 開發腳本

```bash
npm run dev          # 啟動開發伺服器
npm run build        # 建置生產版
npm run preview      # 預覽建置結果
npm run typecheck    # 類型檢查
npm run test         # 執行測試
```

## 📊 資料庫設計

### 主要資料表

| 表名 | 功能 |
|------|------|
| `profiles` | 使用者個人資料 |
| `game_scores` | 單局遊戲得分 |
| `leaderboards` | 各遊戲排行榜 |
| `game_history` | 完整遊玩歷史 |

## 🤝 授權

MIT License - 隨意使用、修改與分發

---

**Ready to play? Let's go! 🕹️**