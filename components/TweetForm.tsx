'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface TweetFormProps {
  onTweetCreated: () => void
  userId: string
}

export default function TweetForm({ onTweetCreated, userId }: TweetFormProps) {
  const [content, setContent] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!content.trim()) {
      setError('つぶやきを入力してや')
      return
    }

    if (content.length > 280) {
      setError('280文字以内で入力してな')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const { error: insertError } = await supabase
        .from('tweets')
        .insert([
          {
            user_id: userId,
            content: content.trim(),
          },
        ])

      if (insertError) throw insertError

      setContent('')
      onTweetCreated()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生したで')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border-b border-gray-200 p-4">
      <div className="space-y-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="何か言いたいことはあるけ？"
          maxLength={280}
          className="w-full text-xl outline-none resize-none"
          rows={3}
        />

        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-500">
            {content.length}/280
          </div>
          <button
            type="submit"
            disabled={isLoading || !content.trim()}
            className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-bold py-2 px-6 rounded-full"
          >
            {isLoading ? 'つぶやき中...' : 'つぶやく'}
          </button>
        </div>

        {error && (
          <div className="text-red-500 text-sm">
            {error}
          </div>
        )}
      </div>
    </form>
  )
}
