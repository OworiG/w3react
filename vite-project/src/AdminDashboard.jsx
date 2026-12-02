import React, { useState, useEffect, useRef } from 'react';
import { SAMPLE_ITEMS } from './Items.jsx';
import './css/Items.css';
import Footer from './footer.jsx';
import { API_BASE_URL } from './api.js';

import imgCharger from './assets/lostItems/charger.jpeg';

const INITIAL_ADMIN_ITEMS = [
  ...SAMPLE_ITEMS,
  {
    id: 4,
    title: 'HP Laptop Backpack',
    description: 'Navy blue backpack containing two notebooks and a calculator.',
    location: 'Main Library',
    date: '2026-11-26',
    status: 'Claim Pending',
    claimedBy: 'S23B13/042',
    claimProof: 'Has a small Uganda Christian University sticker inside the front zip and a silver Casio fx-991EX.',
    image: imgCharger,
  },
];

function AdminDashboard({
  items = INITIAL_ADMIN_ITEMS,
  setItems,
  refreshItems,
  user,
  onLogout,
  initialSearch = '',
}) {
  const [localItems, setLocalItems] = useState(items);
  const currentItems = Array.isArray(items) ? items : localItems;
  const updateItems = setItems || setLocalItems;

  // User Management State
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [userStatusFilter, setUserStatusFilter] = useState('All');
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  // Add New User Form State
  const [newUserIdentifier, setNewUserIdentifier] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('password123');
  const [newUserRole, setNewUserRole] = useState('Student');

  // Dashboard Tabs: 'all' | 'pending-claims' | 'lost-reports' | 'resolved' | 'users'
  const [activeTab, setActiveTab] = useState('all');

  // Filter & Search States (Inventory - Initialized with initialSearch from SearchApp)
  const [inputValue, setInputValue] = useState(
    initialSearch || localStorage.getItem('ucu_pending_search') || ''
  );
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedDate, setSelectedDate] = useState('');

  // Sync pending search query once applied and clear from localStorage
  useEffect(() => {
    const pending = initialSearch || localStorage.getItem('ucu_pending_search');
    if (pending) {
      setInputValue(pending);
      localStorage.removeItem('ucu_pending_search');
    }
  }, [initialSearch]);

  // Modals & Notifications
  const [selectedItem, setSelectedItem] = useState(null);
  const [showLogModal, setShowLogModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Log New Found Item Form State
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemLocation, setNewItemLocation] = useState('Main Library');
  const [newItemDate, setNewItemDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [newItemFile, setNewItemFile] = useState(null);
  const [newItemImagePreview, setNewItemImagePreview] = useState(null);
  const [newItemImageName, setNewItemImageName] = useState('');
  const [imageError, setImageError] = useState('');
  const fileInputRef = useRef(null);

  const adminId = user?.identifier || 'Admin / Security Desk';

  const triggerToast = (message) => {
    setToastMsg(message);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/users`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsers(data);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  useEffect(() => {
    fetchUsers();
    if (refreshItems) {
      refreshItems();
    }
  }, []);

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('ucu_token');
      window.location.reload();
    }
  };

  // Close modals on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
        closeLogModal();
        closeAddUserModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Admin Summary Metrics
  const availableCount = currentItems.filter(
    (i) => i.status === 'Available'
  ).length;
  const pendingClaimsCount = currentItems.filter(
    (i) => i.status === 'Claim Pending'
  ).length;
  const lostReportsCount = currentItems.filter(
    (i) => i.status === 'Lost Report'
  ).length;
  const resolvedCount = currentItems.filter(
    (i) => i.status === 'Claimed / Returned'
  ).length;

  const locations = ['All', ...new Set(currentItems.map((item) => item.location))];

  // Combine tab view, search, location, status, and date filters
  const filteredItems = currentItems.filter((item) => {
    if (activeTab === 'pending-claims' && item.status !== 'Claim Pending') {
      return false;
    }
    if (activeTab === 'lost-reports' && item.status !== 'Lost Report') {
      return false;
    }
    if (activeTab === 'resolved' && item.status !== 'Claimed / Returned') {
      return false;
    }

    const query = inputValue.trim().toLowerCase();
    const matchesSearch =
      item.title?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query) ||
      item.claimedBy?.toLowerCase().includes(query) ||
      item.reportedBy?.toLowerCase().includes(query);

    const matchesLocation =
      selectedLocation === 'All' || item.location === selectedLocation;
    const matchesStatus =
      selectedStatus === 'All' || item.status === selectedStatus;
    const matchesDate = selectedDate === '' || item.date === selectedDate;

    return matchesSearch && matchesLocation && matchesStatus && matchesDate;
  });

  // Filtered Users List
  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    const matchesQuery =
      u.identifier?.toLowerCase().includes(q) ||
      u.fullName?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q);
    const matchesRole = userRoleFilter === 'All' || u.role === userRoleFilter;
    const matchesStatus =
      userStatusFilter === 'All' || u.status === userStatusFilter;
    return matchesQuery && matchesRole && matchesStatus;
  });

  const handleResetFilters = () => {
    setInputValue('');
    setSelectedLocation('All');
    setSelectedStatus('All');
    setSelectedDate('');
    localStorage.removeItem('ucu_pending_search');
  };

  // Image Upload Handling
  const handleImageChange = (e) => {
    setImageError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setImageError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }

    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setImageError('Image is too large. Please upload a file smaller than 5MB.');
      return;
    }

    setNewItemFile(file);
    setNewItemImageName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewItemImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setNewItemFile(null);
    setNewItemImagePreview(null);
    setNewItemImageName('');
    setImageError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const closeLogModal = () => {
    setShowLogModal(false);
    setNewItemTitle('');
    setNewItemDesc('');
    setNewItemLocation('Main Library');
    setNewItemDate(new Date().toISOString().split('T')[0]);
    handleRemoveImage();
  };

  const closeAddUserModal = () => {
    setShowAddUserModal(false);
    setNewUserIdentifier('');
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPassword('password123');
    setNewUserRole('Student');
  };

  // Admin Actions - Inventory (Connected to Express API)
  const handleLogFoundItem = async (e) => {
    e.preventDefault();
    if (!newItemTitle.trim() || !newItemDesc.trim()) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', newItemTitle.trim());
      formData.append('description', newItemDesc.trim());
      formData.append('location', newItemLocation);
      formData.append('date', newItemDate);
      formData.append('status', 'Available');
      formData.append('reportedBy', adminId);
      if (newItemFile) {
        formData.append('image', newItemFile);
      }

      const res = await fetch(`${API_BASE_URL}/items`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error('Failed to log found item');
      }

      const savedItem = await res.json();
      if (refreshItems) {
        await refreshItems();
      } else {
        updateItems((prev) => [savedItem, ...prev]);
      }

      closeLogModal();
      triggerToast(`"${savedItem.title}" has been logged and published for students.`);
    } catch (err) {
      console.error(err);
      triggerToast('Error logging item. Please check your server connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveClaim = async (itemId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/items/${itemId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve' }),
      });

      if (!res.ok) throw new Error('Failed to approve claim');

      if (refreshItems) {
        await refreshItems();
      } else {
        updateItems((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? { ...item, status: 'Claimed / Returned' }
              : item
          )
        );
      }
      setSelectedItem(null);
      triggerToast('Claim approved! Item marked as Returned to owner.');
    } catch (err) {
      console.error(err);
      triggerToast('Failed to approve claim.');
    }
  };

  const handleRejectClaim = async (itemId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/items/${itemId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reject' }),
      });

      if (!res.ok) throw new Error('Failed to reject claim');

      if (refreshItems) {
        await refreshItems();
      } else {
        updateItems((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  status: 'Available',
                  claimedBy: null,
                  claimProof: null,
                }
              : item
          )
        );
      }
      setSelectedItem(null);
      triggerToast('Claim rejected. Item is back to Available status.');
    } catch (err) {
      console.error(err);
      triggerToast('Failed to reject claim.');
    }
  };

  const handleMarkLostItemFound = async (itemId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/items/${itemId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark-found' }),
      });

      if (!res.ok) throw new Error('Failed to update lost report');

      if (refreshItems) {
        await refreshItems();
      } else {
        updateItems((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  status: 'Available',
                  claimedBy: null,
                  title: item.title.replace(' (Lost Report)', ''),
                }
              : item
          )
        );
      }
      setSelectedItem(null);
      triggerToast('Lost report updated to Available Found Item.');
    } catch (err) {
      console.error(err);
      triggerToast('Failed to mark item as found.');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this record permanently?')) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/items/${itemId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete item');

      if (refreshItems) {
        await refreshItems();
      } else {
        updateItems((prev) => prev.filter((item) => item.id !== itemId));
      }
      setSelectedItem(null);
      triggerToast('Item record removed from the system.');
    } catch (err) {
      console.error(err);
      triggerToast('Failed to delete item record.');
    }
  };

  // Admin Actions - User Management (Connected to Express API)
  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    if (!newUserIdentifier.trim() || !newUserName.trim() || !newUserEmail.trim()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: newUserIdentifier.trim().toUpperCase(),
          fullName: newUserName.trim(),
          email: newUserEmail.trim().toLowerCase(),
          password: newUserPassword || 'password123',
          role: newUserRole,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        triggerToast(data.error || 'Could not create user account.');
        return;
      }

      await fetchUsers();
      closeAddUserModal();
      triggerToast(`Account created for ${newUserName.trim()} (${newUserIdentifier.trim().toUpperCase()}).`);
    } catch (err) {
      console.error(err);
      triggerToast('Server error while creating user account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/users/${userId}/status`, {
        method: 'PUT',
      });

      if (!res.ok) throw new Error('Failed to toggle user status');

      await fetchUsers();
      triggerToast('User account status updated.');
    } catch (err) {
      console.error(err);
      triggerToast('Failed to update user status.');
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    try {
      const res = await fetch(`${API_BASE_URL}/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      });

      if (!res.ok) throw new Error('Failed to update role');

      await fetchUsers();
      triggerToast('User role updated.');
    } catch (err) {
      console.error(err);
      triggerToast('Failed to update user role.');
    }
  };

  const handleDeleteUser = async (userId, identifier) => {
    if (!window.confirm(`Remove user account ${identifier}?`)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to remove user');

      await fetchUsers();
      triggerToast(`User ${identifier} removed.`);
    } catch (err) {
      console.error(err);
      triggerToast('Failed to delete user.');
    }
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Available':
      case 'Active':
        return { background: '#dcfce7', color: '#166534' };
      case 'Claim Pending':
        return { background: '#fef3c7', color: '#92400e' };
      case 'Lost Report':
        return { background: '#dbeafe', color: '#1e40af' };
      case 'Suspended':
        return { background: '#fee2e2', color: '#991b1b' };
      case 'Claimed / Returned':
        return { background: '#f1f5f9', color: '#475569' };
      default:
        return { background: '#e2e8f0', color: '#1e293b' };
    }
  };

  return (
    <div className="dashboard-wrapper">
      {/* Admin Header Banner */}
      <section
        className="dashboard-banner"
        style={{
          padding: '20px',
          background: '#0f172a',
          color: '#f8fafc',
          borderBottom: '1px solid #1e293b',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '15px',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                background: '#2563eb',
                padding: '3px 8px',
                borderRadius: '4px',
                fontWeight: '600',
              }}
            >
              UCU Student Affairs & Security Portal
            </span>
            <h1 style={{ margin: '6px 0 0', fontSize: '1.5rem' }}>
              Lost & Found Admin Dashboard
            </h1>
            <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
              Logged in as <strong>{adminId}</strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setShowAddUserModal(true)}
              style={{
                padding: '10px 16px',
                background: '#2563eb',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              + Add User
            </button>

            <button
              type="button"
              onClick={() => setShowLogModal(true)}
              style={{
                padding: '10px 16px',
                background: '#16a34a',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              + Log Found Item
            </button>

            <button
              type="button"
              onClick={handleLogoutClick}
              style={{
                padding: '10px 16px',
                background: '#dc2626',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              Logout
            </button>
          </div>
        </div>

        {/* Admin Summary Cards */}
        <div
          style={{
            maxWidth: '1200px',
            margin: '20px auto 0',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '15px',
          }}
        >
          <div
            style={{
              background: '#1e293b',
              padding: '14px 18px',
              borderRadius: '8px',
              border: '1px solid #334155',
            }}
          >
            <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              Pending Verification
            </span>
            <h3 style={{ margin: '4px 0 0', fontSize: '1.5rem', color: '#fbbf24' }}>
              {pendingClaimsCount}
            </h3>
          </div>

          <div
            style={{
              background: '#1e293b',
              padding: '14px 18px',
              borderRadius: '8px',
              border: '1px solid #334155',
            }}
          >
            <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              Unclaimed Found Items
            </span>
            <h3 style={{ margin: '4px 0 0', fontSize: '1.5rem', color: '#4ade80' }}>
              {availableCount}
            </h3>
          </div>

          <div
            style={{
              background: '#1e293b',
              padding: '14px 18px',
              borderRadius: '8px',
              border: '1px solid #334155',
            }}
          >
            <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              Student Lost Reports
            </span>
            <h3 style={{ margin: '4px 0 0', fontSize: '1.5rem', color: '#60a5fa' }}>
              {lostReportsCount}
            </h3>
          </div>

          <div
            style={{
              background: '#1e293b',
              padding: '14px 18px',
              borderRadius: '8px',
              border: '1px solid #334155',
            }}
          >
            <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              Returned / Resolved
            </span>
            <h3 style={{ margin: '4px 0 0', fontSize: '1.5rem', color: '#cbd5e1' }}>
              {resolvedCount}
            </h3>
          </div>

          <div
            style={{
              background: '#1e293b',
              padding: '14px 18px',
              borderRadius: '8px',
              border: '1px solid #334155',
            }}
          >
            <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              Registered Users
            </span>
            <h3 style={{ margin: '4px 0 0', fontSize: '1.5rem', color: '#a78bfa' }}>
              {users.length}
            </h3>
          </div>
        </div>
      </section>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          style={{
            maxWidth: '1200px',
            margin: '15px auto 0',
            padding: '12px 16px',
            background: '#dcfce7',
            color: '#166534',
            borderRadius: '6px',
            fontWeight: '500',
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Admin Queue & Management Tabs */}
      <div
        style={{
          maxWidth: '1200px',
          margin: '20px auto 0',
          padding: '0 20px',
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        {[
          { key: 'all', label: `All Inventory (${currentItems.length})` },
          { key: 'pending-claims', label: `Claims to Verify (${pendingClaimsCount})` },
          { key: 'lost-reports', label: `Student Lost Reports (${lostReportsCount})` },
          { key: 'resolved', label: `Returned History (${resolvedCount})` },
          { key: 'users', label: `User Management (${users.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              background: activeTab === tab.key ? '#0f172a' : '#fff',
              color: activeTab === tab.key ? '#fff' : '#1e293b',
              cursor: 'pointer',
              fontWeight: activeTab === tab.key ? '600' : '400',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CONDITIONAL VIEW: USER MANAGEMENT vs INVENTORY MANAGEMENT */}
      {activeTab === 'users' ? (
        <div
          style={{
            maxWidth: '1200px',
            margin: '20px auto 40px',
            padding: '0 20px',
          }}
        >
          {/* User Controls Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px',
              background: '#f8fafc',
              padding: '14px 16px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
            }}
          >
            <input
              type="text"
              placeholder="Search by Student/Staff ID, full name, or UCU email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              style={{
                flex: '1',
                minWidth: '240px',
                padding: '9px 12px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
              }}
            />

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  background: '#fff',
                }}
              >
                <option value="All">All Roles</option>
                <option value="Student">Student</option>
                <option value="Security / Desk Staff">Security / Desk Staff</option>
                <option value="Admin">Admin</option>
              </select>

              <select
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  background: '#fff',
                }}
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
              </select>

              <button
                type="button"
                onClick={() => setShowAddUserModal(true)}
                style={{
                  padding: '9px 14px',
                  background: '#0f172a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600',
                }}
              >
                + Register User
              </button>
            </div>
          </div>

          {/* Users Table */}
          {filteredUsers.length > 0 ? (
            <div
              style={{
                overflowX: 'auto',
                background: '#fff',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
              }}
            >
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  textAlign: 'left',
                  fontSize: '0.92rem',
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: '#f8fafc',
                      borderBottom: '1px solid #e2e8f0',
                      color: '#475569',
                    }}
                  >
                    <th style={{ padding: '12px 16px' }}>ID / Reg Number</th>
                    <th style={{ padding: '12px 16px' }}>Name & Email</th>
                    <th style={{ padding: '12px 16px' }}>Role</th>
                    <th style={{ padding: '12px 16px' }}>Claims</th>
                    <th style={{ padding: '12px 16px' }}>Status</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>
                      Account Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const badgeStyle = getStatusBadgeStyle(u.status);
                    return (
                      <tr
                        key={u.id}
                        style={{ borderBottom: '1px solid #f1f5f9' }}
                      >
                        <td
                          style={{
                            padding: '12px 16px',
                            fontWeight: '600',
                            color: '#0f172a',
                          }}
                        >
                          {u.identifier}
                          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                            Joined {u.joinedDate}
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: '600', color: '#1e293b' }}>
                            {u.fullName}
                          </div>
                          <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                            {u.email}
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            style={{
                              padding: '5px 8px',
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              fontSize: '0.84rem',
                              background: '#f8fafc',
                            }}
                          >
                            <option value="Student">Student</option>
                            <option value="Security / Desk Staff">
                              Security / Desk Staff
                            </option>
                            <option value="Admin">Admin</option>
                          </select>
                        </td>
                        <td style={{ padding: '12px 16px', color: '#334155' }}>
                          {u.claimsCount ?? 0}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span
                            style={{
                              ...badgeStyle,
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '0.78rem',
                              fontWeight: '600',
                            }}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td
                          style={{
                            padding: '12px 16px',
                            textAlign: 'right',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleUserStatus(u.id)}
                            style={{
                              padding: '6px 10px',
                              marginRight: '8px',
                              background:
                                u.status === 'Active' ? '#fef3c7' : '#dcfce7',
                              color:
                                u.status === 'Active' ? '#92400e' : '#166534',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontWeight: '600',
                              fontSize: '0.8rem',
                            }}
                          >
                            {u.status === 'Active' ? 'Suspend' : 'Activate'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id, u.identifier)}
                            style={{
                              padding: '6px 10px',
                              background: '#fee2e2',
                              color: '#991b1b',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontWeight: '600',
                              fontSize: '0.8rem',
                            }}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="no-results">No users match your search or filter.</p>
          )}
        </div>
      ) : (
        <>
          {/* Search & Filters (Inventory) */}
          <div className="controls-container">
            <div className="search-div">
              <input
                className="search-bar"
                placeholder="Search by item name, description, or Student ID..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
            </div>

            <div className="filter-div">
              <select
                className="location-select"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === 'All' ? 'All Locations' : loc}
                  </option>
                ))}
              </select>

              <select
                className="location-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Claim Pending">Claim Pending</option>
                <option value="Lost Report">Lost Report</option>
                <option value="Claimed / Returned">Claimed / Returned</option>
              </select>

              <input
                type="date"
                className="date-input"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />

              {(inputValue ||
                selectedLocation !== 'All' ||
                selectedStatus !== 'All' ||
                selectedDate) && (
                <button
                  type="button"
                  className="reset-btn"
                  onClick={handleResetFilters}
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Inventory Management Table */}
          <div
            style={{
              maxWidth: '1200px',
              margin: '10px auto 40px',
              padding: '0 20px',
            }}
          >
            {filteredItems.length > 0 ? (
              <div
                style={{
                  overflowX: 'auto',
                  background: '#fff',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    textAlign: 'left',
                    fontSize: '0.92rem',
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        background: '#f8fafc',
                        borderBottom: '1px solid #e2e8f0',
                        color: '#475569',
                      }}
                    >
                      <th style={{ padding: '12px 16px' }}>Item</th>
                      <th style={{ padding: '12px 16px' }}>Location</th>
                      <th style={{ padding: '12px 16px' }}>Date</th>
                      <th style={{ padding: '12px 16px' }}>Status</th>
                      <th style={{ padding: '12px 16px' }}>Claimant / Reporter</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => {
                      const badgeStyle = getStatusBadgeStyle(item.status);
                      return (
                        <tr
                          key={item.id}
                          style={{ borderBottom: '1px solid #f1f5f9' }}
                        >
                          <td style={{ padding: '12px 16px' }}>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                              }}
                            >
                              <img
                                src={item.image || imgCharger}
                                alt={item.title}
                                style={{
                                  width: '44px',
                                  height: '44px',
                                  objectFit: 'cover',
                                  borderRadius: '6px',
                                  border: '1px solid #e2e8f0',
                                }}
                              />
                              <div>
                                <div style={{ fontWeight: '600', color: '#0f172a' }}>
                                  {item.title}
                                </div>
                                <div
                                  style={{
                                    fontSize: '0.8rem',
                                    color: '#64748b',
                                    maxWidth: '280px',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {item.description}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '12px 16px' }}>{item.location}</td>
                          <td style={{ padding: '12px 16px' }}>{item.date}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span
                              style={{
                                ...badgeStyle,
                                padding: '4px 10px',
                                borderRadius: '999px',
                                fontSize: '0.78rem',
                                fontWeight: '600',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px', color: '#334155' }}>
                            {item.claimedBy || item.reportedBy || '—'}
                          </td>
                          <td
                            style={{
                              padding: '12px 16px',
                              textAlign: 'right',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedItem(item)}
                              style={{
                                padding: '6px 12px',
                                background:
                                  item.status === 'Claim Pending'
                                    ? '#2563eb'
                                    : '#f1f5f9',
                                color:
                                  item.status === 'Claim Pending'
                                    ? '#fff'
                                    : '#0f172a',
                                border: '1px solid #cbd5e1',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '0.82rem',
                              }}
                            >
                              {item.status === 'Claim Pending'
                                ? 'Review Claim'
                                : 'Manage'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="no-results">No items match the current admin filter.</p>
            )}
          </div>
        </>
      )}

      {/* Admin Item Review & Verification Modal */}
      {selectedItem && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '520px',
              maxHeight: '88vh',
              overflowY: 'auto',
              textAlign: 'left',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <h2 style={{ margin: 0 }}>{selectedItem.title}</h2>
              <span
                style={{
                  ...getStatusBadgeStyle(selectedItem.status),
                  padding: '4px 10px',
                  borderRadius: '999px',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                }}
              >
                {selectedItem.status}
              </span>
            </div>

            <img
              src={selectedItem.image || imgCharger}
              alt={selectedItem.title}
              style={{
                width: '100%',
                maxHeight: '220px',
                objectFit: 'contain',
                background: '#f8fafc',
                borderRadius: '6px',
                marginBottom: '12px',
              }}
            />

            <p style={{ margin: '6px 0' }}>
              <strong>Description:</strong> {selectedItem.description}
            </p>
            <p style={{ margin: '6px 0' }}>
              <strong>Location:</strong> {selectedItem.location}
            </p>
            <p style={{ margin: '6px 0' }}>
              <strong>Date Logged:</strong> {selectedItem.date}
            </p>
            {selectedItem.reportedBy && (
              <p style={{ margin: '6px 0' }}>
                <strong>Logged / Reported By:</strong> {selectedItem.reportedBy}
              </p>
            )}

            {/* Verification Box for Pending Claims */}
            {selectedItem.status === 'Claim Pending' && (
              <div
                style={{
                  marginTop: '14px',
                  padding: '12px',
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  borderRadius: '8px',
                }}
              >
                <p style={{ margin: '0 0 6px', fontWeight: '700', color: '#92400e' }}>
                  Claim Verification Details
                </p>
                <p style={{ margin: '0 0 6px', fontSize: '0.9rem' }}>
                  <strong>Student ID:</strong> {selectedItem.claimedBy}
                </p>
                <p style={{ margin: '0 0 12px', fontSize: '0.9rem' }}>
                  <strong>Submitted Proof:</strong>{' '}
                  {selectedItem.claimProof || 'No written proof provided.'}
                </p>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => handleApproveClaim(selectedItem.id)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      background: '#16a34a',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: '600',
                    }}
                  >
                    Approve & Hand Over
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRejectClaim(selectedItem.id)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      background: '#dc2626',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: '600',
                    }}
                  >
                    Reject Claim
                  </button>
                </div>
              </div>
            )}

            {/* Action for Student Lost Reports */}
            {selectedItem.status === 'Lost Report' && (
              <div
                style={{
                  marginTop: '14px',
                  padding: '12px',
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  borderRadius: '8px',
                }}
              >
                <p style={{ margin: '0 0 10px', fontSize: '0.9rem', color: '#1e40af' }}>
                  Reported missing by <strong>{selectedItem.claimedBy}</strong>. If
                  this item has been turned in to the desk, convert it to an
                  available item:
                </p>
                <button
                  type="button"
                  onClick={() => handleMarkLostItemFound(selectedItem.id)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    background: '#2563eb',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  Mark as Found & Available
                </button>
              </div>
            )}

            {/* Footer Actions */}
            <div
              style={{
                marginTop: '16px',
                paddingTop: '12px',
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <button
                type="button"
                onClick={() => handleDeleteItem(selectedItem.id)}
                style={{
                  padding: '8px 14px',
                  background: '#fee2e2',
                  color: '#991b1b',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600',
                }}
              >
                Delete Record
              </button>

              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                style={{
                  padding: '8px 16px',
                  background: '#e2e8f0',
                  color: '#1e293b',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={closeAddUserModal}
          style={{
            padding: '16px',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '450px',
              width: '100%',
              padding: 0,
              overflow: 'hidden',
              textAlign: 'left',
            }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
                Register New User Account
              </h2>
              <button
                type="button"
                onClick={closeAddUserModal}
                aria-label="Close modal"
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1.25rem',
                  cursor: 'pointer',
                  color: '#64748b',
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit}>
              <div
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    Student Reg No. / Staff ID
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., S24B13/105 or STAFF-209"
                    value={newUserIdentifier}
                    onChange={(e) => setNewUserIdentifier(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Kato Emmanuel"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    University Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g., emmanuel.kato@students.ucu.ac.ug"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    Temporary Password
                  </label>
                  <input
                    type="text"
                    required
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    System Role
                  </label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                    }}
                  >
                    <option value="Student">Student</option>
                    <option value="Security / Desk Staff">
                      Security / Desk Staff
                    </option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>

              <div
                style={{
                  padding: '12px 20px',
                  borderTop: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  display: 'flex',
                  gap: '10px',
                }}
              >
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: '#2563eb',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  {isSubmitting ? 'Creating...' : 'Create Account'}
                </button>
                <button
                  type="button"
                  onClick={closeAddUserModal}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: '#e2e8f0',
                    color: '#1e293b',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log New Found Item Modal */}
      {showLogModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={closeLogModal}
          style={{
            padding: '16px',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '480px',
              width: '100%',
              maxHeight: '88vh',
              display: 'flex',
              flexDirection: 'column',
              padding: 0,
              overflow: 'hidden',
              textAlign: 'left',
            }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexShrink: 0,
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
                Log Found Item into Inventory
              </h2>
              <button
                type="button"
                onClick={closeLogModal}
                aria-label="Close modal"
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1.25rem',
                  cursor: 'pointer',
                  color: '#64748b',
                }}
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleLogFoundItem}
              style={{
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: 0,
              }}
            >
              <div
                style={{
                  padding: '16px 20px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  flex: 1,
                }}
              >
                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    Item Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Samsung Galaxy A14, UCU Student ID"
                    value={newItemTitle}
                    onChange={(e) => setNewItemTitle(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                      Found Location
                    </label>
                    <select
                      value={newItemLocation}
                      onChange={(e) => setNewItemLocation(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px',
                        marginTop: '4px',
                        boxSizing: 'border-box',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                      }}
                    >
                      <option value="Main Library">Main Library</option>
                      <option value="Chapel">Chapel</option>
                      <option value="Agape Field">Agape Field</option>
                      <option value="Mungati Hostels">Mungati Hostels</option>
                      <option value="LectureRm">LectureRm</option>
                    </select>
                  </div>

                  <div style={{ flex: 1 }}>
                    <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                      Date Found
                    </label>
                    <input
                      type="date"
                      value={newItemDate}
                      onChange={(e) => setNewItemDate(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px',
                        marginTop: '4px',
                        boxSizing: 'border-box',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    Public Description (Keep unique identifying marks private for verification)
                  </label>
                  <textarea
                    rows="2"
                    required
                    placeholder="e.g., Black smartphone found near library entrance..."
                    value={newItemDesc}
                    onChange={(e) => setNewItemDesc(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    Item Photo
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{
                      width: '100%',
                      marginTop: '4px',
                      fontSize: '0.85rem',
                    }}
                  />
                  {imageError && (
                    <p
                      style={{
                        color: '#dc2626',
                        fontSize: '0.8rem',
                        margin: '4px 0 0',
                      }}
                    >
                      {imageError}
                    </p>
                  )}

                  {newItemImagePreview && (
                    <div
                      style={{
                        marginTop: '8px',
                        padding: '8px 10px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          minWidth: 0,
                        }}
                      >
                        <img
                          src={newItemImagePreview}
                          alt="Uploaded preview"
                          style={{
                            width: '56px',
                            height: '56px',
                            objectFit: 'cover',
                            borderRadius: '4px',
                            border: '1px solid #e2e8f0',
                            flexShrink: 0,
                          }}
                        />
                        <p
                          style={{
                            margin: 0,
                            fontSize: '0.82rem',
                            fontWeight: '600',
                            color: '#1e293b',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {newItemImageName || 'Selected Image'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        style={{
                          padding: '5px 10px',
                          fontSize: '0.78rem',
                          background: '#fee2e2',
                          color: '#991b1b',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div
                style={{
                  padding: '12px 20px',
                  borderTop: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  display: 'flex',
                  gap: '10px',
                  flexShrink: 0,
                }}
              >
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: '#16a34a',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  {isSubmitting ? 'Publishing...' : 'Publish Found Item'}
                </button>
                <button
                  type="button"
                  onClick={closeLogModal}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: '#e2e8f0',
                    color: '#1e293b',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default AdminDashboard;
