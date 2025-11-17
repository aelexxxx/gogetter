import JournalBoard from './components/JournalBoard'

export default function Journal() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Journal</p>
        <h1 className="text-3xl font-bold text-gray-900">Daily reflections & insights</h1>
        <p className="text-gray-600 mt-2">Capture your thoughts, track your mood, and spot patterns over time.</p>
      </div>

      <JournalBoard />
    </div>
  )
}

