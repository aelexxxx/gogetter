'use client'

import { useEffect, useMemo, useState } from 'react'
import { JournalEntry, Task, supabase } from '@/lib/supabase'

const formatter = new Intl.DateTimeFormat(undefined, { weekday: 'short' })

const startOfDay = (date: Date) => {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

const dateKey = (date: Date) => startOfDay(date).toISOString().split('T')[0]

export default function ProgressDashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    const [tasksResponse, entriesResponse] = await Promise.all([
      supabase.from('tasks').select('*'),
      supabase.from('journal_entries').select('*'),
    ])

    if (!tasksResponse.error && tasksResponse.data) {
      setTasks(tasksResponse.data)
    } else if (tasksResponse.error) {
      console.error('Error loading tasks', tasksResponse.error)
    }

    if (!entriesResponse.error && entriesResponse.data) {
      setEntries(entriesResponse.data)
    } else if (entriesResponse.error) {
      console.error('Error loading journal entries', entriesResponse.error)
    }

    setLoading(false)
  }

  const stats = useMemo(() => {
    const totalTasks = tasks.length
    const completedTasks = tasks.filter((task) => task.completed).length
    const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0

    const entriesThisWeek = entries.filter((entry) => {
      const entryDate = new Date(entry.created_at)
      const now = new Date()
      const diffInDays = (now.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24)
      return diffInDays <= 7
    })

    const streak = (() => {
      const daysWithEntries = new Set(entries.map((entry) => dateKey(new Date(entry.created_at))))
      let count = 0
      const today = startOfDay(new Date())
      while (daysWithEntries.has(dateKey(today))) {
        count += 1
        today.setDate(today.getDate() - 1)
      }
      return count
    })()

    const moodTrend = (() => {
      const moodCounts: Record<string, number> = {}
      entries.forEach((entry) => {
        moodCounts[entry.mood] = (moodCounts[entry.mood] ?? 0) + 1
      })
      const sorted = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])
      return sorted.slice(0, 2)
    })()

    const lastUpdated = tasks
      .filter((task) => task.completed)
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())[0]?.updated_at

    return {
      totalTasks,
      completedTasks,
      completionRate,
      entriesThisWeek: entriesThisWeek.length,
      streak,
      dominantMood: moodTrend.length ? moodTrend[0][0] : null,
      secondaryMood: moodTrend.length > 1 ? moodTrend[1][0] : null,
      lastCompleted: lastUpdated,
    }
  }, [entries, tasks])

  const weeklyTrend = useMemo(() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const day = startOfDay(new Date())
      day.setDate(day.getDate() - i)
      days.push(day)
    }

    return days.map((day) => {
      const key = dateKey(day)
      const tasksCompleted = tasks.filter(
        (task) => task.completed && dateKey(new Date(task.updated_at)) === key
      ).length
      const journalEntries = entries.filter((entry) => dateKey(new Date(entry.created_at)) === key).length

      return {
        label: formatter.format(day),
        tasksCompleted,
        journalEntries,
      }
    })
  }, [entries, tasks])

  const maxValue = Math.max(
    ...weeklyTrend.map((day) => Math.max(day.tasksCompleted, day.journalEntries)),
    1
  )

  const highlights = [
    {
      title: 'Momentum check',
      value: `${stats.completionRate}%`,
      detail: `${stats.completedTasks}/${stats.totalTasks} tasks complete`,
    },
    {
      title: 'Reflection cadence',
      value: `${stats.entriesThisWeek} entries`,
      detail: 'Last 7 days',
    },
    {
      title: 'Writing streak',
      value: stats.streak ? `${stats.streak} days` : 'Start today',
      detail: stats.streak ? 'Keep it going!' : 'Log an entry to begin',
    },
  ]

  return (
    <div className="space-y-8">
      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {highlights.map((item) => (
          <div key={item.title} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">{item.title}</p>
            <p className="mt-4 text-3xl font-bold text-gray-900">{item.value}</p>
            <p className="mt-1 text-sm text-gray-500">{item.detail}</p>
          </div>
        ))}
        <div className="rounded-2xl border border-gray-100 bg-gradient-to-br from-indigo-500 to-blue-500 p-6 text-white shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-white/70">Mood signal</p>
          <p className="mt-4 text-2xl font-bold capitalize">
            {stats.dominantMood ? stats.dominantMood : 'Need more data'}
          </p>
          {stats.secondaryMood && (
            <p className="text-sm text-white/80 mt-1">Secondary: {stats.secondaryMood}</p>
          )}
          {stats.lastCompleted && (
            <p className="mt-6 text-sm text-white/80">
              Last task completed {new Date(stats.lastCompleted).toLocaleString()}
            </p>
          )}
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow p-6">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Weekly trend</p>
            <h2 className="text-xl font-bold text-gray-900">Consistency overview</h2>
          </div>
          <button
            onClick={loadData}
            className="inline-flex items-center rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading stats...</p>
        ) : (
          <>
            <div className="grid grid-cols-7 gap-4 h-48">
              {weeklyTrend.map((day) => (
                <div key={day.label} className="flex flex-col justify-end text-center text-sm text-gray-600">
                  <div className="flex flex-col justify-end gap-2 h-full">
                    <div className="flex flex-col justify-end gap-1 h-32">
                      <div
                        className="mx-auto w-10 rounded-full bg-blue-500 transition-all"
                        style={{ height: `${(day.tasksCompleted / maxValue) * 100}%` }}
                        title={`${day.tasksCompleted} tasks`}
                      />
                      <div
                        className="mx-auto w-10 rounded-full bg-purple-400 transition-all"
                        style={{ height: `${(day.journalEntries / maxValue) * 100}%` }}
                        title={`${day.journalEntries} entries`}
                      />
                    </div>
                    <p className="font-semibold">{day.label}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <span className="h-2 w-6 rounded-full bg-blue-500" />
                Tasks completed
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-6 rounded-full bg-purple-400" />
                Journal entries
              </div>
            </div>
          </>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Recent wins</p>
          <h2 className="text-xl font-bold text-gray-900 mt-1">Tasks completed</h2>
          <ul className="mt-4 space-y-3">
            {tasks
              .filter((task) => task.completed)
              .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
              .slice(0, 5)
              .map((task) => (
                <li key={task.id} className="rounded-xl border border-gray-100 p-4">
                  <p className="font-medium text-gray-900">{task.title}</p>
                  <p className="text-sm text-gray-500">
                    Completed {new Date(task.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </p>
                </li>
              ))}
            {!tasks.filter((task) => task.completed).length && (
              <p className="text-gray-500 text-sm">Complete a task to see it logged here.</p>
            )}
          </ul>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow">
          <p className="text-sm font-semibold uppercase tracking-wide text-purple-600">Insights</p>
          <h2 className="text-xl font-bold text-gray-900 mt-1">Reflection highlights</h2>
          <ul className="mt-4 space-y-3">
            {entries.slice(0, 5).map((entry) => (
              <li key={entry.id} className="rounded-xl border border-gray-100 p-4">
                <p className="text-xs uppercase text-gray-500">
                  {new Date(entry.created_at).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                </p>
                <p className="font-semibold text-gray-900">{entry.title}</p>
                <p className="text-sm text-gray-600 whitespace-pre-line">{entry.content}</p>
              </li>
            ))}
            {!entries.length && <p className="text-gray-500 text-sm">Journal entries will appear here.</p>}
          </ul>
        </div>
      </section>
    </div>
  )
}

