import React, { useState, useEffect, useRef } from 'react';
import ItemsList from './ItemsList.jsx';
import './css/Items.css';
import Header from './header.jsx';
import Footer from './footer.jsx';
import { API_BASE_URL } from './api.js';

import img1200 from './assets/lostItems/1200.jpeg';
import imgCharger from './assets/lostItems/charger.jpeg';
import imgGlasses from './assets/lostItems/glasses.jpeg';

export const SAMPLE_ITEMS = [
  {
    id: 1,
    title: 'Phone Charger',
    description: 'Black laptop power adapter found near the library desks.',
    location: 'Main Library',
    date: '2026-11-24',
    status: 'Available',
    claimedBy: null,
    image: imgCharger,
  },
  {
    id: 2,
    title: 'Reading Glasses',
    description: 'Pair of dark-framed prescription glasses.',
    location: 'Chapel',
    date: '2026-11-25',
    status: 'Available',
    claimedBy: null,
    image: imgGlasses,
  },
  {
    id: 3,
    title: 'Shoe Boots',
    description: 'Pair of hiking boots left near the bleachers.',
    location: 'Agape Field',
    date: '2026-11-26',
    status: 'Available',
    claimedBy: null,
    image: img1200,
  },
];

function Items({
  items = [],
  externalItems,
  refreshItems,
  user,
  onLogout,
  initialSearch = '',
}) {
  const [localItems, setLocalItems] = useState(
    items.length ? items : externalItems?.length ? externalItems : SAMPLE_ITEMS
  );

  // Sync with parent items prop whenever refreshed from API
  useEffect(() => {
    if (Array.isArray(items) && items.length > 0) {
      setLocalItems(items);
    } else if (Array.isArray(externalItems) && externalItems.length > 0) {
      setLocalItems(externalItems);
    }
  }, [items, externalItems]);

  // Fetch directly if component is rendered standalone without parent items
  const loadItems = async () => {
    if (refreshItems) {
      await refreshItems();
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/items`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setLocalItems(data);
      }
    } catch (err) {
      console.error('Error fetching items:', err);
    }
  };

  useEffect(() => {
    if (!items.length && !externalItems?.length) {
      loadItems();
    }
  }, []);

  // Normalize image fallbacks for items stored in MySQL without a file upload
  const normalizedItems = localItems.map((item) => ({
    ...item,
    image: item.image || imgCharger,
  }));

  // Dashboard Tabs: 'browse' | 'my-claims'
  const [activeTab, setActiveTab] = useState('browse');

  // Filter & Search States (Initialized with initialSearch or pending localStorage search)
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
  const [showReportModal, setShowReportModal] = useState(false);
  const [claimNote, setClaimNote] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Report Lost Item Form State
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

  const studentId = user?.identifier || 'Student';

  const triggerToast = (message) => {
    setToastMsg(message);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    } else {
      window.location.reload();
    }
  };

  // Close modals on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
        closeReportModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Dashboard Summary Metrics
  const availableCount = normalizedItems.filter((i) => i.status === 'Available').length;
  const myClaimsCount = normalizedItems.filter((i) => i.claimedBy === studentId).length;

  // Automatically extract unique locations
  const locations = ['All', ...new Set(normalizedItems.map((item) => item.location))];

  // Combine tab view, text search, location filter, status filter, and date filter
  const filteredItems = normalizedItems.filter((item) => {
    if (activeTab === 'my-claims' && item.claimedBy !== studentId) {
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

  const handleResetFilters = () => {
    setInputValue('');
    setSelectedLocation('All');
    setSelectedStatus('All');
    setSelectedDate('');
    localStorage.removeItem('ucu_pending_search');
  };

  // Handle Image Upload & Preview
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

  const closeReportModal = () => {
    setShowReportModal(false);
    setNewItemTitle('');
    setNewItemDesc('');
    setNewItemLocation('Main Library');
    setNewItemDate(new Date().toISOString().split('T')[0]);
    handleRemoveImage();
  };

  // Student submits a claim on a found item via API
  const handleClaimItem = async (itemId) => {
    if (!claimNote.trim()) {
      alert(
        'Please provide a brief proof of ownership (e.g., unique mark, wallpaper, serial number).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('ucu_token');
      const res = await fetch(`${API_BASE_URL}/items/${itemId}/claim`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          claimedBy: studentId,
          claimProof: claimNote.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to submit claim.');
        return;
      }

      setClaimNote('');
      setSelectedItem(null);
      await loadItems();
      triggerToast(
        'Claim submitted! Visit the Student Affairs / Security desk with your UCU ID for verification.'
      );
    } catch (err) {
      alert('Network error while submitting claim. Ensure the backend server is running.');
    } finally {
      setSubmitting(false);
    }
  };

  // Student reports a newly lost item via API (multipart/form-data)
  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!newItemTitle.trim() || !newItemDesc.trim()) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem('ucu_token');
      const formData = new FormData();
      formData.append('title', `${newItemTitle.trim()} (Lost Report)`);
      formData.append('description', `${newItemDesc.trim()} — Reported by ${studentId}`);
      formData.append('location', newItemLocation);
      formData.append('date', newItemDate);
      formData.append('status', 'Lost Report');
      formData.append('claimedBy', studentId);
      formData.append('reportedBy', studentId);
      if (newItemFile) {
        formData.append('image', newItemFile);
      }

      const res = await fetch(`${API_BASE_URL}/items`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to post lost item report.');
        return;
      }

      closeReportModal();
      await loadItems();
      triggerToast('Your lost item report has been posted to the dashboard.');
    } catch (err) {
      alert('Network error while posting report. Ensure the backend server is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-wrapper">
      {/* Student Dashboard Welcome Banner */}
      <section
        className="dashboard-banner"
        style={{
          padding: '20px',
          background: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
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
            <h1 style={{ margin: 0, fontSize: '1.5rem' }}>
              Student Lost & Found Dashboard
            </h1>
            <p style={{ margin: '4px 0 0', color: '#475569' }}>
              Logged in as <strong>{studentId}</strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              type="button"
              className="report-btn"
              onClick={() => setShowReportModal(true)}
              style={{
                padding: '10px 16px',
                background: '#0f172a',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              + Report Lost Item
            </button>

            <button
              type="button"
              className="logout-btn"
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

        {/* Quick Stats Bar */}
        <div
          style={{
            maxWidth: '1200px',
            margin: '20px auto 0',
            display: 'flex',
            gap: '15px',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              background: '#fff',
              padding: '12px 20px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              flex: '1',
              minWidth: '150px',
            }}
          >
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Total Logged Items
            </span>
            <h3 style={{ margin: '4px 0 0', fontSize: '1.4rem' }}>
              {normalizedItems.length}
            </h3>
          </div>
          <div
            style={{
              background: '#fff',
              padding: '12px 20px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              flex: '1',
              minWidth: '150px',
            }}
          >
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Available to Claim
            </span>
            <h3
              style={{
                margin: '4px 0 0',
                fontSize: '1.4rem',
                color: '#16a34a',
              }}
            >
              {availableCount}
            </h3>
          </div>
          <div
            style={{
              background: '#fff',
              padding: '12px 20px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              flex: '1',
              minWidth: '150px',
            }}
          >
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
              My Claims & Reports
            </span>
            <h3
              style={{
                margin: '4px 0 0',
                fontSize: '1.4rem',
                color: '#2563eb',
              }}
            >
              {myClaimsCount}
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
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Dashboard Navigation Tabs */}
      <div
        style={{
          maxWidth: '1200px',
          margin: '20px auto 0',
          padding: '0 20px',
          display: 'flex',
          gap: '10px',
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('browse')}
          style={{
            padding: '8px 16px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            background: activeTab === 'browse' ? '#2563eb' : '#fff',
            color: activeTab === 'browse' ? '#fff' : '#1e293b',
            cursor: 'pointer',
          }}
        >
          All Campus Items ({normalizedItems.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('my-claims')}
          style={{
            padding: '8px 16px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            background: activeTab === 'my-claims' ? '#2563eb' : '#fff',
            color: activeTab === 'my-claims' ? '#fff' : '#1e293b',
            cursor: 'pointer',
          }}
        >
          My Claims & Reports ({myClaimsCount})
        </button>
      </div>

      {/* Controls Container (Search + Filters) */}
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

      {/* Results or Empty State */}
      {filteredItems.length > 0 ? (
        <ItemsList
          items={filteredItems}
          onItemClick={(item) => setSelectedItem(item)}
        />
      ) : (
        <p className="no-results">
          {activeTab === 'my-claims'
            ? 'You have not claimed or reported any items yet.'
            : 'No lost items match your filters.'}
        </p>
      )}

      {/* Item Details & Claim Modal */}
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
              maxHeight: '88vh',
              overflowY: 'auto',
            }}
          >
            <h2>{selectedItem.title}</h2>
            <img
              src={selectedItem.image || imgCharger}
              alt={selectedItem.title}
              style={{ maxHeight: '220px', objectFit: 'contain' }}
            />
            <p>{selectedItem.description}</p>
            <p>
              <strong>Location:</strong> {selectedItem.location}
            </p>
            <p>
              <strong>Date:</strong> {selectedItem.date}
            </p>
            <p>
              <strong>Status:</strong>{' '}
              <span
                style={{
                  fontWeight: 'bold',
                  color:
                    selectedItem.status === 'Available' ? '#16a34a' : '#d97706',
                }}
              >
                {selectedItem.status}
              </span>
            </p>

            {/* Claim Action for Available Items */}
            {selectedItem.status === 'Available' ? (
              <div
                style={{
                  marginTop: '15px',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '12px',
                }}
              >
                <label
                  style={{
                    display: 'block',
                    marginBottom: '6px',
                    fontWeight: '600',
                  }}
                >
                  Claim This Item (Enter Proof of Ownership):
                </label>
                <textarea
                  rows="3"
                  placeholder="Describe a unique detail (e.g., sticker on back, lock screen, initials inside)..."
                  value={claimNote}
                  onChange={(e) => setClaimNote(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    marginBottom: '10px',
                    boxSizing: 'border-box',
                  }}
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleClaimItem(selectedItem.id)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    background: '#16a34a',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    marginBottom: '8px',
                    opacity: submitting ? 0.7 : 1,
                  }}
                >
                  {submitting ? 'Submitting...' : 'Submit Ownership Claim'}
                </button>
              </div>
            ) : (
              <p
                style={{
                  background: '#fef3c7',
                  color: '#92400e',
                  padding: '10px',
                  borderRadius: '6px',
                  marginTop: '10px',
                }}
              >
                {selectedItem.claimedBy === studentId
                  ? 'You have already submitted a claim/report for this item.'
                  : 'This item is currently pending verification by another student.'}
              </p>
            )}

            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              style={{ marginTop: '8px' }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Report Lost Item Modal */}
      {showReportModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={closeReportModal}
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
            {/* Fixed Modal Header */}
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
                Report a Lost Item
              </h2>
              <button
                type="button"
                onClick={closeReportModal}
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

            {/* Form Wrapping Scrollable Content & Fixed Footer */}
            <form
              onSubmit={handleReportSubmit}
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
                    Item Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., HP Laptop Bag, Student ID Card"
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
                      Last Seen Location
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
                      <option value="Dining Hall">Dining Hall</option>
                      <option value="Technology Park">Technology Park</option>
                    </select>
                  </div>

                  <div style={{ flex: 1 }}>
                    <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                      Date Lost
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
                    Description & Contact Info
                  </label>
                  <textarea
                    rows="2"
                    required
                    placeholder="Color, brand, and your phone number so finders can reach you..."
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

                {/* Compact Image Upload Section */}
                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    Upload Item Photo (Optional)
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
                        <div style={{ minWidth: 0 }}>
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
                          <span
                            style={{ fontSize: '0.75rem', color: '#16a34a' }}
                          >
                            Ready to attach
                          </span>
                        </div>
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
                          flexShrink: 0,
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Pinned Modal Footer - Always Visible */}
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
                  disabled={submitting}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: '#2563eb',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    opacity: submitting ? 0.7 : 1,
                  }}
                >
                  {submitting ? 'Posting...' : 'Post Report'}
                </button>
                <button
                  type="button"
                  onClick={closeReportModal}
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

export default Items;
