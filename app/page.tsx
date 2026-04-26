'use client'

import { useState, useEffect } from 'react'
import TweetForm from '@/components/TweetForm'
import FeedList from '@/components/FeedList'
import { supabase } from '@/lib/supabase'

export default function Home() {
  const [userId, setUserId] = useState<string | null>(null)
  const [username, setUsername] = useState<string | null>(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initUser = async () => {
      const storedUserId = localStorage.getItem('userId')
      const storedUsername = localStorage.getItem('username')

      if (storedUserId && storedUsername) {
        setUserId(storedUserId)
        setUsername(storedUsername)
      } else {
        const newUserId = 'user_' + Date.now()
        const newUsername = 'ユーザー_' + Math.random().toString(36).substring(7)

        localStorage.setItem('userId', newUserId)
        localStorage.setItem('username', newUsername)

        setUserId(newUserId)
        setUsername(newUsername)

        const { error } = await supabase.from('users').insert([
          {
            id: newUserId,
            username: newUsername,
            email: `${newUserId}@twitter-app.local`,
          },
        ])

        if (error && error.code !== '23505') {
          console.error('ユーザー作成エラー:', error)
        }
      }

      setIsLoading(false)
    }

    initUser()
  }, [])

  const handleTweetCreated = () => {
    setRefreshTrigger((prev) => prev + 1)
  }

  if (isLoading || !userId) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-white">
      <div className="w-full max-w-2xl mx-auto border-l border-r border-gray-200">
        <header className="sticky top-0 bg-white bg-opacity-80 backdrop-blur z-10 border-b border-gray-200 p-4">
          <h1 className="text-2xl font-bold text-black">ツイッター風アプリ</h1>
          <p className="text-sm text-gray-500">ようこそ、{username}さん</p>
        </header>

        <TweetForm userId={userId} onTweetCreated={handleTweetCreated} />
        <FeedList refreshTrigger={refreshTrigger} currentUserId={userId} />
      </div>
    </div>
  )
}
