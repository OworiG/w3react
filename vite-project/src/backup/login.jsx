import React, { useState } from 'react';
import ucuLogo from './assets/ucu_logo.png';
import './css/login.css';
import Header from './header';
import Footer from './footer';

function Login({ loginIsSuccessfull }) {
  const [isSignUp, setIsSignUp] = useState(false); // Toggle between Sign In & Student Sign Up
  const [role, setRole] = useState('student'); // 'student' or 'admin'
  
  // Form Fields
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // UI States
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const resetForm = () => {
    setFullName('');
    setIdentifier('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setSuccessMsg('');
  };

  const handleRoleSwitch = (selectedRole) => {
    setRole(selectedRole);
    resetForm();
  };

  const handleModeSwitch = () => {
    const nextIsSignUp = !isSignUp;
    setIsSignUp(nextIsSignUp);
    // Always enforce 'student' role when entering Sign Up mode
    if (nextIsSignUp) {
      setRole('student');
    }
    resetForm();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Basic shared validation
    if (!identifier.trim() || !password.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!isSignUp && role === 'admin' && !identifier.includes('@')) {
      setError('Please enter a valid staff email address.');
      return;
    }

    // Student Sign Up validation
    if (isSignUp) {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setError('Please enter a valid email address for notifications.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      // Replace with actual Student Sign Up API call
      const newStudentData = {
        role: 'student',
        fullName,
        identifier,
        email,
      };
      console.log('Registering student:', newStudentData);
      
      setSuccessMsg('Student account created successfully! You can now sign in.');
      setIsSignUp(false);
      setPassword('');
      setConfirmPassword('');
      return;
    }

    // Replace with actual Login API call
    if (loginIsSuccessfull) {
      loginIsSuccessfull({ role, identifier });
    } else {
      alert(`Success! Logged in as ${role.toUpperCase()} (${identifier})`);
    }
  };

  return (
    <div>
      <Header />
      <div className="login-page">
        <div className="login-card">
          <div className="login-header">
            <img src={ucuLogo} alt="University Logo" className="login-logo" />
            <h2>{isSignUp ? 'Student Registration' : 'Welcome Back'}</h2>
            <p>
              {isSignUp
                ? 'Create a student account to report or claim lost items at UCU'
                : 'Sign in to report, claim, or manage your items'}
            </p>
          </div>

          {/* Role Selector Tabs (Only shown during Login) */}
          {!isSignUp && (
            <div className="role-tabs">
              <button
                type="button"
                className={`role-tab ${role === 'student' ? 'active' : ''}`}
                onClick={() => handleRoleSwitch('student')}
              >
                Student Login
              </button>
              <button
                type="button"
                className={`role-tab ${role === 'admin' ? 'active' : ''}`}
                onClick={() => handleRoleSwitch('admin')}
              >
                Admin Login
              </button>
            </div>
          )}

          {/* Error & Success Alerts */}
          {error && <div className="login-error">{error}</div>}
          {successMsg && (
            <div
              style={{
                background: '#dcfce7',
                color: '#166534',
                padding: '10px',
                borderRadius: '6px',
                marginBottom: '15px',
                fontSize: '0.9rem',
              }}
            >
              {successMsg}
            </div>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="login-form">
            {/* Full Name (Student Sign Up Only) */}
            {isSignUp && (
              <div className="form-group">
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="e.g., Jane Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            )}

            {/* Primary Identifier (Student Reg No or Admin Email) */}
            <div className="form-group">
              <label htmlFor="identifier">
                {isSignUp || role === 'student'
                  ? 'Student Access / Reg Number'
                  : 'Admin Email Address'}
              </label>
              <input
                id="identifier"
                type={isSignUp || role === 'student' ? 'text' : 'email'}
                placeholder={
                  isSignUp || role === 'student'
                    ? 'e.g., A12345 or S21B23/001'
                    : 'admin@ucu.ac.ug'
                }
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>

            {/* Student Email (Student Sign Up Only) */}
            {isSignUp && (
              <div className="form-group">
                <label htmlFor="email">University or Personal Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="e.g., jane.doe@students.ucu.ac.ug"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            )}

            {/* Password */}
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={isSignUp ? 'Create a password (min. 6 chars)' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {/* Confirm Password (Student Sign Up Only) */}
            {isSignUp && (
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            )}

            {/* Remember Me / Forgot Password (Login Only) */}
            {!isSignUp && (
              <div className="form-options">
                <label className="remember-me">
                  <input type="checkbox" /> Remember me
                </label>
                <a href="#forgot-password" className="forgot-link">
                  Forgot password?
                </a>
              </div>
            )}

            <button type="submit" className="login-submit-btn">
              {isSignUp
                ? 'Create Student Account'
                : `Sign In as ${role === 'student' ? 'Student' : 'Admin'}`}
            </button>
          </form>

          {/* Toggle Sign In / Student Sign Up Link */}
          <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem' }}>
            {isSignUp ? 'Already have an account? ' : 'New student? '}
            <button
              type="button"
              onClick={handleModeSwitch}
              style={{
                background: 'none',
                border: 'none',
                color: '#0056b3',
                fontWeight: '600',
                cursor: 'pointer',
                textDecoration: 'underline',
                padding: 0,
              }}
            >
              {isSignUp ? 'Sign In' : 'Create Student Account'}
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Login;
