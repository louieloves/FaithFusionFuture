import React, { useState } from 'react';
import { Link } from 'wouter';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement sign-in logic
    console.log('Sign in attempt:', { email, password });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <header className="bg-blue-600 text-white p-4">
          <h1 className="text-xl font-bold text-center">Faith Fusion Youth</h1>
        </header>
        
        <main className="p-4">
          <div className="py-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
              Sign In
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Sign In
              </button>
            </form>
            
            <p className="text-center text-gray-600 mt-4">
              Don't have an account?{' '}
              <Link href="/register" className="text-blue-600 hover:underline">
                Create Account
              </Link>
            </p>
            
            <Link href="/" className="block text-center text-gray-500 hover:text-gray-700 mt-4">
              ← Back to Home
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}