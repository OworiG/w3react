import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import './css/index.css';
import './css/searchapp.css';

import Top from './topsection.jsx';
import Login from './login.jsx';
import Items from './Items.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import HelpUs from './help.jsx';
import { API_BASE_URL } from './api.js';

function AppRoutes() {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('ucu_user');
      const token = localStorage.getItem('ucu_token');
      return savedUser && token ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [sharedItems, setSharedItems] = useState([]);
  const [initialSearch, setInitialSearch] = useState(() => {
    return localStorage.getItem('ucu_pending_search') || '';
  });

  const fetchItems = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/items`);
      const data = await res.json();
      if (Array.isArray(data)) setSharedItems(data);
    } catch (err) {
      console.error('Failed to fetch items from API:', err);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const navigate = useNavigate();

  const handleLoginSuccess = (userData) => {
    localStorage.setItem('ucu_user', JSON.stringify(userData));
    setUser(userData);
    setInitialSearch(localStorage.getItem('ucu_pending_search') || '');
    fetchItems();
    if (userData.role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/student');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('ucu_token');
    localStorage.removeItem('ucu_user');
    localStorage.removeItem('ucu_pending_search');
    navigate('/login');
  };

  return (
    <div className="main-container">
      <Routes>
        <Route path="/" element={<Top />} />
        <Route path="/login" element={<Login loginIsSuccessfull={handleLoginSuccess} />} />

        <Route
          path="/student"
          element={
            user?.role === 'student' ? (
              <Items
                items={sharedItems}
                refreshItems={fetchItems}
                user={user}
                onLogout={handleLogout}
                initialSearch={initialSearch}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/admin"
          element={
            user?.role === 'admin' ? (
              <AdminDashboard
                items={sharedItems}
                refreshItems={fetchItems}
                user={user}
                onLogout={handleLogout}
                initialSearch={initialSearch}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="/help" element={<HelpUs />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
