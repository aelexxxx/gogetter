import ProgressDashboard from './components/ProgressDashboard'

export default function Progress() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Progress</p>
        <h1 className="text-3xl font-bold text-gray-900">Momentum & reflection insights</h1>
        <p className="text-gray-600 mt-2">See how your tasks and journaling habits compound over time.</p>
      </div>

      <ProgressDashboard />
    </div>
  )
}

