import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Services from './pages/Services';
import Profile from './pages/Profile';
import Sidebar from './components/Sidebar';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  const setAuthToken = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  const ProtectedLayout = ({ children }) => (
    <div className="app-layout">
      <Sidebar logout={logout} />
      <main className="main-content">
        {children}
      </main>
    </div>
  );

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!token ? <Login setAuthToken={setAuthToken} /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!token ? <Register /> : <Navigate to="/dashboard" />} />
        
        <Route path="/dashboard" element={token ? <ProtectedLayout><Dashboard token={token} logout={logout} /></ProtectedLayout> : <Navigate to="/login" />} />
        <Route path="/transactions" element={token ? <ProtectedLayout><Transactions token={token} /></ProtectedLayout> : <Navigate to="/login" />} />
        <Route path="/services" element={token ? <ProtectedLayout><Services token={token} /></ProtectedLayout> : <Navigate to="/login" />} />
        <Route path="/profile" element={token ? <ProtectedLayout><Profile token={token} /></ProtectedLayout> : <Navigate to="/login" />} />
        
        <Route path="*" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
      </Routes>
    </Router>
  );
}

export default App;
