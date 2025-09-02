import React from 'react';
import { Router, Route, Link } from 'wouter';
import SignIn from './pages/SignIn';
import Register from './pages/Register';

function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <header className="bg-blue-600 text-white p-4">
          <h1 className="text-xl font-bold text-center">Faith Fusion Youth</h1>
        </header>
        
        <main className="p-4">
          <div className="text-center py-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Welcome to Faith Fusion Youth App
            </h2>
            <p className="text-gray-600 mb-6">
              Connect, grow, and share your faith journey with the community.
            </p>
            
            <div className="space-y-3">
              <Link href="/signin">
                <button className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                  Sign In
                </button>
              </Link>
              <Link href="/register">
                <button className="w-full border border-blue-600 text-blue-600 py-3 px-4 rounded-lg font-medium hover:bg-blue-50 transition-colors">
                  Create Account
                </button>
              </Link>
            </div>
          </div>
          
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Features</h3>
            <div className="space-y-3">
              <div className="bg-gray-100 p-3 rounded-lg">
                <h4 className="font-medium text-gray-800">Community Feed</h4>
                <p className="text-sm text-gray-600">Share prayers, celebrations, and testimonies</p>
              </div>
              <div className="bg-gray-100 p-3 rounded-lg">
                <h4 className="font-medium text-gray-800">Events</h4>
                <p className="text-sm text-gray-600">Join youth group activities and events</p>
              </div>
              <div className="bg-gray-100 p-3 rounded-lg">
                <h4 className="font-medium text-gray-800">Messages</h4>
                <p className="text-sm text-gray-600">Connect with other youth group members</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Route path="/" component={Home} />
      <Route path="/signin" component={SignIn} />
      <Route path="/register" component={Register} />
    </Router>
  );
}

export default App;