import Link from 'next/link'

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Navigate to Tasks, Journal, or Progress using the menu above.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <Link
            href="/tasks"
            className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Tasks</h2>
            <p className="text-gray-600">Manage your tasks and to-dos</p>
          </Link>
          <Link
            href="/journal"
            className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Journal</h2>
            <p className="text-gray-600">Write and reflect on your thoughts</p>
          </Link>
          <Link
            href="/progress"
            className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Progress</h2>
            <p className="text-gray-600">Track your progress and achievements</p>
          </Link>
        </div>
      </div>
    </div>
  )
}

