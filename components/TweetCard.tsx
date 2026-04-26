'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface Tweet {
  id: string
  content: string
  user_id: string
  created_at: string
  username: string
  like_count: number
  is_liked: boolean
}

interface TweetCardProps {
  tweet: Tweet
  currentUserId: string
  onDeleted: () => void
  onLikeToggle: () => void
}

export default function TweetCard({
  tweet,
  currentUserId,
  onDeleted,
  onLikeToggle,
}: TweetCardProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [isLiking, setIsLiking] = useState(false)
  const [likeCount, setLikeCount] = useState(tweet.like_count)
  const [isLiked, setIsLiked] = useState(tweet.is_liked)

  const handleDelete = async () => {
    if (!window.confirm('ほんまに削除する？')) return

    setIsDeleting(true)
    try {
      const { error } = await supabase
        .from('tweets')
        .delete()
        .eq('id', tweet.id)
        .eq('user_id', currentUserId)

      if (error) throw error
      onDeleted()
    } catch (err) {
      console.error('削除エラー:', err)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleLike = async () => {
    setIsLiking(true)
    try {
      if (isLiked) {
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('user_id', currentUserId)
          .eq('tweet_id', tweet.id)

        if (error) throw error
        setLikeCount(likeCount - 1)
        setIsLiked(false)
      } else {
        const { error } = await supabase
          .from('likes')
          .insert([
            {
              user_id: currentUserId,
              tweet_id: tweet.id,
            },
          ])

        if (error) throw error
        setLikeCount(likeCount + 1)
        setIsLiked(true)
      }
      onLikeToggle()
    } catch (err) {
      console.error('いいねエラー:', err)
    } finally {
      setIsLiking(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'いま'
    if (diffMins < 60) return `${diffMins}分前`
    if (diffHours < 24) return `${diffHours}時間前`
    if (diffDays < 7) return `${diffDays}日前`
    return date.toLocaleDateString('ja-JP')
  }

  return (
    <div className="border-b border-gray-200 p-4 hover:bg-gray-50 transition cursor-pointer">
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-bold text-black">{tweet.username}</p>
              <p className="text-gray-500 text-sm">{formatDate(tweet.created_at)}</p>
            </div>
            {tweet.user_id === currentUserId && (
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="text-gray-500 hover:text-red-500 disabled:opacity-50"
              >
                {isDeleting ? '削除中...' : '削除'}
              </button>
            )}
          </div>

          <p className="text-black mt-2">{tweet.content}</p>

          <div className="flex gap-8 mt-3 text-gray-500 text-sm">
            <button
              onClick={handleLike}
              disabled={isLiking}
              className={`flex items-center gap-2 hover:text-red-500 disabled:opacity-50 ${
                isLiked ? 'text-red-500' : ''
              }`}
            >
              <span>{isLiking ? '...' : '❤'}</span>
              <span>{likeCount}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
