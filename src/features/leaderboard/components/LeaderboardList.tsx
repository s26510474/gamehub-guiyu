import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../../lib/supabase/client'
import { GameId } from '../../../types'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Trophy, Medal, Star } from 'lucide-react'

interface LeaderboardEntry {
  id: string
  username: string
  best_score: number
  total_games: number
}

interface LeaderboardListProps {
  gameId: GameId
  limit?: number
}

export function LeaderboardList({ gameId, limit = 10 }: LeaderboardListProps) {
  const { data: entries, isLoading, error } = useQuery({
    queryKey: ['leaderboard', gameId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('leaderboards')
        .select('user_id, username, best_score, total_games')
        .eq('game_id', gameId)
        .order('best_score', { ascending: false })
        .limit(limit)

      if (error) throw error
      return data || []
    },
    staleTime: 60000, // 1 分鐘快取
  })

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">載入中...</p>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-destructive">載入排行榜失敗</p>
        </CardContent>
      </Card>
    )
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Trophy className="h-5 w-5 text-yellow-500" />
      case 2: return <Medal className="h-5 w-5 text-gray-400" />
      case 3: return <Star className="h-5 w-5 text-amber-600" />
      default: return <span className="text-muted-foreground">{rank}</span>
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">前 {limit} 名</CardTitle>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="text-center text-muted-foreground">暫無排行榜資料</p>
        ) : (
          <div className="space-y-3">
            {entries.map((entry, index) => (
              <div
                key={entry.user_id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  {getRankIcon(index + 1)}
                  <span className="font-medium truncate max-w-32">
                    {entry.username}
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-bold">{entry.best_score}</div>
                  <div className="text-xs text-muted-foreground">
                    {entry.total_games} 局
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}