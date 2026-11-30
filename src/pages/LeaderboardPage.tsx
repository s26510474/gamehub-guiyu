import { useState } from 'react'
import { LeaderboardList } from '../features/leaderboard/components/LeaderboardList'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { GameId } from '../types'

const GAME_IDS: GameId[] = ['snake', 'sudoku', 'memory', 'whackamole', 'mismatched']

export function LeaderboardPage() {
  const [activeGame, setActiveGame] = useState<GameId>('snake')

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-center mb-8">排行榜</h1>

      <div className="max-w-2xl mx-auto">
        <Tabs value={activeGame} onValueChange={(v) => setActiveGame(v as GameId)} className="w-full">
          <TabsList className="grid grid-cols-5 mb-6">
            {GAME_IDS.map(gameId => (
              <TabsTrigger key={gameId} value={gameId} className="text-xs">
                {gameId}
              </TabsTrigger>
            ))}
          </TabsList>

          {GAME_IDS.map(gameId => (
            <TabsContent key={gameId} value={gameId}>
              <LeaderboardList gameId={gameId} limit={50} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  )
}