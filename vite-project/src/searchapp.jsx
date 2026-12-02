import { useState } from 'react';
import './css/searchapp.css';
import magnifyIcon from './assets/icons/search.svg';
import VoicesearchIcon from './assets/icons/voice-search-icon.svg';
import { useNavigate } from 'react-router-dom';

function SearchApp() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      localStorage.setItem('ucu_pending_search', trimmed);
    } else {
      localStorage.removeItem('ucu_pending_search');
    }

    const savedUser = localStorage.getItem('ucu_user');
    const token = localStorage.getItem('ucu_token');
    if (savedUser && token) {
      try {
        const user = JSON.parse(savedUser);
        navigate(user.role === 'admin' ? '/admin' : '/student');
        return;
      } catch {
        // Fallback to login if stored user is invalid
      }
    }
    navigate('/login');
  };

  return (
    <div className="search-parent">
      <form className="area-search" onSubmit={handleSearch}>
        <input
          className="search-box"
          type="text"
          placeholder="Search lost items"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <button type="submit" className="search-button">
          <img className="search-icon" src={magnifyIcon} alt="Search" />
        </button>

        <button
          type="button"
          className="found-btn"
          onClick={() => navigate('/login')}
        >
          I've found something!
        </button>
      </form>
    </div>
  );
}

export default SearchApp;
