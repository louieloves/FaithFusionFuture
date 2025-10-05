import { Router, Route, Redirect } from 'wouter';
import Dashboard from './pages/Dashboard';
import SignIn from './pages/SignIn';
import Register from './pages/Register';

function App() {
  return (
    <Router>
      <Route path="/" component={Dashboard} />
      <Route path="/signin" component={SignIn} />
      <Route path="/register" component={Register} />
      
      {/* Placeholder routes for future features */}
      <Route path="/posts">
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold">Community Posts</h1>
          <p className="text-gray-600 mt-2">Coming soon! This is where you'll see all community posts.</p>
        </div>
      </Route>
      <Route path="/events">
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold">Events</h1>
          <p className="text-gray-600 mt-2">Coming soon! This is where you'll manage events and RSVPs.</p>
        </div>
      </Route>
      <Route path="/messages">
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold">Messages</h1>
          <p className="text-gray-600 mt-2">Coming soon! This is where you'll chat with other members.</p>
        </div>
      </Route>
      <Route path="/profile">
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold">Profile</h1>
          <p className="text-gray-600 mt-2">Coming soon! This is where you'll manage your profile.</p>
        </div>
      </Route>
    </Router>
  );
}

export default App;