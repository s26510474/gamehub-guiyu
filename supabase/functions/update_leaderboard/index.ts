import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_ANON_KEY') ?? ''
)

serve(async (req) => {
  const { p_game_id, p_user_id, p_score } = await req.json()

  // 取得或建立使用者在該遊戲的排行榜記錄
  const { data: existing, error: findError } = await supabase
    .from('leaderboards')
    .select('*')
    .eq('game_id', p_game_id)
    .eq('user_id', p_user_id)
    .single()

  if (findError && findError.code !== 'PGRST116') {
    return new Response(JSON.stringify({ error: findError.message }), { status: 400 })
  }

  let newBestScore = p_score
  let newTotalGames = 1

  if (existing) {
    newBestScore = Math.max(existing.best_score, p_score)
    newTotalGames = existing.total_games + 1
  }

  // 更新或插入排行榜
  const { error: upsertError } = await supabase
    .from('leaderboards')
    .upsert({
      game_id: p_game_id,
      user_id: p_user_id,
      username: existing?.username || '匿名玩家',
      best_score: newBestScore,
      total_games: newTotalGames,
    }, { onConflict: 'id' })

  if (upsertError) {
    return new Response(JSON.stringify({ error: upsertError.message }), { status: 400 })
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})