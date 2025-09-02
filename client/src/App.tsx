import React from 'react';
import { Router, Route, Redirect } from 'wouter';
import SignIn from './pages/SignIn';
import Register from './pages/Register';

function App() {
  return (
    <Router>
      <Route path="/">
        <Redirect to="/signin" />
      </Route>
      <Route path="/signin" component={SignIn} />
      <Route path="/register" component={Register} />
    </Router>
  );
}

export default App;