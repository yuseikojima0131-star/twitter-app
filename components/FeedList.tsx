'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import TweetCard from './TweetCard'

interface Tweet {
  id: string
  content: string
  user_id: string
  created_at: string
  username: string
  like_count: number
  is_liked: boolean
}

interface FeedListProps {
  refreshTrigger: number
  currentUserId: string
}

export default function FeedList({ refreshTrigger, currentUserId }: FeedListProps) {
  const [tweets, setTweets] = useState<Tweet[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTweets = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('tweets')
        .select(
          `
          id,
          content,
          user_id,
          created_at,
          users!tweets_user_id_fkey(username),
          likes(count)
        `
        )
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      const tweetsWithLikes = await Promise.all(
        (data || []).map(async (tweet: any) => {
          const { count: likeCount } = await supabase
            .from('likes')
            .select('*', { count: 'exact' })
            .eq('tweet_id', tweet.id)

          const { data: userLikes } = await supabase
            .from('likes')
            .select('*')
            .eq('tweet_id', tweet.id)
            .eq('user_id', currentUserId)

          return {
            id: tweet.id,
            content: tweet.content,
            user_id: tweet.user_id,
            created_at: tweet.created_at,
            username: tweet.users.username,
            like_count: likeCount || 0,
            is_liked: (userLikes || []).length > 0,
          }
        })
      )

      setTweets(tweetsWithLikes)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'つぶやきの読み込みに失敗したで')
      console.error('フィード取得エラー:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTweets()
  }, [refreshTrigger, currentUserId])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 text-red-500">
        {error}
      </div>
    )
  }

  return (
    <div>
      {tweets.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <p>つぶやきがまだないけん、つぶやいてみてや</p>
        </div>
      ) : (
        tweets.map((tweet) => (
          <TweetCard
            key={tweet.id}
            tweet={tweet}
            currentUserId={currentUserId}
            onDeleted={() => fetchTweets()}
            onLikeToggle={() => fetchTweets()}
          />
        ))
      )}
    </div>
  )
}
