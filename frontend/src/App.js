import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.js';
import Dashboard from './pages/Dashboard.js';
import Orders from './pages/Orders.js';
import Moderation from './pages/Moderation.js';
import Users from './pages/Users.js';
import Settings from './pages/Settings.js';
import WebApp from './pages/WebApp.js';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* WebApp route for Telegram */}
          <Route path="/webapp" element={<WebApp />} />
          
          {/* Admin panel routes */}
          <Route path="/" element={
            <Layout>
              <Dashboard />
            </Layout>
          } />
          <Route path="/orders" element={
            <Layout>
              <Orders />
            </Layout>
          } />
          <Route path="/moderation" element={
            <Layout>
              <Moderation />
            </Layout>
          } />
          <Route path="/users" element={
            <Layout>
              <Users />
            </Layout>
          } />
          <Route path="/settings" element={
            <Layout>
              <Settings />
            </Layout>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;