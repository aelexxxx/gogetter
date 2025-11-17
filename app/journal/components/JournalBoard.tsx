'use client'

import { useEffect, useMemo, useState } from 'react'
import { JournalEntry, supabase } from '@/lib/supabase'

type MoodOption = {
  value: string
  label: string
  color: string
  description: string
}

const MOODS: MoodOption[] = [
  { value: 'excited', label: 'Excited', color: 'bg-orange-100 text-orange-800', description: 'Energised & inspired' },
  { value: 'happy', label: 'Happy', color: 'bg-yellow-100 text-yellow-800', description: 'Positive & grateful' },
  { value: 'neutral', label: 'Neutral', color: 'bg-gray-100 text-gray-800', description: 'Calm & steady' },
  { value: 'thoughtful', label: 'Thoughtful', color: 'bg-blue-100 text-blue-800', description: 'Reflective & focused' },
  { value: 'tired', label: 'Tired', color: 'bg-purple-100 text-purple-800', description: 'Drained or low energy' },
]

export default function JournalBoard() {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [mood, setMood] = useState<string>('neutral')
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchEntries()
  }, [])

  const fetchEntries = async () => {
    setIsLoading(true)
    setError(null)

    const { data, error } = await supabase
      .from('journal_entries')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error(error)
      setError('Unable to load your journal right now.')
    } else {
      setEntries(data ?? [])
    }

    setIsLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return

    setIsSaving(true)
    setError(null)

    const payload = {
      title: title.trim(),
      content: content.trim(),
      mood,
      tags: null,
    }

    const { data, error } = await supabase.from('journal_entries').insert([payload]).select().single()

    if (error) {
      console.error(error)
      setError('Unable to save entry. Please try again.')
    } else if (data) {
      setEntries([data, ...entries])
      setTitle('')
      setContent('')
      setMood('neutral')
    }

    setIsSaving(false)
  }

  const moodStats = useMemo(() => {
    const stats: Record<string, number> = {}
    MOODS.forEach((m) => (stats[m.value] = 0))
    entries.forEach((entry) => {
      stats[entry.mood] = (stats[entry.mood] ?? 0) + 1
    })
    return stats
  }, [entries])

  const recentEntries = entries.slice(0, 20)

  return (
    <div className="space-y-8">
      <section className="bg-white rounded-2xl shadow p-6 md:p-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm font-semibold tracking-wide uppercase text-blue-600">Daily reflection</p>
            <h2 className="text-2xl font-bold text-gray-900 mt-1">Capture how today felt</h2>
            <p className="text-gray-500 mt-1">Add thoughts, wins, and lessons learned.</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Entries logged</p>
            <p className="text-3xl font-bold text-gray-900">{entries.length}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title or highlight"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What happened today? What are you grateful for? Any lessons?"
            rows={4}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Mood</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {MOODS.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => setMood(option.value)}
                  className={`rounded-xl border px-3 py-2 text-left transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    mood === option.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className={`text-sm font-semibold ${mood === option.value ? 'text-blue-700' : 'text-gray-900'}`}>
                    {option.label}
                  </p>
                  <p className="text-xs text-gray-500">{option.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            {error ? <p className="text-sm text-red-600">{error}</p> : <span />}
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : 'Save entry'}
            </button>
          </div>
        </form>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="bg-white rounded-2xl shadow p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Recent entries</p>
              <h2 className="text-xl font-bold text-gray-900">Your reflections</h2>
            </div>
            <button onClick={fetchEntries} className="text-sm text-blue-600 hover:text-blue-800">
              Refresh
            </button>
          </div>

          {isLoading ? (
            <p className="text-gray-500">Loading entries...</p>
          ) : recentEntries.length === 0 ? (
            <p className="text-gray-500">No entries yet. Start by writing your first reflection above.</p>
          ) : (
            <ul className="space-y-4">
              {recentEntries.map((entry) => {
                const moodOption = MOODS.find((m) => m.value === entry.mood)
                return (
                  <li key={entry.id} className="rounded-2xl border border-gray-100 p-4 hover:border-gray-200">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase text-gray-500">
                          {new Date(entry.created_at).toLocaleDateString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                        <h3 className="text-lg font-semibold text-gray-900">{entry.title}</h3>
                      </div>
                      {moodOption && <span className={`px-3 py-1 rounded-full text-xs font-medium ${moodOption.color}`}>{moodOption.label}</span>}
                    </div>
                    <p className="mt-3 text-gray-700 whitespace-pre-wrap">{entry.content}</p>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Mood snapshot</p>
          <h2 className="text-xl font-bold text-gray-900 mt-1">Emotional trends</h2>

          <div className="mt-6 space-y-4">
            {MOODS.map((option) => {
              const count = moodStats[option.value] || 0
              const percentage = entries.length ? Math.round((count / entries.length) * 100) : 0
              return (
                <div key={option.value}>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <p className="font-medium text-gray-800">{option.label}</p>
                    <p>
                      {count} • {percentage}%
                    </p>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${option.value === mood ? 'bg-blue-500' : 'bg-gray-300'}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-8 rounded-2xl border border-dashed border-gray-200 p-4 text-sm text-gray-600">
            <p className="font-medium text-gray-900">Tip</p>
            <p>Check in daily to spot patterns. Small daily notes compound into big self-awareness wins.</p>
          </div>
        </div>
      </section>
    </div>
  )
}

