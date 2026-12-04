import { useState } from 'react';
import { Link } from 'react-router-dom';
import './css/main.css';
import backpic from './assets/imgs/bgimg.jpg';
import SearchApp from './searchapp.jsx';
import HelpUs from './help.jsx';
import Footer from './footer.jsx';
import Header from './header.jsx';
import './css/header.css';

function Top() {
  const [showModal, setShowModal] = useState(() => {
    const token = localStorage.getItem('ucu_token');
    return !token;
  });

  const handleCloseModal = () => {
    setShowModal(false);
  };

  return (
    <div className='top-content'>
      <img className='back-pic' src={backpic} alt="" />

      {showModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="login-modal">
            <div className="modal-header">
              <h2 id="modal-title">Welcome to UCUFL!</h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={handleCloseModal}
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p>
                Students and admins can log in here to claim or manage lost items.
              </p>
              <Link to="/login" className="modal-login-btn" onClick={handleCloseModal}>
                Log In
              </Link>
              <button
                type="button"
                className="modal-guest-btn"
                onClick={handleCloseModal}
              >
                Continue as Guest
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <Header />
      </div>

      <div className="main-content">
        <div className="top-middle">
          <p className="catch-phrase">
            We've created <strong> 1,000 </strong> happy losers!
          </p>
          <hr />
          <p className="main-slogan">
            UCUFL reunites campus friends with Lost & Found property
          </p>
        </div>
      </div>

      <div className='search-content'>
        <SearchApp />
        <Footer />
      </div>
    </div>
  );
}

export default Top;
