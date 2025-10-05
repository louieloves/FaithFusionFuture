import { Link } from 'wouter';

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <header className="bg-blue-600 text-white p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">Faith Fusion Youth</h1>
            <div className="text-sm">
              <span className="bg-green-500 px-2 py-1 rounded text-xs">DEV MODE</span>
            </div>
          </div>
        </header>
        
        <main className="p-4">
          <div className="bg-white rounded-lg shadow p-6 mb-4">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Welcome to Faith Fusion Youth! 🎉
            </h2>
            <p className="text-gray-600 mb-4">
              You're currently in development mode. Authentication is bypassed so you can focus on building the app features.
            </p>
            <p className="text-sm text-gray-500">
              Logged in as: <span className="font-medium">Dev User</span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Community Posts</h3>
              <p className="text-gray-600 text-sm mb-4">
                Share prayers, testimonies, shoutouts, and announcements with the community.
              </p>
              <Link href="/posts" className="text-blue-600 hover:underline text-sm font-medium">
                View Posts →
              </Link>
            </div>

            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Events</h3>
              <p className="text-gray-600 text-sm mb-4">
                Browse upcoming events and manage your RSVPs.
              </p>
              <Link href="/events" className="text-blue-600 hover:underline text-sm font-medium">
                View Events →
              </Link>
            </div>

            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Messages</h3>
              <p className="text-gray-600 text-sm mb-4">
                Connect with other members through direct and group messaging.
              </p>
              <Link href="/messages" className="text-blue-600 hover:underline text-sm font-medium">
                View Messages →
              </Link>
            </div>

            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Profile</h3>
              <p className="text-gray-600 text-sm mb-4">
                View and edit your profile, badges, and team settings.
              </p>
              <Link href="/profile" className="text-blue-600 hover:underline text-sm font-medium">
                View Profile →
              </Link>
            </div>
          </div>

          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> To re-enable authentication later, simply change <code className="bg-yellow-100 px-1 rounded">SKIP_AUTH = 'true'</code> to <code className="bg-yellow-100 px-1 rounded">SKIP_AUTH = 'false'</code> in <code className="bg-yellow-100 px-1 rounded">server/index.ts</code>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
