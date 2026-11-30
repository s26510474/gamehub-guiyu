import { useUser } from '@clerk/clerk-react'
import { supabase } from '../lib/supabase/client'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'

export function ProfilePage() {
  const { user } = useUser()

  const { data: history, isLoading } = useQuery({
    queryKey: ['game-history', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('game_history')
        .select('*')
        .eq('user_id', user.id)
        .order('played_at', { ascending: false })

      if (error) throw error
      return data
    },
    enabled: !!user?.id,
  })

  if (!user) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              請先登入以查看個人資料
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>個人中心</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={user?.imageUrl} />
                <AvatarFallback>
                  {user?.firstName?.[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl font-bold">
                  {user?.firstName} {user?.lastName}
                </h2>
                <p className="text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="history" className="w-full">
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="history">遊玩歷史</TabsTrigger>
            <TabsTrigger value="achievements">成就</TabsTrigger>
          </TabsList>

          <TabsContent value="history">
            {isLoading ? (
              <p className="text-center text-muted-foreground">載入中...</p>
            ) : (
              <div className="space-y-3">
                {history?.length ? (
                  history.map((entry) => (
                    <Card key={entry.id}>
                      <CardContent className="pt-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium">{entry.game_id}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(entry.played_at).toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <span className="font-bold">{entry.score}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground">
                    暫無遊玩記錄
                  </p>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="achievements">
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  成就功能即將上線
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}