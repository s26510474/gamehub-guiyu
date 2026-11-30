-- GameHub 初始資料庫遷移
-- 創建：profiles, game_scores, leaderboards, game_history 表

-- 1. profiles 表 (使用者公開資料)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. game_scores 表 (單局成績，支援訪客模式)
create table game_scores (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete set null,
  session_id text, -- 訪客模式用
  game_id text not null, -- 'snake', 'sudoku', 'memory', 'whackamole', 'mismatched'
  score integer not null,
  metadata jsonb, -- 遊戲特有資料 (時間、關卡、連擊數等)
  created_at timestamptz default now()
);

-- 3. leaderboards 表 (每款遊戲排行榜)
create table leaderboards (
  id bigserial primary key,
  game_id text not null,
  user_id uuid references auth.users(id) on delete cascade,
  username text not null,
  best_score integer not null,
  total_games integer default 1,
  average_score decimal(10,2),
  best_metadata jsonb,
  updated_at timestamptz default now(),
  unique(game_id, user_id)
);

-- 4. game_history 表 (登入用戶的完整遊玩歷史)
create table game_history (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade,
  game_id text not null,
  score integer not null,
  duration_ms integer,
  metadata jsonb,
  played_at timestamptz default now()
);

-- ============================================
-- 索引設定
-- ============================================
create index idx_game_scores_user_game on game_scores(user_id, game_id);
create index idx_game_scores_session_game on game_scores(session_id, game_id);
create index idx_leaderboards_game_score on leaderboards(game_id, best_score desc);
create index idx_game_history_user_game on game_history(user_id, game_id, played_at desc);

-- ============================================
-- RLS (Row Level Security) 政策
-- ============================================
alter table profiles enable row level security;
alter table game_scores enable row level security;
alter table leaderboards enable row level security;
alter table game_history enable row level security;

-- 1. profiles 政策
create policy "Users manage own profile" on profiles
  for all using (auth.uid() = id);

-- 2. game_scores 政策 - 允許插入訪客分數，登入用戶只能看自己
create policy "Allow insert for anon/session" on game_scores
  for insert with check (true); -- 允許訪客模式插入

create policy "Authenticated users manage own scores" on game_scores
  for all using (auth.uid() = user_id);

create policy "Auth users read their own scores" on game_scores
  for select using (auth.uid() = user_id);

-- 3. leaderboards 政策 - 公開可讀
create policy "Public read leaderboards" on leaderboards
  for select using (true);

create policy "Users manage own leaderboard entry" on leaderboards
  for all using (auth.uid() = user_id);

create policy "Insert/update own leaderboard" on leaderboards
  for insert, update with check (auth.uid() = user_id);